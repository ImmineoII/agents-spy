import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomUUID, randomBytes } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import pty from '@lydell/node-pty';
import { systemLoad } from './system.js';
import { readEffort, readModels, readScreen } from './screen.js';
import { createStones } from './stones.js';
import { callable } from './skills.js';
import { toolbox } from './toolbox.js';
import { create, listFolder, readFile } from './files.js';
import { iconFile } from './icons.js';
import { agentChat, inspect, messages, runningSessions, transcript, transcriptDir } from './activity.js';
import { backlogOf, featureOf, implementing, overviewOf } from './yads.js';
import * as repo from './git.js';
import { STATE_FILE_VAR, moveData, moveSessions } from './rename.js';

const run = promisify(execFile);
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4747);
const HOST = '127.0.0.1'; // this server can run commands: never expose it to the network. Tailscale Serve runs here too, see trusted()
const DATA = process.env.AGENTS_SPY_DATA || path.join(ROOT, 'data');
const SOCKET = process.env.AGENTS_SPY_SOCKET || 'agents-spy';
const STATE_DIR = path.join(DATA, 'state');
const DB_FILE = path.join(DATA, 'agents-spy.json');
const USAGE_FILE = path.join(DATA, 'usage.json');
const STONES_FILE = path.join(DATA, 'stone-tokens.json');
const HOOKS_FILE = path.join(DATA, 'claude-hooks.json');

fs.mkdirSync(STATE_DIR, { recursive: true });
moveData(DB_FILE);
if (!process.env.AGENTS_SPY_SOCKET) moveSessions(SOCKET); // before anything asks tmux what is running

// ---------- storage ----------
let db = { projects: [], sessions: [] };
if (fs.existsSync(DB_FILE)) db = { ...db, ...JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) };

// Notes used to be one text per project; they are now separate boxes.
for (const p of db.projects) {
  if (!Array.isArray(p.notes)) p.notes = p.notes?.trim() ? [{ id: randomBytes(5).toString('hex'), text: p.notes, createdAt: Date.now() }] : [];
}

function save() {
  fs.writeFileSync(DB_FILE + '.tmp', JSON.stringify(db, null, 2));
  fs.renameSync(DB_FILE + '.tmp', DB_FILE);
}

// ---------- errors & validation ----------
class HttpError extends Error {
  constructor(status, message, code) { super(message); this.status = status; this.code = code; }
}
const newId = () => randomBytes(5).toString('hex');
const text = (v, max = 20000) => (typeof v === 'string' ? v.slice(0, max) : '');
function required(v, label) {
  const s = text(v, 500).trim();
  if (!s) throw new HttpError(400, `${label} is required`);
  return s;
}
function noteText(v) {
  const s = text(v).trim();
  if (!s) throw new HttpError(400, 'A note needs some text');
  return s;
}
function oneOf(v, list, label) {
  if (!list.includes(v)) throw new HttpError(400, `${label} must be one of: ${list.join(', ')}`);
  return v;
}
function find(list, id, label) {
  const item = list.find((x) => x.id === id);
  if (!item) throw new HttpError(404, `${label} not found`);
  return item;
}

