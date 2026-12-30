// Reads what running Claude Code sessions and their agents are doing.
// Session list: `claude agents --json`. Details: Claude's own transcript files, read incrementally.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { addTokens, noTokens, readLines, tokensOf } from './tokens.js';

const run = promisify(execFile);
const CONFIG = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
const PROJECTS = path.join(CONFIG, 'projects');
const FIRST_READ = 1024 * 1024; // for long transcripts, start near the end
const QUIET_AFTER = 15 * 60000; // an unfinished agent silent for this long is no longer "working"
const SHOW_FINISHED = 30000; // then they leave the board
const MAX_FINISHED = 6;

export const transcriptDir = (cwd) => path.join(PROJECTS, slug(cwd));
const slug = (dir) => dir.replace(/[^a-zA-Z0-9]/g, '-');

// ---------- running sessions ----------
let listing = { at: 0, promise: null };
export function runningSessions(env) {
  if (!listing.promise || Date.now() - listing.at > 2000) {
    listing = {
      at: Date.now(),
      promise: run('claude', ['agents', '--json'], { env, timeout: 8000, maxBuffer: 8 * 1024 * 1024 })
        .then((r) => JSON.parse(r.stdout)).then((l) => (Array.isArray(l) ? l.map(settled) : [])).catch(() => []),
    };
  }
  return listing.promise;
}

// What Claude's own file on the session adds to the list:
// - The list calls a session busy for as long as a command it left in the background runs, such as a server, even when Claude
//   has finished. There it is "shell".
// - Whether it is connected to Remote Control. Only yes or no: the id is a link to the session, so it stays here.
function settled(s) {
  if (!Number.isInteger(s?.pid)) return s;
  try {
    const own = JSON.parse(fs.readFileSync(path.join(CONFIG, 'sessions', `${s.pid}.json`), 'utf8'));
    if (own.sessionId === s.sessionId) return { ...s, status: s.status === 'busy' && own.status === 'shell' ? 'idle' : s.status, remote: !!own.bridgeSessionId };
  } catch {} // no such file, or it is being written
  return s;
}

// ---------- transcripts ----------
const short = (s, n = 140) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const base = (p) => path.basename(String(p ?? ''));
function describe(name, i = {}) {
  switch (name) {
    case 'Bash': return short(i.description || i.command);
    case 'Read': return `Reading ${base(i.file_path)}`;
    case 'Edit': case 'Write': case 'NotebookEdit': return `Editing ${base(i.file_path || i.notebook_path)}`;
    case 'Grep': case 'Glob': return `Searching for ${short(i.pattern, 80)}`;
    case 'WebSearch': return `Searching the web: ${short(i.query, 100)}`;
    case 'WebFetch': return `Reading ${short(i.url, 100)}`;
    case 'Agent': case 'Task': return `Starting agent: ${short(i.description, 100)}`;
    case 'Skill': return `Using skill ${short(i.skill, 60)}`;
    case 'AskUserQuestion': return 'Asking you a question';
    case 'ExitPlanMode': return 'Waiting for you to approve a plan';
    case 'SubagentHandback': return 'Reporting back';
    default: {
      const mcp = /^mcp__(.+?)__(.+)$/.exec(name);
      return mcp ? `Using ${mcp[2]} (${mcp[1]})` : `Using ${name}`;
    }
  }
}

