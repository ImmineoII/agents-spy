// One file of a project, to read: its text with line numbers and colours, or its picture.
import hljs from '/vendor/highlight.mjs';
import { codeBlock, copyButton } from '/markdown.js';

const MOST = 300000; // characters that are still coloured
const LONGEST = 5000; // a longer line is not code that someone wrote
// What highlight.js does not know by its extension. The ones marked are loaded when they are needed.
const LANGUAGES = { vue: 'xml', svelte: 'xml', astro: 'xml', env: 'ini', conf: 'ini', cfg: 'ini', gitignore: 'bash', bashrc: 'bash', zshrc: 'bash', lock: 'plaintext', txt: 'plaintext' };
const MORE = { dockerfile: 'dockerfile', containerfile: 'dockerfile', ps1: 'powershell', dart: 'dart', ex: 'elixir', exs: 'elixir', erl: 'erlang', hs: 'haskell', scala: 'scala', clj: 'clojure', jl: 'julia', ml: 'ocaml', nix: 'nix', vim: 'vim', tex: 'latex',
  cmake: 'cmake', groovy: 'groovy', gradle: 'gradle', proto: 'protobuf', tcl: 'tcl', bat: 'dos', cmd: 'dos', twig: 'twig', hbs: 'handlebars', erb: 'erb', pas: 'delphi', properties: 'properties', styl: 'stylus', coffee: 'coffeescript', fs: 'fsharp', zig: 'cpp', sol: 'javascript' };

async function languageOf(name) {
  const n = name.toLowerCase();
  const end = n.slice(n.lastIndexOf('.') + 1); // the whole name if there is no dot
  for (const key of [end, n.split('.')[0]]) { // .env.local and Dockerfile.dev go by how they start
    const known = Object.hasOwn(LANGUAGES, key) ? LANGUAGES[key] : hljs.getLanguage(key) && key;
    if (known) return known;
    if (!Object.hasOwn(MORE, key)) continue;
    const more = MORE[key];
    if (!hljs.getLanguage(more)) { try { hljs.registerLanguage(more, (await import(`/vendor/languages/${more}.mjs`)).default); } catch { return null; } }
    return more;
  }
  return n.startsWith('.env') ? 'ini' : null;
}
/** highlight.js answers in HTML. Only its spans, their classes and the text are taken over, into new nodes. */
function rebuilt(html) {
  const copy = (from, to) => {
    for (const n of from.childNodes) {
      if (n.nodeType === Node.TEXT_NODE) to.append(n.data);
      else if (n.nodeName === 'SPAN') {
        const span = document.createElement('span');
        span.className = [...n.classList].filter((c) => /^(hljs-[\w-]+|\w+_)$/.test(c)).join(' ');
        copy(n, span);
        to.append(span);
      }
    }
    return to;
  };
  return copy(new DOMParser().parseFromString(`<pre>\n${html}</pre>`, 'text/html').body.firstChild, document.createDocumentFragment());
}
async function code(text, name) {
  if (text.length > MOST || text.split('\n').some((l) => l.length > LONGEST)) return text;
  const language = await languageOf(name);
  if (!language) return text;
  try { return rebuilt(hljs.highlight(text, { language, ignoreIllegals: true }).value); } catch { return text; }
}

/** deps: { h, api, back: icon of the way back, onClose }. show(project, path, canCompare) reads a file, show(null) empties the view. */
export function createViewer({ h, api, back, onClose }) {
  const bar = h('div', { class: 'filebar' });
  const body = h('div', { class: 'filebody', tabindex: 0, role: 'region' });
  const el = h('div', { class: 'fileview', hidden: true }, bar, body);
  let now = null; // { project, path }
  let changes = false;
  let turn = 0;
  const said = (text, bad) => h('p', { class: `filesaid${bad ? ' error' : ''}` }, text);

  function drawBar(compare, text) {
    const name = now.path.split('/').pop();
    const focused = bar.contains(document.activeElement) && document.activeElement.className;
    bar.replaceChildren(...[h('button', { class: 'fileback', title: 'Back to the files', 'aria-label': 'Back to the files', onclick: onClose }, back()),
      h('strong', { class: 'clip', title: now.path }, name), h('span', { class: 'clip grow where' }, now.path.slice(0, -name.length - 1)),
      compare && h('button', { class: 'filechanges', 'aria-pressed': String(changes), title: 'What changed since the last commit', onclick: () => { changes = !changes; read(now, compare); } }, 'Changes'),
      text && !changes && copyButton(text, 'Copy the whole file', 'filecopy'),
      h('button', { class: 'fileclose', title: 'Close the file', 'aria-label': 'Close the file', onclick: onClose }, '×')].filter(Boolean));
    if (focused) bar.getElementsByClassName(focused)[0]?.focus();
  }
  async function read(at, compare) {
    const mine = ++turn;
    const same = body.dataset.shown === `${at.project.id}/${at.path}/${changes}`;
    const { scrollTop, scrollLeft } = body;
    let shown;
    let text = '';
    try {
      const got = await api('GET', `/projects/${at.project.id}/files/${changes ? 'changes' : 'content'}?path=${encodeURIComponent(at.path)}`);
      if (changes) shown = [codeBlock(got.text, 'diff')];
      else if (got.image) shown = [h('div', { class: 'filepicture' }, h('img', { src: got.image, alt: at.path.split('/').pop() }))];
      else if (got.note) shown = [said(got.note)];
      else if (!got.text) shown = [said('This file is empty')];
      else {
        text = got.text;
        const count = text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
        const lines = Array.from({ length: count }, (_, i) => i + 1).join('\n');
        shown = [h('pre', { class: 'filelines', 'aria-hidden': 'true' }, lines), h('pre', { class: 'filetext' }, h('code', {}, await code(text, at.path.split('/').pop())))];
      }
    } catch (e) { shown = [said(e.message, true)]; }
    if (mine !== turn) return;
    drawBar(compare, text);
    body.setAttribute('aria-label', at.path);
    body.replaceChildren(...shown);
    body.dataset.shown = `${at.project.id}/${at.path}/${changes}`;
    body.scrollTo(same ? scrollLeft : 0, same ? scrollTop : 0);
  }
  return {
    el,
    show(project, path, compare = false) {
      el.hidden = !project;
      if (!project) { turn++; now = null; body.replaceChildren(); delete body.dataset.shown; return; }
      const other = now?.path !== path || now?.project.id !== project.id;
      now = { project, path };
      if (other || !compare) changes = false;
      if (other) { drawBar(compare, ''); body.replaceChildren(said('Loading')); }
      read(now, compare);
    },
  };
}