// ---------- claude sessions (tmux) ----------
// Claude reports its own state through hooks, which write one word to a file per session.
const hook = (state, matcher) => ({
  ...(matcher ? { matcher } : {}),
  hooks: [{ type: 'command', command: `printf ${state} > "${STATE_FILE_VAR}"` }],
});
const quote = (s) => `'${s.replaceAll("'", `'\\''`)}'`;
fs.writeFileSync(HOOKS_FILE, JSON.stringify({
  statusLine: {
    type: 'command',
    command: [process.execPath, path.join(ROOT, 'statusline.js'), USAGE_FILE].map(quote).join(' '),
  },
  hooks: {
    SessionStart: [hook('idle')],
    UserPromptSubmit: [hook('working')],
    PreToolUse: [hook('needs', 'AskUserQuestion|ExitPlanMode')],
    PostToolUse: [hook('working')],
    Notification: [hook('needs', 'permission_prompt|elicitation_dialog'), hook('idle', 'idle_prompt')],
    Stop: [hook('idle')],
  },
}, null, 2));

// If Agents Spy is itself started from Claude Code, don't leak that session's variables.
function cleanEnv() {
  const env = { ...process.env };
  for (const k of Object.keys(env)) {
    if (k === 'CLAUDECODE' || k.startsWith('CLAUDE_CODE_') || k === 'TMUX' || k === 'TMUX_PANE') delete env[k];
  }
  return { ...env, TERM: 'xterm-256color', COLORTERM: 'truecolor' };
}
const TMUX = ['-L', SOCKET, '-f', path.join(ROOT, 'tmux.conf')];
const tmux = (...args) => run('tmux', [...TMUX, ...args], { env: cleanEnv() });
const stateFile = (id) => path.join(STATE_DIR, id);

const CLAUDE_STATES = { busy: 'working', waiting: 'needs', idle: 'idle' };
function withActivity(session, info) {
  const seen = inspect(info);
  // Claude counts as idle while background agents work, but it is not your turn yet.
  const state = session.state === 'idle' && seen.agents.some((a) => a.state === 'working') ? 'working' : session.state;
  const { model, effort } = settingsOf(session.id); // the status line knows of a change before the next reply
  return { ...session, ...seen, ...(model && { model, effort: effort || null }), state, waitingFor: info.waitingFor || null, remote: !!info.remote };
}

const talks = new Map(); // session id -> the transcripts it has had, as /clear starts a new one in the middle of a run
function transcriptsOf(s, dir) {
  if (!talks.has(s.id)) talks.set(s.id, new Set());
  const file = transcript(s.claudeId, s.cwd || dir);
  if (file) talks.get(s.id).add(file);
  return [...talks.get(s.id)];
}

async function liveSessions() {
  let out = '';
  try {
    out = (await tmux('list-panes', '-a', '-F', '#{session_name} #{pane_dead} #{pane_pid}')).stdout;
  } catch (e) {
    if (e.code === 'ENOENT') throw new HttpError(500, 'tmux is not installed');
    // No server running means no sessions.
  }
  const panes = new Map(out.trim().split('\n').filter(Boolean).map((l) => l.split(' ')).map(([id, dead, pid]) => [id, { dead, pid: Number(pid) }]));
  const running = await runningSessions(cleanEnv());
  const own = new Set();
  let moved = false;

  const sessions = db.sessions.filter((s) => panes.has(s.id)).map((s) => {
    const pane = panes.get(s.id);
    if (pane.dead === '1') return { ...s, state: 'needs', ended: true, activity: 'Claude has stopped. The terminal shows why', agents: [] };
    let state = 'starting';
    try { state = fs.readFileSync(stateFile(s.id), 'utf8').trim() || state; } catch {}
    const info = running.find((r) => r.pid === pane.pid);
    if (info) own.add(info.pid);
    // Hooks only fire once claude is up. A slow start usually means a prompt such as "Trust this folder?".
    if (state === 'starting') return { ...s, state: Date.now() - s.createdAt > 8000 ? 'needs' : state, agents: [] };
    if (!info) return { ...s, state, agents: [] };
    if (info.sessionId && info.sessionId !== s.claudeId) { // /clear and /resume switch conversation
      s.claudeId = info.sessionId;
      moved = true;
    }
    const title = info.name || s.title;
    return withActivity({ ...s, title, state: CLAUDE_STATES[info.status] || state }, info);
  });
  if (moved) save();

  // Sessions running elsewhere (your own terminals, background agents) in a project's folder: shown, not controlled.
  for (const info of running) {
    if (own.has(info.pid) || !info.cwd) continue;
    const project = db.projects.filter((p) => info.cwd === p.path || info.cwd.startsWith(p.path + path.sep))
      .sort((a, b) => b.path.length - a.path.length)[0];
    if (!project) continue;
    sessions.push(withActivity({
      id: `x-${info.pid}`, pid: info.pid, cwd: info.cwd, external: true, background: info.kind !== 'interactive', projectId: project.id,
      claudeId: info.sessionId, title: info.name || 'Claude session', createdAt: info.startedAt,
      state: CLAUDE_STATES[info.status] || 'idle',
    }, info));
  }
  // What YADS is building, on the session that does it.
  for (const project of db.projects) {
    const here = sessions.filter((s) => s.projectId === project.id && s.claudeId && !s.ended);
    if (!here.length) continue;
    try {
      const runs = implementing(project.path, here.map((s) => ({ key: s, transcripts: transcriptsOf(s, project.path) })));
      for (const [s, list] of runs) s.implementing = list;
    } catch (e) { console.error(`YADS records of ${project.name}: ${e.message}`); } // never a reason to lose the board
  }
  return sessions;
}

async function backlog(project) {
  try { return await backlogOf(project.path); } catch (e) { console.error(`YADS backlog of ${project.name}: ${e.message}`); return null; }
}

// `from` is set only by openExternal: { copy, cwd }.
async function startSession(project, { resumeId, title }, from = null) {
  const cwd = from?.cwd || project.path;
  if (!fs.existsSync(cwd)) throw new HttpError(400, `Folder no longer exists: ${cwd}`);
  if (resumeId && !/^[0-9a-f-]{36}$/i.test(resumeId)) throw new HttpError(400, 'Invalid conversation id');
  if (resumeId && !from) {
    const open = (await liveSessions()).find((s) => s.claudeId === resumeId && !s.ended);
    if (open?.external) throw new HttpError(409, 'That conversation is already open in another terminal. Open it from Running now.');
    if (open) return open;
  }

  const id = `s-${newId()}`;
  const claudeId = resumeId && !from?.copy ? resumeId : randomUUID();
  const args = ['claude', '--settings', HOOKS_FILE];
  if (resumeId) args.push('--resume', resumeId);
  if (from?.copy) args.push('--fork-session');
  if (claudeId !== resumeId) args.push('--session-id', claudeId);

  await tmux('new-session', '-d', '-s', id, '-c', cwd, '-x', '120', '-y', '50',
    '-e', `AGENTS_SPY_STATE_FILE=${stateFile(id)}`, ...args);

  const session = {
    id, claudeId, projectId: project.id,
    title: text(title, 200).trim() || 'New session',
    createdAt: Date.now(),
  };
  db.sessions.push(session);
  save();
  return { ...session, state: 'starting' };
}

async function findExternal(id) {
  return find((await liveSessions()).filter((s) => s.external), id, 'Session');
}
// ---------- chat: reading Claude's screen and typing into it ----------
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const pane = (id) => `=${id}:`;
const typingAnswer = new Map(); // session id -> menu whose free-text option was picked
async function look(id) {
  const screen = readScreen((await tmux('capture-pane', '-p', '-t', pane(id))).stdout);
  if (screen.mode !== 'menu') typingAnswer.delete(id);
  // Picking the free-text option can change its label, so only the question has to stay the same.
  screen.entry = screen.mode === 'menu' && typingAnswer.get(id) === JSON.stringify(screen.about);
  return screen;
}
const press = (id, ...keys) => tmux('send-keys', '-t', pane(id), ...keys);

async function chooseOption(id, sig, index) {
  const screen = await look(id);
  // Never press a key for a question other than the one the button was shown for.
  if (screen.mode !== 'menu' || screen.sig !== sig || !screen.options[index]) throw new HttpError(409, 'Claude has moved on to something else. Check the current question.');
  typingAnswer.delete(id);
  if (screen.keys[index]) await press(id, screen.keys[index]);
  else {
    const steps = index - screen.selected;
    for (let i = 0; i < Math.abs(steps); i++) { await press(id, steps > 0 ? 'Down' : 'Up'); await pause(40); }
    const now = await look(id);
    if (now.sig !== sig || now.selected !== index) throw new HttpError(409, 'The choice could not be selected. Use the terminal for this one.');
    await press(id, 'Enter');
  }
  if (screen.options[index].entry) typingAnswer.set(id, JSON.stringify(screen.about));
}

// One thing at a time per session: a message must not land in the middle of a menu we opened.
const queues = new Map();
function exclusive(id, fn) {
  const next = (queues.get(id) || Promise.resolve()).catch(() => {}).then(fn);
  queues.set(id, next);
  return next;
}
async function paste(id, value) {
  const buffer = `msg-${newId()}`;
  await new Promise((resolve, reject) => {
    const child = execFile('tmux', [...TMUX, 'load-buffer', '-b', buffer, '-'], { env: cleanEnv() }, (e) => (e ? reject(e) : resolve()));
    child.stdin.end(value);
  });
  await tmux('paste-buffer', '-p', '-d', '-b', buffer, '-t', pane(id));
  await pause(150 + Math.min(1000, value.length / 50));
  await press(id, 'Enter');
}
const clearInput = async (id, screen) => { for (let i = 0; i < screen.inputLines; i++) await press(id, 'C-u'); };
async function until(check, ms = 4000) {
  for (let left = ms; left > 0; left -= 120) { const v = await check(); if (v) return v; await pause(120); }
  return null;
}

// ---------- mode, model and effort, always for this session only ----------
const switching = new Map(); // session id -> screen to show in the chat while our own menu is open
const settingsOf = (id) => { try { return JSON.parse(fs.readFileSync(`${stateFile(id)}.json`, 'utf8')); } catch { return {}; } };
const SWITCH_MODES = ['auto', 'manual', 'acceptEdits', 'plan'];

async function changeSettings(session, { mode, model, effort }) {
  const { id } = session;
  const screen = await look(id);
  if (screen.mode !== 'prompt') throw new HttpError(409, screen.mode === 'menu' ? 'Answer the question first.' : 'Claude is not ready yet.');
  const capture = async () => (await tmux('capture-pane', '-p', '-t', pane(id))).stdout;

  if (mode) {
    oneOf(mode, SWITCH_MODES, 'Mode');
    if (mode === 'plan' && screen.permissionMode !== 'plan') {
      await clearInput(id, screen);
      await paste(id, '/plan');
      if (!await until(async () => (await look(id)).permissionMode === 'plan')) throw new HttpError(409, 'Claude did not switch to plan mode.');
      return;
    }
    let now = screen;
    for (let i = 0; i < 6 && now.permissionMode !== mode; i++) {
      if (now.mode !== 'prompt') throw new HttpError(409, 'Claude started asking something. Answer it first.'); // Shift+Tab can approve there
      const from = now.permissionMode;
      await press(id, 'BTab');
      now = await until(async () => { const s = await look(id); return s.permissionMode !== from && s; }, 1500) || await look(id);
    }
    if (now.permissionMode !== mode) throw new HttpError(409, 'This mode is not available in this session.');
    return;
  }

  const live = (await liveSessions()).find((s) => s.id === id);
  if (live?.state === 'working') throw new HttpError(409, 'Wait until Claude has finished, or interrupt it first.');
  const [command, read, wanted, matches] = model
    ? ['/model', readModels, required(model, 'Model'), (name) => name.toLowerCase().split(' ')[0] === model.toLowerCase()]
    : ['/effort', readEffort, required(effort, 'Effort'), (name) => name === effort];
  switching.set(id, screen);
  try {
    await clearInput(id, screen);
    await paste(id, command);
    let menu = await until(async () => read(await capture()));
    if (!menu) throw new HttpError(409, `Claude did not open its ${command} menu.`);
    const target = menu.names.findIndex(matches);
    const [back, forward] = model ? ['Up', 'Down'] : ['Left', 'Right'];
    for (let i = 0; i < 12 && target >= 0 && menu && menu.at !== target; i++) {
      await press(id, menu.at < target ? forward : back);
      await pause(90);
      menu = read(await capture());
    }
    if (target < 0 || menu?.at !== target) {
      if (menu) await press(id, 'Escape');
      throw new HttpError(409, `${wanted} is not available here.`);
    }
    await press(id, 's'); // "use this session only": leaves the user's default alone
    await until(async () => !read(await capture()));
    // The status line reports the change a moment later; until then show what was picked.
    fs.writeFileSync(`${stateFile(id)}.json`, JSON.stringify({ ...settingsOf(id), ...(model ? { model: menu.names[target], modelId: null } : { effort }) }));
  } finally { switching.delete(id); }
}

async function sendText(session, value, sig) {
  const message = text(value, 200000).replace(/\r\n?/g, '\n').replace(/[\x00-\x08\x0b-\x1f\x7f]/g, '').trim();
  if (!message) throw new HttpError(400, 'Write a message first');
  let screen = await look(session.id);
  for (let i = 0; i < 30 && screen.mode === 'other' && Date.now() - session.createdAt < 20000; i++) { await pause(300); screen = await look(session.id); }
  const answering = screen.mode === 'menu' && screen.entry && sig;
  // Enter would confirm whatever is highlighted, so never type into a menu by accident.
  if (screen.mode === 'menu' && !answering) throw new HttpError(409, 'Claude is waiting for a choice. Pick one first.');
  if (screen.mode === 'other') throw new HttpError(409, 'Claude is not ready for a message. Open the terminal to see why.');
  if (screen.mode === 'prompt') await clearInput(session.id, screen); // leftovers from an interrupted prompt

  await paste(session.id, message);
  if (answering) return void typingAnswer.delete(session.id);
  // A suggestion list can swallow the first Enter; press again only if our text is still in the box.
  await pause(350);
  const after = await look(session.id);
  const start = message.split('\n')[0].trim().slice(0, 30);
  if (after.mode === 'prompt' && after.input && (after.input.startsWith(start) || after.input.startsWith('[Pasted text'))) await press(session.id, 'Enter');
}
const CHAT_KEYS = ['Escape', 'Right'];

const isRunning = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };

// Bring a session from another terminal into Agents Spy: as a copy, or by closing it there and resuming it here.
async function openExternal(id, mode) {
  oneOf(mode, ['copy', 'move'], 'Mode');
  const s = await findExternal(id);
  if (mode === 'move') {
    if (s.background) throw new HttpError(400, 'Background sessions can only be opened as a copy');
    process.kill(s.pid, 'SIGTERM');
    for (let i = 0; i < 40 && isRunning(s.pid); i++) await new Promise((r) => setTimeout(r, 200));
    if (isRunning(s.pid)) throw new HttpError(409, 'Claude did not close in the other terminal. Exit it there, then use /resume in a new session here.');
  }
  const project = find(db.projects, s.projectId, 'Project');
  return startSession(project, { resumeId: s.claudeId, title: s.title }, { copy: mode === 'copy', cwd: s.cwd });
}

async function stopSession(id) {
  find(db.sessions, id, 'Session');
  await tmux('kill-session', '-t', `=${id}`).catch(() => {});
  db.sessions = db.sessions.filter((s) => s.id !== id);
  for (const f of [stateFile(id), `${stateFile(id)}.json`]) fs.rmSync(f, { force: true });
  save();
}

// ---------- a plain terminal per project: a shell in its folder, in the same tmux server as the sessions ----------
const terminalId = (project) => `t-${project.id}`;
async function openTerminals() {
  try { return new Set((await tmux('list-sessions', '-F', '#{session_name}')).stdout.trim().split('\n')); } catch { return new Set(); } // no server running
}
const startTerminal = (project) => exclusive(terminalId(project), async () => {
  if (!fs.existsSync(project.path)) throw new HttpError(400, `Folder no longer exists: ${project.path}`);
  const id = terminalId(project);
  if ((await openTerminals()).has(id)) return;
  // Unlike Claude's, its pane always goes away with the shell: `exit` after a command that failed is not an error.
  await tmux('new-session', '-d', '-s', id, '-c', project.path, '-x', '120', '-y', '50', ';', 'set-option', '-w', '-t', pane(id), 'remain-on-exit', 'off');
});
const stopTerminal = (project) => tmux('kill-session', '-t', `=${terminalId(project)}`).catch(() => {}); // it may have ended already

// ---------- git ----------
const gitCache = new Map();
async function gitInfo(dir) {
  const hit = gitCache.get(dir);
  if (hit && Date.now() - hit.at < 15000) return hit.info;
  let info = null;
  try {
    const opts = { timeout: 5000, maxBuffer: 16 * 1024 * 1024 };
    const git = (...a) => run('git', ['--no-optional-locks', '-c', 'core.fsmonitor=false', '-C', dir, ...a], opts).then((r) => r.stdout);
    const [status, log] = await Promise.all([
      git('status', '--porcelain', '--branch'),
      git('log', '-1', '--format=%ct%x09%s').catch(() => ''),
    ]);
    const [head, ...changes] = status.trim().split('\n');
    const [time, ...subject] = log.trim().split('\t');
    info = {
      branch: head.replace(/^## (No commits yet on )?/, '').split('...')[0],
      changes: changes.length,
      lastCommit: time ? { at: Number(time) * 1000, subject: subject.join('\t') } : null,
    };
  } catch {}
  gitCache.set(dir, { at: Date.now(), info });
  return info;
}

function suggestions() {
  const used = new Set(db.projects.map((p) => p.path));
  return fs.readdirSync(os.homedir(), { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
    .map((d) => path.join(os.homedir(), d.name))
    .filter((p) => !used.has(p));
}

/** The folders inside one, to pick a project from. Names only, and hidden ones are left out. */
async function browse(input) {
  const dir = resolveFolder(input || os.homedir());
  let entries;
  try { entries = await fs.promises.readdir(dir, { withFileTypes: true }); } catch { throw new HttpError(403, `${dir} cannot be read`); }
  const used = new Set(db.projects.map((p) => p.path));
  const isFolder = async (d) => d.isDirectory() || (d.isSymbolicLink() && await fs.promises.stat(path.join(dir, d.name)).then((s) => s.isDirectory(), () => false));
  const folders = await Promise.all(entries.filter((d) => !d.name.startsWith('.')).map(async (d) => {
    if (!await isFolder(d)) return null;
    const full = path.join(dir, d.name);
    return { name: d.name, path: full, git: await fs.promises.access(path.join(full, '.git')).then(() => true, () => false), used: used.has(full) };
  }));
  return { path: dir, parent: path.dirname(dir) === dir ? null : path.dirname(dir), used: used.has(dir),
    folders: folders.filter(Boolean).sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true })) };
}

function resolveFolder(input, create) {
  const raw = required(input, 'Folder').replace(/^~(?=\/|$)/, os.homedir());
  if (!path.isAbsolute(raw)) throw new HttpError(400, 'Use a full path, such as ~/my-project');
  if (!fs.existsSync(raw)) {
    if (!create) throw new HttpError(404, `${raw} does not exist`, 'missing-folder');
    fs.mkdirSync(raw, { recursive: true });
  }
  if (!fs.statSync(raw).isDirectory()) throw new HttpError(400, 'That path is a file, not a folder');
  return fs.realpathSync(raw);
}

const stones = createStones(STONES_FILE);

function usage() { // written by statusline.js
  try { return JSON.parse(fs.readFileSync(USAGE_FILE, 'utf8')); } catch { return {}; }
}

async function gitView(pid, read) {
  const p = find(db.projects, pid, 'Project');
  try { return await read(p.path); } catch (e) {
    const said = String(e.stderr || '').trim().split('\n')[0].replace(/^fatal: /, '');
    throw new HttpError(/not a git repository/.test(said) ? 404 : 500, said || e.message);
  }
}

// ---------- restart ----------
const BOOT = randomUUID(); // tells the page that another server answers
if (process.send) process.on('disconnect', () => process.exit()); // never left behind without start.js
/** Makes way for a new server, started by start.js. First it checks that the files can be read, or nothing would come back. */
async function restart() {
  if (!process.send) throw new HttpError(409, 'Agents Spy was not started with npm start, so it cannot restart itself');
  const files = fs.readdirSync(ROOT).filter((f) => f.endsWith('.js'));
  await Promise.all(files.map((f) => run(process.execPath, ['--check', path.join(ROOT, f)]).catch(() => { throw new HttpError(409, `Not restarted: there is a mistake in ${f}`); })));
  console.log('Restarting');
  setTimeout(() => process.send('restart', () => process.exit()), 200); // after this answer is sent
  return { boot: BOOT };
}

// ---------- API ----------
// The browser says which version of the messages it has, so an unchanged chat isn't sent again.
const unlessKnown = (got, q) => (got.rev === q.have ? { ...got, messages: null } : got);

const routes = [
  ['GET', '/api/state', async () => {
    const [sessions, terminals, gits, backlogs] = await Promise.all([
      liveSessions(), openTerminals(), Promise.all(db.projects.map((p) => gitInfo(p.path))), Promise.all(db.projects.map(backlog)),
    ]);
    return {
      sessions,
      usage: usage(),
      projects: db.projects.map((p, i) => ({ ...p, git: gits[i], terminal: terminals.has(terminalId(p)), stones: stones(p.id, transcriptDir(p.path)), backlog: backlogs[i], missing: !fs.existsSync(p.path) })),
    };
  }],
  ['GET', '/api/system', async () => systemLoad()],
  ['GET', '/api/boot', async () => ({ boot: BOOT })],
  ['POST', '/api/restart', restart],
  ['GET', '/api/projects/:pid/skills', async ({ pid }) => {
    const p = find(db.projects, pid, 'Project');
    return callable(p.path, transcriptDir(p.path));
  }],
  ['GET', '/api/projects/:pid/toolbox', async ({ pid }) => {
    const p = find(db.projects, pid, 'Project');
    return toolbox(p.path, transcriptDir(p.path), cleanEnv());
  }],
  ['GET', '/api/projects/:pid/status', async ({ pid }) => (await overviewOf(find(db.projects, pid, 'Project').path)) ?? { roadmap: null, features: [] }],
  ['GET', '/api/projects/:pid/status/:fid', async ({ pid, fid }) => featureOf(find(db.projects, pid, 'Project').path, fid)],
  ['GET', '/api/projects/:pid/files', async ({ pid }, q) => {
    const p = find(db.projects, pid, 'Project');
    try { return await listFolder(p.path, q.path); } catch (e) { throw e.status ? new HttpError(e.status, e.message) : e; }
  }],
  ['GET', '/api/projects/:pid/files/content', async ({ pid }, q) => {
    const p = find(db.projects, pid, 'Project');
    try { return await readFile(p.path, q.path); } catch (e) { throw e.status ? new HttpError(e.status, e.message) : e; }
  }],
  ['GET', '/api/projects/:pid/files/changes', async ({ pid }, q) => gitView(pid, (dir) => repo.changesHere(dir, q.path))],
  ['POST', '/api/projects/:pid/files', async ({ pid }, b) => {
    const p = find(db.projects, pid, 'Project');
    try { return await create(p.path, b); } catch (e) { throw e.status ? new HttpError(e.status, e.message) : e; }
  }],
  ['GET', '/api/projects/:pid/files/states', async ({ pid }) => gitView(pid, (dir) => repo.states(dir))],
  ['GET', '/api/projects/:pid/git', async ({ pid }, q) => gitView(pid, (dir) => repo.graph(dir, { all: q.all !== '0', limit: Math.min(5000, Math.max(50, Number(q.limit) || 300)) }))],
  ['GET', '/api/projects/:pid/git/commit', async ({ pid }, q) => gitView(pid, (dir) => repo.commit(dir, q.hash))],
  ['GET', '/api/projects/:pid/git/changes', async ({ pid }, q) => gitView(pid, (dir) => repo.changes(dir, q.hash, q.file, q.from))],
  ['GET', '/api/suggestions', async () => suggestions()],
  ['GET', '/api/folders', async (_, q) => browse(q.path)],
  ['POST', '/api/projects', async (_, b) => {
    const dir = resolveFolder(b.path, b.create === true);
    if (db.projects.some((p) => p.path === dir)) throw new HttpError(409, 'That folder is already a project');
    const project = {
      id: newId(), name: text(b.name, 100).trim() || path.basename(dir), path: dir,
      notes: [], createdAt: Date.now(),
    };
    db.projects.push(project);
    save();
    return project;
  }],
  ['PUT', '/api/projects/order', async (_, b) => {
    if (!Array.isArray(b.ids) || b.ids.some((id) => typeof id !== 'string')) throw new HttpError(400, 'Expected a list of project ids');
    const place = (p) => { const i = b.ids.indexOf(p.id); return i < 0 ? b.ids.length : i; }; // one the page did not know yet goes last
    db.projects.sort((p, q) => place(p) - place(q));
    save();
  }],
  ['PATCH', '/api/projects/:pid', async ({ pid }, b) => {
    const p = find(db.projects, pid, 'Project');
    if ('name' in b) p.name = required(b.name, 'Name').slice(0, 100);
    save();
    return p;
  }],
  ['DELETE', '/api/projects/:pid', async ({ pid }) => { // forgets the project; never touches its folder
    await stopTerminal(find(db.projects, pid, 'Project'));
    for (const s of db.sessions.filter((x) => x.projectId === pid)) await stopSession(s.id);
    db.projects = db.projects.filter((p) => p.id !== pid);
    save();
  }],
  ['POST', '/api/projects/:pid/notes', async ({ pid }, b) => {
    const p = find(db.projects, pid, 'Project');
    const note = { id: newId(), text: noteText(b.text), createdAt: Date.now() };
    p.notes.push(note);
    save();
    return note;
  }],
  ['PATCH', '/api/projects/:pid/notes/:nid', async ({ pid, nid }, b) => {
    const note = find(find(db.projects, pid, 'Project').notes, nid, 'Note');
    if (b.text !== undefined || b.urgent === undefined) note.text = noteText(b.text);
    if (b.urgent !== undefined) note.urgent = b.urgent === true;
    save();
    return note;
  }],
  ['DELETE', '/api/projects/:pid/notes/:nid', async ({ pid, nid }) => {
    const p = find(db.projects, pid, 'Project');
    find(p.notes, nid, 'Note');
    p.notes = p.notes.filter((n) => n.id !== nid);
    save();
  }],
  ['POST', '/api/projects/:pid/sessions', async ({ pid }, b) => startSession(find(db.projects, pid, 'Project'), b)],
  ['POST', '/api/projects/:pid/terminal', async ({ pid }) => startTerminal(find(db.projects, pid, 'Project'))],
  ['DELETE', '/api/projects/:pid/terminal', async ({ pid }) => { await stopTerminal(find(db.projects, pid, 'Project')); }],
  ['POST', '/api/sessions/:sid/open', async ({ sid }, b) => openExternal(sid, b.mode)],
  ['GET', '/api/sessions/:sid/chat', async ({ sid }, q) => {
    if (sid.startsWith('x-')) {
      const s = await findExternal(sid);
      return { ...unlessKnown(messages(s.claudeId, s.cwd, !!q.all), q), screen: { mode: 'prompt' } };
    }
    const s = find(db.sessions, sid, 'Session');
    const { keys, input, inputLines, ...screen } = switching.get(sid) || await look(sid).catch(() => ({ mode: 'other' }));
    return { ...unlessKnown(messages(s.claudeId, find(db.projects, s.projectId, 'Project').path, !!q.all), q), screen, settings: settingsOf(sid) };
  }],
  ['GET', '/api/sessions/:sid/agents/:aid/chat', async ({ sid, aid }, q) => {
    const s = sid.startsWith('x-') ? await findExternal(sid) : find(db.sessions, sid, 'Session');
    const got = agentChat(s.claudeId, s.cwd || find(db.projects, s.projectId, 'Project').path, aid, !!q.all);
    if (!got) throw new HttpError(404, 'Agent not found');
    return { ...unlessKnown(got, q), screen: { mode: 'prompt' } };
  }],
  ['POST', '/api/sessions/:sid/input', async ({ sid }, b) => {
    const s = find(db.sessions, sid, 'Session');
    await exclusive(sid, () => sendText(s, b.text, b.sig));
  }],
  ['POST', '/api/sessions/:sid/settings', async ({ sid }, b) => {
    const s = find(db.sessions, sid, 'Session');
    await exclusive(sid, () => changeSettings(s, b));
  }],
  ['POST', '/api/sessions/:sid/choose', async ({ sid }, b) => {
    find(db.sessions, sid, 'Session');
    if (!Number.isInteger(b.index)) throw new HttpError(400, 'Invalid choice');
    await exclusive(sid, () => chooseOption(sid, b.sig, b.index));
  }],
  ['POST', '/api/sessions/:sid/key', async ({ sid }, b) => {
    find(db.sessions, sid, 'Session');
    await press(sid, oneOf(b.key, CHAT_KEYS, 'Key'));
  }],
  ['DELETE', '/api/sessions/:sid', async ({ sid }) => stopSession(sid)],
].map(([method, pattern, handler]) => ({
  method, handler, re: new RegExp(`^${pattern.replace(/:(\w+)/g, '(?<$1>[\\w-]+)')}$`),
}));

const HIGHLIGHT = path.join(ROOT, 'node_modules/@highlightjs/cdn-assets/es');
const nm = (p) => path.join(ROOT, 'node_modules/@xterm', p);
const STATIC = {
  '/logo.svg': [path.join(ROOT, 'public/logo.svg'), 'image/svg+xml'],
  '/': [path.join(ROOT, 'public/index.html'), 'text/html'],
  '/app.js': [path.join(ROOT, 'public/app.js'), 'text/javascript'],
  '/fonts/marcellus.woff2': [path.join(ROOT, 'node_modules/@fontsource/marcellus/files/marcellus-latin-400-normal.woff2'), 'font/woff2'],
  '/fonts/figtree.woff2': [path.join(ROOT, 'node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2'), 'font/woff2'],
  '/viewer.js': [path.join(ROOT, 'public/viewer.js'), 'text/javascript'],
  '/files.js': [path.join(ROOT, 'public/files.js'), 'text/javascript'],
  '/toolbox.js': [path.join(ROOT, 'public/toolbox.js'), 'text/javascript'],
  '/status.js': [path.join(ROOT, 'public/status.js'), 'text/javascript'],
  '/sound.js': [path.join(ROOT, 'public/sound.js'), 'text/javascript'],
  '/tick.js': [path.join(ROOT, 'public/tick.js'), 'text/javascript'],
  '/banter.js': [path.join(ROOT, 'public/banter.js'), 'text/javascript'],
  '/whip.js': [path.join(ROOT, 'public/whip.js'), 'text/javascript'],
  '/git.js': [path.join(ROOT, 'public/git.js'), 'text/javascript'],
  '/find.js': [path.join(ROOT, 'public/find.js'), 'text/javascript'],
  '/controls.js': [path.join(ROOT, 'public/controls.js'), 'text/javascript'],
  '/chat.js': [path.join(ROOT, 'public/chat.js'), 'text/javascript'],
  '/markdown.js': [path.join(ROOT, 'public/markdown.js'), 'text/javascript'],
  '/vendor/marked.mjs': [path.join(ROOT, 'node_modules/marked/lib/marked.esm.js'), 'text/javascript'],
  '/demo.js': [path.join(ROOT, 'public/demo.js'), 'text/javascript'],
  '/orchestra.js': [path.join(ROOT, 'public/orchestra.js'), 'text/javascript'],
  '/orchestra.css': [path.join(ROOT, 'public/orchestra.css'), 'text/css'],
  '/fonts/playfair.woff2': [path.join(ROOT, 'node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2'), 'font/woff2'],
  '/kitchen.js': [path.join(ROOT, 'public/kitchen.js'), 'text/javascript'],
  '/kitchen.css': [path.join(ROOT, 'public/kitchen.css'), 'text/css'],
  '/fonts/oswald.woff2': [path.join(ROOT, 'node_modules/@fontsource-variable/oswald/files/oswald-latin-wght-normal.woff2'), 'font/woff2'],
  '/santa.js': [path.join(ROOT, 'public/santa.js'), 'text/javascript'],
  '/santa.css': [path.join(ROOT, 'public/santa.css'), 'text/css'],
  '/fonts/christmas.woff2': [path.join(ROOT, 'node_modules/@fontsource/mountains-of-christmas/files/mountains-of-christmas-latin-700-normal.woff2'), 'font/woff2'],
  '/corporate.js': [path.join(ROOT, 'public/corporate.js'), 'text/javascript'],
  '/corporate.css': [path.join(ROOT, 'public/corporate.css'), 'text/css'],
  '/fonts/comic.woff2': [path.join(ROOT, 'node_modules/@fontsource/comic-neue/files/comic-neue-latin-700-normal.woff2'), 'font/woff2'],
  '/orio.js': [path.join(ROOT, 'public/orio.js'), 'text/javascript'],
  '/orio.css': [path.join(ROOT, 'public/orio.css'), 'text/css'],
  '/fonts/orbitron.woff2': [path.join(ROOT, 'node_modules/@fontsource/orbitron/files/orbitron-latin-700-normal.woff2'), 'font/woff2'],
  '/muna.js': [path.join(ROOT, 'public/muna.js'), 'text/javascript'],
  '/muna-plans.js': [path.join(ROOT, 'public/muna-plans.js'), 'text/javascript'],
  '/muna.css': [path.join(ROOT, 'public/muna.css'), 'text/css'],
  '/fonts/bangers.woff2': [path.join(ROOT, 'node_modules/@fontsource/bangers/files/bangers-latin-400-normal.woff2'), 'font/woff2'],
  '/cats.js': [path.join(ROOT, 'public/cats.js'), 'text/javascript'],
  '/cats-plans.js': [path.join(ROOT, 'public/cats-plans.js'), 'text/javascript'],
  '/cats.css': [path.join(ROOT, 'public/cats.css'), 'text/css'],
  '/fonts/fredoka.woff2': [path.join(ROOT, 'node_modules/@fontsource/fredoka/files/fredoka-latin-600-normal.woff2'), 'font/woff2'],
  '/neon.js': [path.join(ROOT, 'public/neon.js'), 'text/javascript'],
  '/neon.css': [path.join(ROOT, 'public/neon.css'), 'text/css'],
  '/fonts/oxanium.woff2': [path.join(ROOT, 'node_modules/@fontsource-variable/oxanium/files/oxanium-latin-wght-normal.woff2'), 'font/woff2'],
  '/bus.js': [path.join(ROOT, 'public/bus.js'), 'text/javascript'],
  '/bus.css': [path.join(ROOT, 'public/bus.css'), 'text/css'],
  '/fonts/lilita.woff2': [path.join(ROOT, 'node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2'), 'font/woff2'],
  '/egypt.js': [path.join(ROOT, 'public/egypt.js'), 'text/javascript'],
  '/egypt.css': [path.join(ROOT, 'public/egypt.css'), 'text/css'],
  '/style.css': [path.join(ROOT, 'public/style.css'), 'text/css'],
  '/vendor/highlight.mjs': [path.join(HIGHLIGHT, 'highlight.min.js'), 'text/javascript'],
  ...Object.fromEntries(fs.readdirSync(path.join(HIGHLIGHT, 'languages')).filter((f) => f.endsWith('.min.js')).map((f) => [`/vendor/languages/${f.slice(0, -7)}.mjs`, [path.join(HIGHLIGHT, 'languages', f), 'text/javascript']])),
  '/vendor/xterm.css': [nm('xterm/css/xterm.css'), 'text/css'],
  '/vendor/xterm.mjs': [nm('xterm/lib/xterm.mjs'), 'text/javascript'],
  '/vendor/fit.mjs': [nm('addon-fit/lib/addon-fit.mjs'), 'text/javascript'],
  '/vendor/links.mjs': [nm('addon-web-links/lib/addon-web-links.mjs'), 'text/javascript'],
};

// Any website you visit can send requests to localhost. The Host check stops DNS rebinding;
// the Origin check stops other sites from calling the API or opening a terminal socket.
const HOSTS = new Set([`localhost:${PORT}`, `127.0.0.1:${PORT}`]);
// Tailscale Serve, when it is turned on: it runs on this computer and passes on what comes to https://<this address>. It says who that is
// in a header, which it removes from what it receives, so only this user gets in. Funnel, open to the whole internet, never says who.
const TAILSCALE = process.env.AGENTS_SPY_TAILSCALE?.trim().toLowerCase();
const TAILSCALE_USER = process.env.AGENTS_SPY_TAILSCALE_USER?.trim().toLowerCase();
if ((TAILSCALE || TAILSCALE_USER) && !(/^[a-z0-9-]+(\.[a-z0-9-]+)+\.ts\.net$/.test(TAILSCALE || '') && TAILSCALE_USER)) {
  console.error('For Tailscale, set both AGENTS_SPY_TAILSCALE, as in my-pc.tail1234.ts.net, and AGENTS_SPY_TAILSCALE_USER, the login of your account there.');
  process.exit(1);
}
function trusted(req, needOrigin) {
  const { host, origin } = req.headers;
  if (TAILSCALE && host === TAILSCALE) return req.headers['tailscale-user-login']?.toLowerCase() === TAILSCALE_USER && (origin ? origin === `https://${host}` : !needOrigin);
  if (!HOSTS.has(host)) return false;
  return origin ? origin === `http://${host}` : !needOrigin;
}

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    if ((size += c.length) > 1e6) throw new HttpError(413, 'Request too large');
    chunks.push(c);
  }
  if (!size) return {};
  let body;
  try { body = JSON.parse(Buffer.concat(chunks)); } catch { throw new HttpError(400, 'Invalid JSON'); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Expected a JSON object');
  return body;
}

