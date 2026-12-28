// What Claude can use in a project: skills, MCP servers, plugins and agents. Nothing is started or changed to find out, and what
// a server is run with (its command, address, keys) stays here, as it can hold secrets.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { HOME, attachments, callable, frontmatter, oneLine } from './skills.js';

const run = promisify(execFile);
const CONFIG = process.env.CLAUDE_CONFIG_DIR ? path.join(HOME, '.claude.json') : path.join(os.homedir(), '.claude.json');
const isObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const json = (file) => { try { const v = JSON.parse(fs.readFileSync(file, 'utf8')); return isObject(v) ? v : {}; } catch { return {}; } };
const names = (dir) => { try { return fs.readdirSync(dir); } catch { return []; } };
const strings = (...lists) => new Set(lists.flatMap((l) => (Array.isArray(l) ? l.filter((x) => typeof x === 'string') : [])));

// ---------- plugins ----------
async function plugins(dir, env) {
  let list;
  try { list = JSON.parse((await run('claude', ['plugin', 'list', '--json'], { cwd: dir, env, timeout: 15000, maxBuffer: 8 * 1024 * 1024 })).stdout); } catch { return null; }
  const found = new Map();
  for (const p of Array.isArray(list) ? list : []) {
    if (typeof p?.id !== 'string' || (p.projectPath && p.projectPath !== dir)) continue; // installed for another project
    if (found.has(p.id) && !p.enabled) continue; // it can be installed twice, for you and for the project
    const [name, market] = p.id.split('@');
    const root = typeof p.installPath === 'string' ? p.installPath : null;
    const about = root ? json(path.join(root, '.claude-plugin', 'plugin.json')) : {};
    found.set(p.id, { short: name, root, manifest: about, enabled: !!p.enabled, item: {
      name: oneLine(p.displayName || name), about: oneLine(p.summary || about.description), off: !p.enabled,
      from: market === 'builtin' ? 'builtin' : p.scope === 'user' ? 'user' : 'project' } });
  }
  return [...found.values()];
}

// ---------- the latest conversation: the only place that tells what Claude really loaded ----------
function loaded(transcripts) {
  const tools = new Set();
  const agents = new Map();
  const servers = new Set();
  let builtIn = new Set();
  for (const list of attachments(transcripts, ['agent_listing_delta', 'deferred_tools_delta', 'mcp_instructions_delta'])) {
    if (!list.length) continue;
    for (const a of list) {
      if (a.type === 'deferred_tools_delta') {
        for (const t of strings(a.addedNames, a.surfacedNames)) tools.add(t);
        for (const t of strings(a.removedNames)) tools.delete(t);
      } else if (a.type === 'mcp_instructions_delta') for (const s of strings(a.addedNames)) servers.add(s);
      else {
        builtIn = new Set([...builtIn, ...strings(a.builtInTypes, a.builtInPluginTypes)]);
        const lines = [...strings(a.addedLines)];
        for (const t of strings(a.addedTypes)) agents.set(t, oneLine((lines.find((l) => l.startsWith(`- ${t}: `)) || '').slice(t.length + 4).replace(/\s*\(Tools: [^)]*\)\s*$/, '')));
        for (const t of strings(a.removedTypes)) agents.delete(t);
      }
    }
    return { tools: [...tools], agents, builtIn, servers };
  }
  return null;
}

