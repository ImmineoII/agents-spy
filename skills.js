// Which skills and commands can be called in a project, for the chat's "/" picker and the skills panel (toolbox.js).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const HOME = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
const COMMANDS = {
  clear: 'Start a fresh conversation', compact: 'Shorten the conversation to free up context', context: 'Show what fills the context',
  model: 'Choose the model', effort: 'Choose how hard Claude thinks', resume: 'Reopen an earlier conversation', rename: 'Rename this session',
  usage: 'Show plan usage', mcp: 'Manage MCP servers', agents: 'Manage agents', memory: 'Edit memory files', permissions: 'Manage permissions', help: 'Show help',
};
export const oneLine = (s) => String(s || '').replace(/\s+/g, ' ').trim().replace(/^"|"$/g, '').slice(0, 300);

export function frontmatter(file) {
  try {
    const head = /^---\r?\n([\s\S]*?)\r?\n---/.exec(fs.readFileSync(file, 'utf8'))?.[1] || '';
    const at = /^description:[ \t]*(.*(?:\r?\n[ \t]+.*)*)/m.exec(head)?.[1] || '';
    return { name: oneLine(/^name:[ \t]*(.*)/m.exec(head)?.[1]), hidden: /^user-invocable:\s*false/m.test(head), about: oneLine(at.replace(/^[>|][+-]?\s*\n/, '')) };
  } catch { return null; }
}
// Skill and command files in a .claude folder: up to date even before the first conversation.
function fromFiles(root, add) {
  const list = (d) => { try { return fs.readdirSync(path.join(root, d)); } catch { return []; } };
  for (const name of list('skills')) {
    const found = frontmatter(path.join(root, 'skills', name, 'SKILL.md'));
    if (found && !found.hidden) add(name, found.about);
  }
  for (const name of list('commands')) if (name.endsWith('.md')) add(name.slice(0, -3), frontmatter(path.join(root, 'commands', name))?.about);
}
/** What Claude Code told the model near the start of each of the latest conversations, newest first: a list of the attachments of these types. */
export function* attachments(dir, types) {
  let files = [];
  try {
    files = fs.readdirSync(dir).filter((f) => f.endsWith('.jsonl')).map((f) => path.join(dir, f))
      .map((f) => ({ f, at: fs.statSync(f).mtimeMs })).sort((a, b) => b.at - a.at).slice(0, 8);
  } catch {}
  for (const { f } of files) {
    const fd = fs.openSync(f, 'r');
    const buf = Buffer.alloc(2 * 1024 * 1024); // the list comes near the start
    let n;
    try { n = fs.readSync(fd, buf, 0, buf.length, 0); } finally { fs.closeSync(fd); }
    const found = [];
    for (const line of buf.toString('utf8', 0, n).split('\n')) {
      if (!types.some((t) => line.includes(`"${t}"`))) continue;
      try { const a = JSON.parse(line).attachment; if (types.includes(a?.type)) found.push(a); } catch {}
    }
    yield found;
  }
}
// The skills among them: also has built-in, plugin and server skills.
function fromConversation(dir, add) {
  for (const list of attachments(dir, ['skill_listing'])) {
    for (const a of list) {
      if (!Array.isArray(a.names) || !a.names.length) continue;
      const own = a.contentWithoutServedSkills ?? a.content;
      for (const name of a.names) {
        const line = (text) => text.split('\n').find((l) => l.startsWith(`- ${name}: `) || l.startsWith(`- ${name} (`)); // some have a second name in brackets
        const about = (line(a.content) || '').slice(name.length + 2).replace(/^( \([^)]*\))?:/, '');
        const served = !line(own);
        add(name, oneLine(about), served ? 'server' : name.includes(':') ? 'plugin' : 'builtin');
      }
      return;
    }
  }
}

/** Entries: { name, about, kind: 'skill' | 'command', from, served } — served skills come from an MCP server. */
export function callable(projectPath, transcriptDir) {
  const found = new Map();
  const add = (name, about, from) => {
    if (!/^[\w][\w:.-]*$/.test(name)) return;
    const old = found.get(name);
    if (!old) found.set(name, { name, about: about || '', kind: 'skill', from, served: from === 'server' });
    else if (!old.about) old.about = about || '';
  };
  fromFiles(path.join(projectPath, '.claude'), (name, about) => add(name, about, 'project'));
  const own = new Set(found.keys()); // the project's own skills are listed first
  fromFiles(HOME, (name, about) => add(name, about, 'user'));
  fromConversation(transcriptDir, add);
  const skills = [...found.values()].sort((a, b) => own.has(b.name) - own.has(a.name) || a.served - b.served || a.name.localeCompare(b.name));
  return [...skills, ...Object.entries(COMMANDS).filter(([n]) => !found.has(n)).map(([name, about]) => ({ name, about, kind: 'command', served: false }))];
}