const server = http.createServer(async (req, res) => {
  const send = (status, body) => {
    res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify(body ?? null));
  };
  try {
    if (!trusted(req, req.method !== 'GET')) throw new HttpError(403, 'Forbidden');
    const { pathname, searchParams } = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && Object.hasOwn(STATIC, pathname)) {
      const [file, type] = STATIC[pathname];
      res.writeHead(200, {
        'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-cache',
        'content-security-policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'",
      });
      return void res.end(fs.readFileSync(file));
    }
    const picture = req.method === 'GET' && iconFile(pathname.match(/^\/icons\/([\w.-]+)\.svg$/)?.[1]);
    if (picture) {
      res.writeHead(200, { 'content-type': 'image/svg+xml', 'cache-control': 'max-age=86400', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'" });
      return void res.end(fs.readFileSync(picture));
    }
    for (const r of routes) {
      const m = r.method === req.method && pathname.match(r.re);
      if (m) return send(200, await r.handler(m.groups || {}, req.method === 'GET' ? Object.fromEntries(searchParams) : await readBody(req)));
    }
    throw new HttpError(404, 'Not found');
  } catch (e) {
    if (!(e instanceof HttpError)) console.error(e);
    if (!res.headersSent) send(e.status || 500, { error: e.message, code: e.code });
  }
});