// ---------- MCP servers ----------
const plain = (name) => name.replace(/[^\w-]/g, '_'); // how a server is called in the names of its tools
function where(server) { // the host only: an address can have a key in it
  if (!isObject(server)) return '';
  if (typeof server.url === 'string') { try { return `Remote, at ${new URL(server.url).host}`; } catch { return 'Remote'; } }
  return server.command ? 'Runs on this computer' : '';
}
function mcpServers(dir, using, seen) {
  const config = json(CONFIG);
  const here = isObject(config.projects?.[dir]) ? config.projects[dir] : {};
  const settings = [path.join(HOME, 'settings.json'), path.join(dir, '.claude', 'settings.json'), path.join(dir, '.claude', 'settings.local.json')].map(json);
  const off = strings(here.disabledMcpServers);
  const refused = strings(here.disabledMcpjsonServers, ...settings.map((s) => s.disabledMcpjsonServers));
  const approved = strings(here.enabledMcpjsonServers, ...settings.map((s) => s.enabledMcpjsonServers));
  const all = settings.some((s) => s.enableAllProjectMcpServers === true);
  const found = new Map();
  const add = (name, from, about, more) => { if (!found.has(plain(name))) found.set(plain(name), { name: oneLine(name), about, from, off: off.has(name), ...more }); };
  const each = (servers, fn) => { if (isObject(servers)) for (const [name, s] of Object.entries(servers)) fn(name, s); };

  each(here.mcpServers, (name, s) => add(name, 'project', where(s)));
  each(json(path.join(dir, '.mcp.json')).mcpServers, (name, s) => add(name, 'project', where(s),
    refused.has(name) ? { off: true } : all || approved.has(name) ? {} : { note: 'Not approved yet' }));
  each(config.mcpServers, (name, s) => add(name, 'user', where(s)));
  for (const p of using) {
    const own = p.manifest.mcpServers;
    for (const servers of [json(path.join(p.root, '.mcp.json')), isObject(own) ? { mcpServers: own } : {}]) {
      each(servers.mcpServers ?? servers, (name, s) => add(`plugin:${p.short}:${name}`, 'plugin', where(s)));
    }
  }
  // Connectors belong to the account, so no file lists them for certain. Before the first conversation, the ones used before are shown.
  const known = [...strings(config.claudeAiMcpEverConnected, [...off]), ...(seen?.servers ?? [])];
  const tools = new Map();
  for (const t of seen?.tools ?? []) {
    const at = /^mcp__(.+?)__(.+)$/.exec(t);
    if (at) tools.set(at[1], [...(tools.get(at[1]) ?? []), at[2]]);
  }
  const other = (name) => add(name, name.startsWith('claude.ai ') ? 'account' : name.startsWith('plugin:') ? 'plugin' : 'other', '');
  // One that is switched off is not in the conversation. Of those only connectors are sure to exist still.
  for (const name of known) if ((!seen && !off.has(name)) || tools.has(plain(name)) || seen?.servers.has(name) || (off.has(name) && name.startsWith('claude.ai '))) other(name);
  for (const name of tools.keys()) if (!found.has(name)) other(known.find((k) => plain(k) === name) ?? name);
  for (const [key, s] of found) {
    const own = tools.get(key);
    if (!own || s.off || s.note) continue;
    if (own.every((t) => /^(complete_)?authenticat(e|ion)$/.test(t))) s.note = 'Needs sign-in';
    else s.tools = own.length;
  }
  return [...found.values()];
}

// ---------- agents ----------
function agents(dir, using, seen) {
  const found = new Map();
  const add = (name, about, from) => { if (name && !found.has(name)) found.set(name, { name: oneLine(name), about, from }); };
  const read = (root, from, prefix = '') => {
    for (const f of names(root)) {
      if (!f.endsWith('.md')) continue;
      const head = frontmatter(path.join(root, f));
      if (head) add(prefix + (head.name || f.slice(0, -3)), head.about, from);
    }
  };
  read(path.join(dir, '.claude', 'agents'), 'project');
  read(path.join(HOME, 'agents'), 'user');
  for (const p of using) read(path.join(p.root, 'agents'), 'plugin', `${p.short}:`);
  // From the conversation only what no file can tell, so that an agent deleted since is not listed.
  for (const [name, about] of seen?.agents ?? []) if (seen.builtIn.has(name)) add(name, about, 'builtin');
  return [...found.values()];
}

function skills(dir, transcripts, using) {
  const list = callable(dir, transcripts).filter((s) => s.kind === 'skill').map(({ name, about, from }) => ({ name, about, from }));
  const have = new Set(list.map((s) => s.name));
  for (const p of using) {
    for (const name of names(path.join(p.root, 'skills'))) {
      const head = frontmatter(path.join(p.root, 'skills', name, 'SKILL.md'));
      if (head && !head.hidden && !have.has(`${p.short}:${name}`)) list.push({ name: `${p.short}:${name}`, about: head.about, from: 'plugin' });
    }
  }
  const settings = [path.join(HOME, 'settings.json'), path.join(dir, '.claude', 'settings.json'), path.join(dir, '.claude', 'settings.local.json')].map(json);
  const choice = Object.assign({}, ...settings.map((s) => (isObject(s.skillOverrides) ? s.skillOverrides : {})));
  return list.map((s) => (choice[s.name] === 'off' ? { ...s, off: true } : s));
}

/** Entries: { name, about, from, off, note, tools }. `plugins` is null when Claude could not list them; `seen` is false before the first conversation. */
export async function toolbox(dir, transcripts, env) {
  const installed = await plugins(dir, env);
  const using = (installed ?? []).filter((p) => p.enabled && p.root);
  const seen = loaded(transcripts);
  return { seen: !!seen, skills: skills(dir, transcripts, using), mcp: mcpServers(dir, using, seen), plugins: installed?.map((p) => p.item) ?? null, agents: agents(dir, using, seen) };
}
