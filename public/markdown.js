// Markdown to DOM. Builds nodes directly, so nothing Claude writes can become live HTML.
import { lexer } from '/vendor/marked.mjs';

function make(tag, cls, ...kids) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  el.append(...kids);
  return el;
}
const unescape = (s) => s.replace(/&(amp|lt|gt|quot|#39);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[e]);

function inline(tokens = []) {
  return tokens.map((t) => {
    switch (t.type) {
      case 'strong': return make('strong', '', ...inline(t.tokens));
      case 'em': return make('em', '', ...inline(t.tokens));
      case 'del': return make('del', '', ...inline(t.tokens));
      case 'codespan': return make('code', '', unescape(t.text));
      case 'br': return make('br');
      case 'link': {
        if (!/^https?:\/\//i.test(t.href)) return make('span', '', ...inline(t.tokens));
        const a = make('a', '', ...inline(t.tokens));
        a.href = t.href; a.target = '_blank'; a.rel = 'noopener noreferrer';
        return a;
      }
      case 'image': return `[image: ${t.text || t.href}]`;
      case 'text': case 'escape': return t.tokens ? make('span', '', ...inline(t.tokens)) : unescape(t.text);
      default: return t.raw;
    }
  });
}
const COPY = 'M8 2h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z M8 4v12h11V4Z M3 7h1.800v13.200H16V22H5a2 2 0 0 1-2-2Z';
const DONE = 'M9.500 18.500L3.500 12.500 5.300 10.700 9.500 14.900 18.900 5.500 20.700 7.300Z';
/** An icon button that copies `text` and shows a tick for a moment. */
export function copyButton(text, what, cls) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const path = document.createElementNS(ns, 'path');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  path.setAttribute('fill-rule', 'evenodd');
  svg.append(path);
  const button = make('button', cls, svg);
  button.type = 'button';
  const show = (d, label) => { path.setAttribute('d', d); button.title = label; button.setAttribute('aria-label', label); };
  show(COPY, what);
  let timer;
  button.addEventListener('click', async () => {
    let copied = true;
    try { await navigator.clipboard.writeText(text); } catch { copied = false; }
    show(copied ? DONE : COPY, copied ? 'Copied' : 'Could not copy');
    clearTimeout(timer);
    timer = setTimeout(() => show(COPY, what), 1500);
  });
  return button;
}
// Light colouring: comments, strings, numbers and common keywords. Unknown languages stay plain.
const WORDS = new Set(('if then else elif fi for while do done in case esac function return const let var class extends new import export from default async await try catch finally throw typeof instanceof of switch break continue '
  + 'def lambda pass raise with as not and or is None True False null true false undefined this self public private static void int string type interface enum struct fn impl match use pub mut select insert update delete where join on order by group limit create table echo cd export local').split(' '));
const HASH = /^(bash|sh|shell|zsh|console|py|python|yaml|yml|toml|ini|rb|ruby|dockerfile|make|makefile|conf|env)$/i;
const SLASH = /^(js|jsx|ts|tsx|mjs|cjs|javascript|typescript|java|c|h|cpp|cs|go|rs|rust|swift|kotlin|php|css|scss|json|jsonc)$/i;
function colour(text, lang) {
  if (/^(diff|patch)$/i.test(lang)) {
    return text.split('\n').map((l) => make('span', /^\+/.test(l) ? 'line add' : /^-/.test(l) ? 'line del' : 'line', l || ' '));
  }
  const hash = HASH.test(lang);
  if ((!hash && !SLASH.test(lang) && !/^sql$/i.test(lang)) || text.length > 20000) return [text];
  const comment = hash ? '(?<=^|\\s)#[^\\n]*' : /^sql$/i.test(lang) ? '--[^\\n]*' : '(?<=^|\\s)\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/';
  const re = new RegExp(`(${comment})|("(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'|\`(?:\\\\.|[^\`\\\\])*\`)|\\b(\\d+(?:\\.\\d+)?)\\b|([A-Za-z_]\\w*)`, 'gm');
  const out = [];
  let at = 0;
  for (const m of text.matchAll(re)) {
    const cls = m[1] ? 'c-note' : m[2] ? 'c-text' : m[3] ? 'c-num' : WORDS.has(lang.toLowerCase() === 'sql' ? m[4].toLowerCase() : m[4]) ? 'c-word' : null;
    if (!cls) continue;
    out.push(text.slice(at, m.index), make('span', cls, m[0]));
    at = m.index + m[0].length;
  }
  return [...out, text.slice(at)];
}
export function codeBlock(text, lang = '') {
  const l = (lang || '').split(/\s/)[0];
  return make('div', 'code', make('div', 'codehead', make('span', '', l), copyButton(text, 'Copy', 'copy')), make('pre', '', make('code', '', ...colour(text, l))));
}
/** Changes to one file, with their line numbers: hunks of { old, now, lines }. The numbers are not part of the text, so they are not copied. */
export function diffBlock({ hunks, hidden }) {
  const rows = [];
  hunks.forEach(({ old, now, lines }, i) => {
    if (i) rows.push(make('span', 'line gap', '⋯'));
    for (const l of lines) {
      const row = make('span', `line${l[0] === '+' ? ' add' : l[0] === '-' ? ' del' : ''}`, l || ' ');
      row.dataset.n = l[0] === '\\' ? '' : l[0] === '-' ? old++ : l[0] === '+' ? now++ : (old++, now++);
      rows.push(row);
    }
  });
  if (hidden) rows.push(make('span', 'line gap', `${hidden} more ${hidden === 1 ? 'line' : 'lines'}`));
  return make('div', 'code numbered', make('pre', '', make('code', '', ...rows)));
}
function block(t) {
  switch (t.type) {
    case 'space': case 'def': return null;
    case 'heading': return make(`h${Math.min(6, t.depth + 2)}`, '', ...inline(t.tokens));
    case 'paragraph': return make('p', '', ...inline(t.tokens));
    case 'text': return make('span', '', ...(t.tokens ? inline(t.tokens) : [unescape(t.text)]));
    case 'code': return codeBlock(t.text, t.lang);
    case 'hr': return make('hr');
    case 'blockquote': return make('blockquote', '', ...blocks(t.tokens));
    case 'list': {
      const list = make(t.ordered ? 'ol' : 'ul', '', ...t.items.map((i) => make('li', '', ...(i.task ? [i.checked ? '☑ ' : '☐ '] : []), ...blocks(i.tokens))));
      if (t.ordered && t.start > 1) list.start = t.start;
      return list;
    }
    case 'table': {
      const row = (cells, tag) => make('tr', '', ...cells.map((c) => make(tag, '', ...inline(c.tokens))));
      return make('div', 'tablewrap', make('table', '', make('thead', '', row(t.header, 'th')), make('tbody', '', ...t.rows.map((r) => row(r, 'td')))));
    }
    default: return make('p', '', t.raw);
  }
}
const blocks = (tokens) => tokens.map(block).filter(Boolean);
export const markdown = (text) => blocks(lexer(text));