// ---------- terminal sockets ----------
// Browser -> server: JSON {input} or {resize:[cols,rows]}. Server -> browser: raw terminal output.
const wss = new WebSocketServer({ noServer: true, maxPayload: 4 * 1024 * 1024 });
server.on('upgrade', (req, socket, head) => {
  const id = req.url.match(/^\/term\/([st]-[0-9a-f]+)$/)?.[1];
  if (!trusted(req, true) || !(db.sessions.some((s) => s.id === id) || db.projects.some((p) => terminalId(p) === id))) return socket.destroy();
  wss.handleUpgrade(req, socket, head, (ws) => {
    const term = pty.spawn('tmux', [...TMUX, 'attach-session', '-t', `=${id}`],
      { name: 'xterm-256color', cols: 120, rows: 35, cwd: ROOT, env: cleanEnv() });
    let open = true;
    term.onData((d) => ws.readyState === ws.OPEN && ws.send(d));
    term.onExit(() => { open = false; ws.close(); });
    ws.on('message', (raw) => {
      if (!open) return;
      try {
        const m = JSON.parse(raw);
        if (typeof m.input === 'string') term.write(m.input);
        if (Array.isArray(m.resize)) {
          const [c, r] = m.resize.map((n) => Math.max(2, Math.min(500, n | 0)));
          term.resize(c, r);
        }
      } catch {}
    });
    ws.on('close', () => { if (open) term.kill(); }); // detaches only; the session keeps running
    ws.on('error', () => {});
  });
});

server.on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} is in use. Try: PORT=4848 npm start` : e);
  process.exit(1);
});

// Forget sessions that ended while Agents Spy was off.
const alive = new Set((await liveSessions()).map((s) => s.id));
for (const s of db.sessions) if (!alive.has(s.id)) for (const f of [stateFile(s.id), `${stateFile(s.id)}.json`]) fs.rmSync(f, { force: true });
db.sessions = db.sessions.filter((s) => alive.has(s.id));
save();

server.listen(PORT, HOST, () => console.log(`Agents Spy running at http://localhost:${PORT}${TAILSCALE ? ` and, for ${TAILSCALE_USER}, https://${TAILSCALE}` : ''}`));
