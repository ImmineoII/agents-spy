// Understands what Claude Code is showing in its terminal, so the chat can offer the same choices.
import { createHash } from 'node:crypto';

const RULE = /^\s*[─▔━]{20,}/;
const HINT = /\b(esc to cancel|enter to (select|confirm|save|submit)|to navigate)\b/i;
const ENTRY = /^(type something|tell claude what|other\b|no, and tell claude)/i;
const MODES = { auto: 'auto', manual: 'manual', plan: 'plan', 'accept edits': 'acceptEdits', 'bypass permissions': 'bypass' };
const strip = (s) => s.replace(/\s+$/, '');

/**
 * mode: 'prompt' (the input box is ready), 'menu' (Claude offers choices) or 'other' (starting, or a screen only the terminal can show).
 */
export function readScreen(text) {
  const lines = text.split('\n').map(strip);
  const shown = /[⏵⏸]+\s+(auto|manual|plan|accept edits|bypass permissions)\b.*? on\b/m.exec(text)?.[1];
  const permissionMode = shown ? MODES[shown] : null;

  // The input box: a line starting with the prompt mark, between two rules.
  for (let i = lines.length - 1; i > 0; i--) {
    if (!/^[❯!]/.test(lines[i]) || !RULE.test(lines[i - 1])) continue;
    let end = i + 1;
    while (end < lines.length && !RULE.test(lines[end])) end++;
    if (end < lines.length) return { mode: 'prompt', permissionMode, inputLines: end - i, input: lines[i].slice(1).trim() };
  }

  const hint = lines.findLastIndex((l) => HINT.test(l));
  if (hint < 0) return { mode: 'other', permissionMode };
  const body = lines.slice(0, hint);
  const { options, first } = numbered(body) || plain(body) || {};
  if (!options) return { mode: 'other', permissionMode };

  let top = first - 1;
  while (top >= 0 && !RULE.test(body[top])) top--;
  let about = body.slice(top + 1, first).map((l) => l.trim()).filter((l) => l && !/^[╌─]+$/.test(l));
  if (about.length > 1 && /\bSubmit$/.test(about[0])) about = about.slice(1); // the row of question tabs
  // Plans put a second rule right above the question; the text above it is already in the chat.
  const menu = { about, options: options.map(({ label, note, checked, entry }) => ({ label, note, checked, entry })), multi: options.some((o) => o.checked !== null) };
  const sig = createHash('sha1').update(JSON.stringify([about, options.map((o) => o.label)])).digest('hex').slice(0, 16);
  return { mode: 'menu', permissionMode, ...menu, sig, keys: options.map((o) => o.key), selected: options.findIndex((o) => o.selected) };
}

function numbered(lines) {
  const re = /^(\s*)(❯)?\s*(\d)\.\s+(?:\[(.)\]\s*|([☐☑☒✔])\s*)?(.*)$/;
  let first = -1;
  for (let i = lines.length - 1; i >= 0; i--) if (re.exec(lines[i])?.[3] === '1') { first = i; break; }
  if (first < 0) return null;
  const options = [];
  for (const line of lines.slice(first)) {
    const m = re.exec(line);
    if (m && Number(m[3]) === options.length + 1) {
      const box = m[4] ?? m[5];
      const label = m[6].trim();
      options.push({ key: m[3], label, note: '', selected: !!m[2], checked: box === undefined ? null : !/^[ ☐]$/.test(box), entry: ENTRY.test(label) });
    } else if (line.trim() && options.length && !RULE.test(line) && !/^\s*❯?\s*(Next|Submit)$/.test(line)) {
      const o = options.at(-1);
      o.note = `${o.note} ${line.trim()}`.trim();
    }
  }
  return { options, first };
}

// Menus without numbers, such as "Trust this folder?": neighbouring lines aligned with the marked one.
function plain(lines) {
  const at = lines.findLastIndex((l) => /^\s*❯\s+\S/.test(l));
  if (at < 0) return null;
  const column = lines[at].search(/❯/) + 2;
  const aligned = (l) => l !== undefined && l.search(/\S/) === column;
  let first = at;
  while (aligned(lines[first - 1])) first--;
  let last = at;
  while (aligned(lines[last + 1])) last++;
  if (first === last) return null;
  return {
    first,
    options: lines.slice(first, last + 1).map((l, i) => ({ key: null, label: l.replace('❯', ' ').trim(), note: '', selected: first + i === at, checked: null, entry: false })),
  };
}

/** The /model menu: its options and which one is highlighted. Null when it is not showing. */
export function readModels(text) {
  if (!/Select model/.test(text) || !/s to use this session only/.test(text)) return null;
  const rows = text.split('\n').map((l) => /^\s*(❯)?\s*\d\.\s+(.+?)(?:\s{2,}|\s*✔|$)/.exec(l)).filter(Boolean);
  return { names: rows.map((m) => m[2].trim()), at: rows.findIndex((m) => m[1]) };
}
/** The /effort slider: its levels and the one the marker points at. */
export function readEffort(text) {
  if (!/^\s*Effort\s*$/m.test(text) || !/s to use this session only/.test(text)) return null;
  const lines = text.split('\n');
  const marks = lines.findLastIndex((l) => l.includes('▲'));
  if (marks < 0) return null;
  const x = lines[marks].indexOf('▲');
  const levels = [...(lines[marks + 1] || '').matchAll(/\S+/g)].map((m) => ({ name: m[0], middle: m.index + (m[0].length - 1) / 2 }));
  if (!levels.length) return null;
  const nearest = levels.reduce((a, b) => (Math.abs(b.middle - x) < Math.abs(a.middle - x) ? b : a));
  return { names: levels.map((l) => l.name), at: levels.indexOf(nearest) };
}