/** 'claude-opus-5-6', 'claude-haiku-5-5-20260101' or 'sonnet', as people say it: 'Opus 5.6', 'Haiku 5.5', 'Sonnet'. Null when it says nothing. */
export function modelName(id) {
  if (typeof id !== 'string' || !id || /^(<.*>|inherit|default)$/.test(id)) return null; // '<synthetic>' is Claude Code itself
  const words = id.replace(/^.*claude-/, '').replace(/\[.*$|@.*$|-v\d+(:\d+)?$/g, '').split('-').filter((w) => !/^(\d{6,}|latest)$/.test(w));
  const name = words.filter((w) => !/^\d+$/.test(w)).join(' ');
  if (!name) return short(id, 40);
  return short(`${name[0].toUpperCase()}${name.slice(1)} ${words.filter((w) => /^\d+$/.test(w)).join('.')}`, 40);
}

const readers = new Map(); // file -> parsed progress
function follow(file) {
  let stat;
  try { stat = fs.statSync(file); } catch { return null; }
  let r = readers.get(file);
  if (!r || stat.size < r.offset) {
    r = { offset: Math.max(0, stat.size - FIRST_READ), pending: new Map(), spawned: new Set(), text: '', tools: 0 };
    r.partial = r.offset > 0;
    readers.set(file, r);
  }
  r.mtime = stat.mtimeMs;
  r.birth = stat.birthtimeMs || stat.ctimeMs;
  if (stat.size === r.offset) return r;

  const buf = Buffer.alloc(stat.size - r.offset);
  const fd = fs.openSync(file, 'r');
  let n;
  try { n = fs.readSync(fd, buf, 0, buf.length, r.offset); } finally { fs.closeSync(fd); }
  const end = buf.subarray(0, n).lastIndexOf(10);
  if (end < 0) return r; // the line is still being written
  r.offset += end + 1;
  const lines = buf.toString('utf8', 0, end).split('\n');
  if (r.partial) { lines.shift(); r.partial = false; }

  for (const line of lines) {
    if (!line.includes('"type":"assistant"') && !line.includes('"type":"user"')) continue;
    let j;
    try { j = JSON.parse(line); } catch { continue; }
    const content = j.message?.content;
    if (j.type === 'assistant' && Array.isArray(content)) {
      const model = modelName(j.message.model);
      if (model) { r.model = model; r.effort = typeof j.effort === 'string' ? j.effort : null; } // of the latest reply
      for (const c of content) {
        if (c.type === 'text' && c.text?.trim()) r.text = short(c.text, 200);
        if (c.type !== 'tool_use') continue;
        r.tools++;
        r.pending.set(c.id, describe(c.name, c.input));
        if (c.name === 'Agent' || c.name === 'Task') r.spawned.add(c.id);
      }
    } else if (j.type === 'user') {
      const results = Array.isArray(content) ? content.filter((c) => c.type === 'tool_result') : [];
      for (const c of results) r.pending.delete(c.tool_use_id);
      if (!results.length && !j.isMeta) r.pending.clear(); // a new prompt or an interruption
    }
  }
  return r;
}
const doing = (r) => [...(r?.pending.values() || [])].at(-1) || null;

const locations = new Map();
export function transcript(sessionId, cwd) {
  if (locations.has(sessionId)) return locations.get(sessionId);
  const name = `${sessionId}.jsonl`;
  let file = path.join(PROJECTS, slug(cwd), name);
  if (!fs.existsSync(file)) { // the session may have changed folder since it started
    let dirs = [];
    try { dirs = fs.readdirSync(PROJECTS); } catch {}
    file = dirs.map((d) => path.join(PROJECTS, d, name)).find((f) => fs.existsSync(f));
  }
  if (file) locations.set(sessionId, file);
  return file || null;
}

const NOISE = /^\s*(<|Another Claude session sent|Caveat:|\[Request interrupted)/; // harness text, not something you typed
const plainText = (s) => s.replace(/\x1b\[[0-9;]*m/g, '').trim();
// The lines an edit really changes, with up to two unchanged lines around them.
function changes(before, after) {
  const a = String(before ?? '').split('\n');
  const b = String(after ?? '').split('\n');
  let top = 0;
  while (top < a.length && top < b.length && a[top] === b[top]) top++;
  let end = 0;
  while (end < a.length - top && end < b.length - top && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;
  const out = a.slice(top, a.length - end);
  const into = b.slice(top, b.length - end);
  const same = (l) => `  ${l}`;
  return {
    stat: `+${into.length} −${out.length}`,
    text: [...a.slice(Math.max(0, top - 2), top).map(same), ...out.map((l) => `- ${l}`), ...into.map((l) => `+ ${l}`), ...a.slice(a.length - end, a.length - end + 2).map(same)].join('\n'),
  };
}
const nearPath = (p) => String(p ?? '').split('/').slice(-2).join('/');
/** How a tool call is shown in the chat: { label, what, detail, lang, stat }. */
function toolView(name, i = {}) {
  switch (name) {
    case 'Bash': return { label: 'Bash', what: short(i.description || i.command), detail: i.command, lang: 'bash' };
    case 'Edit': { const c = changes(i.old_string, i.new_string); return { label: 'Edit', what: nearPath(i.file_path), detail: c.text, lang: 'diff', stat: c.stat }; }
    case 'Write': return { label: 'Write', what: nearPath(i.file_path), detail: i.content, lang: path.extname(i.file_path || '').slice(1), stat: `${String(i.content ?? '').split('\n').length} lines` };
    case 'Read': return { label: 'Read', what: nearPath(i.file_path) };
    case 'Grep': case 'Glob': return { label: 'Search', what: short(i.pattern) };
    case 'WebSearch': return { label: 'Web search', what: short(i.query) };
    case 'WebFetch': return { label: 'Web page', what: short(i.url) };
    case 'Agent': case 'Task': return { label: 'Agent', what: short(i.description), detail: i.prompt };
    case 'Skill': return { label: 'Skill', what: short(i.skill) };
    default: {
      const mcp = /^mcp__(.+?)__(.+)$/.exec(name);
      const given = Object.keys(i).length ? JSON.stringify(i, null, 2) : '';
      return { label: mcp ? mcp[2] : name, what: mcp ? mcp[1] : '', detail: given, lang: 'json' };
    }
  }
}
// The start and end of a tool's output; the middle of a long one is left out.
function toolResult(m, content) {
  const t = plainText((typeof content === 'string' ? content : Array.isArray(content) ? content.map((c) => (c.type === 'text' ? c.text : `[${c.type}]`)).join('\n') : '')
    .replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, ''));
  if (/^\(Bash completed with no output\)$/.test(t)) return;
  const lines = t ? t.split('\n').map((l) => l.slice(0, 400)) : [];
  if (m.tool === 'Read' && !m.failed) { m.stat = lines.length === 1 && /^\[image\]/.test(t) ? 'image' : `${lines.length} lines`; return; }
  if ((m.tool === 'Edit' || m.tool === 'Write') && !m.failed) return;
  m.lines = lines.length;
  m.result = (lines.length > 40 ? [...lines.slice(0, 25), `… ${lines.length - 37} more lines …`, ...lines.slice(-12)] : lines).join('\n').slice(0, 4000);
}
// What a tool call changed in files, from Claude's own record of it. Commands have one too: Claude compares the files
// before and after. As [{ path, stat, note, hunks: [{ old, now, lines }] }], cut short when it is long.
const MOST = 12000; // characters of changes per tool call
const MOST_FILES = 12;
function changedFiles(done, cwd) {
  if (!done || typeof done !== 'object') return null;
  let files = [];
  let others = 0;
  if (Array.isArray(done.bashEditDiff?.files)) { files = done.bashEditDiff.files; others = done.bashEditDiff.moreFiles || 0; }
  else if (typeof done.filePath === 'string' && Array.isArray(done.structuredPatch)) {
    const text = done.type === 'create' && typeof done.content === 'string' ? done.content.replace(/\n$/, '') : '';
    files = [{ filePath: done.filePath, created: done.type === 'create', hunks: text ? [{ oldStart: 0, newStart: 1, lines: text.split('\n').map((l) => `+${l}`) }] : done.structuredPatch }];
  }
  files = files.filter((f) => typeof f?.filePath === 'string' && Array.isArray(f.hunks));
  if (!files.length) return null;
  others += Math.max(0, files.length - MOST_FILES);
  let left = MOST;
  const shown = files.slice(0, MOST_FILES).map((f) => {
    let [added, removed, hidden] = [0, 0, 0];
    const hunks = [];
    for (const h of f.hunks) {
      const lines = [];
      for (const l of h.lines || []) {
        if (l[0] === '+') added++; else if (l[0] === '-') removed++;
        if (left > 0) { const cut = l.slice(0, 400); lines.push(cut); left -= cut.length + 1; } else hidden++;
      }
      if (lines.length) hunks.push({ old: h.oldStart, now: h.newStart, lines });
    }
    const near = cwd && f.filePath.startsWith(`${cwd}/`) ? f.filePath.slice(cwd.length + 1) : nearPath(f.filePath);
    return { path: near, stat: `+${added} −${removed}`, note: f.created ? 'new file' : f.deleted ? 'deleted' : '', hunks, hidden };
  });
  return { files: shown, others };
}
// What a user record says: typed text, a slash command, or a command's output.
// `origin` is Claude's own note of who wrote it: 'human', or a peer, a notification and so on.
function userText(t, origin) {
  const command = /<command-name>(.*?)<\/command-name>/s.exec(t);
  if (command && /^\/?(model|effort|plan)$/.test(command[1]) && !/<command-args>\s*[^<\s]/.test(t)) return null; // the chat's own buttons
  if (command) return { role: 'you', text: `${command[1]} ${/<command-args>(.*?)<\/command-args>/s.exec(t)?.[1] || ''}`.trim() };
  const output = /<local-command-stdout>(.*?)<\/local-command-stdout>/s.exec(t);
  if (output) return { role: 'info', text: plainText(output[1]) };
  if (/^\s*\[Request interrupted/.test(t)) return { role: 'info', text: 'Interrupted' };
  if (origin?.kind !== 'human' && NOISE.test(t)) return null;
  return { role: 'you', text: t.replace(/<pasted_content id="[^"]*">\n?|\n?<\/pasted_content(?: id="[^"]*")?>/g, '').trim() }; // Claude wraps pastes in a tag
}

const chats = new Map(); // file, or file + '*' for the whole conversation -> { offset, out, tools, more, task }
const LATEST = 300;
const WHOLE = 5000;
/** The latest messages of a conversation, or with `all` the whole of it: { messages, more, rev }. */
export function messages(sessionId, cwd, all) {
  const file = transcript(sessionId, cwd);
  return file ? readMessages(file, { all }) : { messages: [], more: false, rev: 'none' };
}
function readMessages(file, { all = false, agent = false } = {}) {
  const { size } = fs.statSync(file);
  const key = all ? `${file}*` : file;
  let c = chats.get(key);
  if (!c || size < c.offset) {
    const start = all ? 0 : Math.max(0, size - 3 * FIRST_READ);
    // An agent's first message is its task, whatever it looks like.
    c = { offset: start, out: [], tools: new Map(), more: start > 0, partial: start > 0, task: agent && start === 0 };
  }
  chats.delete(key);
  chats.set(key, c); // most recently used last
  if (chats.size > 12) chats.delete(chats.keys().next().value);
  if (size > c.offset) {
    c.offset = readLines(file, c.offset, size, (line) => {
      if (c.partial) c.partial = false; else addLine(c, line, agent);
    });
    const max = all ? WHOLE : LATEST;
    if (c.out.length > max) { c.out = c.out.slice(-max); c.more = true; }
  }
  return { messages: c.out, more: c.more && !all, rev: `${path.basename(file)}-${all ? 'all' : 'latest'}-${c.offset}` };
}
function addLine(c, line, agent) {
  const { out, tools } = c;
  const add = (id, m) => { if (m?.text) out.push({ id, ...m, text: m.text.slice(0, 20000) }); };
  if (!/"type":"(assistant|user|system|attachment)"/.test(line)) return;
  let j;
  try { j = JSON.parse(line); } catch { return; }
  if (j.isMeta || (j.isSidechain && !agent)) return;
  if (j.type === 'attachment') { // messages typed while Claude was busy
    if (c.task) return; // the user's own prompt, copied to the agent as background
    const a = j.attachment;
    if (a?.type === 'queued_command' && typeof a.prompt === 'string') add(j.uuid, userText(a.prompt, a.origin));
    return;
  }
  if (j.type === 'system') {
    if (typeof j.content === 'string' && /<(command-name|local-command-stdout)>/.test(j.content)) add(j.uuid, userText(j.content));
    return;
  }
  if (j.isCompactSummary) return add(j.uuid, { role: 'info', text: 'Claude summarised the earlier conversation to free up space' });
  if (j.type !== 'assistant' && j.type !== 'user') return;
  const content = j.message?.content;
  const parts = typeof content === 'string' ? [{ type: 'text', text: content }] : Array.isArray(content) ? content : [];
  const only = parts.filter((p) => p.type === 'tool_result').length === 1; // then the record's details are about that one
  parts.forEach((part, i) => {
    const id = `${j.uuid}-${i}`;
    if (agent && part.type === 'tool_use' && part.name === 'SubagentHandback' && typeof part.input?.message === 'string') {
      add(id, { role: 'claude', text: part.input.message.trim() }); // its final report
    } else if (part.type === 'tool_use') {
      const m = { id, role: 'tool', tool: part.name, text: describe(part.name, part.input), ...toolView(part.name, part.input) };
      m.detail = String(m.detail ?? '').slice(0, 4000);
      tools.set(part.id, m);
      out.push(m);
    } else if (part.type === 'tool_result') {
      const m = tools.get(part.tool_use_id);
      if (m) {
        m.done = true;
        if (part.is_error) m.failed = true;
        toolResult(m, part.content);
        const changed = only && !m.failed && changedFiles(j.toolUseResult, j.cwd);
        if (changed) { m.changed = changed; if (m.tool === 'Edit') m.stat = changed.files[0].stat; }
        tools.delete(part.tool_use_id);
      }
    } else if (part.type === 'image') add(id, { role: 'you', text: '[image]' });
    else if (part.type === 'text' && part.text?.trim()) {
      add(id, j.type !== 'user' ? { role: 'claude', text: part.text.trim() } : c.task ? { role: 'you', text: part.text.trim() } : userText(part.text, j.origin));
      if (j.type === 'user') c.task = false;
    }
  });
}

const metas = new Map();
function readMeta(file) {
  const { mtimeMs } = fs.statSync(file);
  const hit = metas.get(file);
  if (hit?.mtimeMs === mtimeMs) return hit.meta;
  const meta = JSON.parse(fs.readFileSync(file, 'utf8'));
  metas.set(file, { mtimeMs, meta });
  return meta;
}

const titleOf = (meta) => short(meta.description || meta.name || meta.agentType || 'Agent', 160);
/** One agent of a conversation, finished or not, with its messages. Null when there is no such agent. */
export function agentChat(sessionId, cwd, id, all) {
  const file = /^[\w-]+$/.test(id) && transcript(sessionId, cwd);
  if (!file) return null;
  const log = path.join(file.slice(0, -'.jsonl'.length), 'subagents', `agent-${id}.jsonl`);
  let meta, stat;
  try { meta = readMeta(log.replace(/\.jsonl$/, '.meta.json')); stat = fs.statSync(log); } catch { return null; }
  const state = agentState(meta, stat);
  return {
    ...readMessages(log, { all, agent: true }),
    agent: { id, title: titleOf(meta), type: meta.agentType, state, activity: state === 'working' ? doing(follow(log)) || 'Thinking' : null, tokens: tokensOf(log) },
  };
}
const agentState = (meta, stat) => (meta.finished || meta.stoppedByUser ? 'done' : Date.now() - stat.mtimeMs > QUIET_AFTER ? 'quiet' : 'working');

function agentsOf(file, startedAt) {
  const dir = path.join(file.slice(0, -'.jsonl'.length), 'subagents');
  let names = [];
  try { names = fs.readdirSync(dir).filter((f) => f.endsWith('.meta.json')); } catch {}
  const now = Date.now();
  const all = [];
  const tokens = noTokens();
  for (const name of names) {
    addTokens(tokens, tokensOf(path.join(dir, name.replace('.meta.json', '.jsonl'))));
    try {
      const meta = readMeta(path.join(dir, name));
      const log = path.join(dir, name.replace('.meta.json', '.jsonl'));
      const stat = fs.statSync(log);
      if (stat.mtimeMs < startedAt) continue; // from an earlier run of this conversation
      const state = agentState(meta, stat);
      all.push({ id: name.replace(/^agent-|\.meta\.json$/g, ''), meta, log, state, endedAt: stat.mtimeMs });
    } catch {} // files can appear or change while being read
  }
  const recent = all.filter((a) => a.state !== 'working').sort((a, b) => b.endedAt - a.endedAt)
    .filter((a) => now - a.endedAt < SHOW_FINISHED).slice(0, MAX_FINISHED);
  const shown = all.filter((a) => a.state === 'working' || recent.includes(a));
  for (const a of shown) a.r = follow(a.log);
  return {
    tokens: { ...tokens, count: names.length },
    list: shown.map((a) => ({
      id: a.id,
      title: titleOf(a.meta),
      tokens: tokensOf(a.log),
      type: a.meta.agentType,
      // Until its first reply, what it was started with.
      model: a.r?.model || modelName(a.meta.model),
      effort: a.r?.model ? a.r.effort : a.meta.effort || null,
      state: a.state,
      activity: a.state === 'working' ? doing(a.r) || 'Thinking' : null,
      tools: a.r?.tools || 0,
      startedAt: Math.round(a.r?.birth || a.endedAt),
      endedAt: a.state === 'working' ? null : Math.round(a.endedAt),
      // An agent started by another agent hangs under that agent.
      parent: shown.find((b) => b !== a && b.r?.spawned.has(a.meta.toolUseId))?.id || null,
    })).sort((a, b) => a.startedAt - b.startedAt),
  };
}

/** What one running session (an entry of runningSessions) and its agents are doing. */
export function inspect(s) {
  const file = s.sessionId && transcript(s.sessionId, s.cwd);
  if (!file) return { activity: null, message: '', agents: [] };
  const r = follow(file);
  const { list, tokens } = agentsOf(file, s.startedAt || 0);
  return { activity: doing(r), message: r?.text || '', model: r?.model || null, effort: r?.effort || null, agents: list, tokens: tokensOf(file), agentTokens: tokens };
}
