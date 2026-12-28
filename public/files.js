import { createViewer } from '/viewer.js';

// The files panel: the folder tree of a project, in the manner of VS Code's explorer. A folder is read when it is opened.
const SIZES = ['B', 'KB', 'MB', 'GB', 'TB'];
function sizeOf(bytes) {
  let n = bytes;
  let unit = 0;
  while (n >= 1000 && unit < SIZES.length - 1) { n /= 1000; unit++; }
  return `${unit && n < 10 ? n.toFixed(1) : Math.round(n)} ${SIZES[unit]}`;
}
// What git says of a file: its letter and its words. A folder takes the first of these that is somewhere in it.
const STATES = { conflict: ['!', 'Conflict'], changed: ['M', 'Modified'], renamed: ['R', 'Renamed'], added: ['A', 'Added'], deleted: ['D', 'Deleted'], new: ['U', 'Untracked'] };
const ORDER = Object.keys(STATES);
const DRAWN = { // 16x16, lines
  file: 'M8.5 14.500H3.500V1.500H9L12.5 5V8M9 1.500V5H12.500M12 9.500V14.500M9.5 12H14.5', folder: 'M8 13.500H1.500V2.500H6L7.5 4.500H14.500V8M12 9.500V14.500M9.5 12H14.5',
  back: 'M9.5 3L4.5 8L9.5 13', refresh: 'M13.5 8A5.5 5.5 0 1 1 11.7 3.900M12 1.200V4.200H9', collapse: 'M4.5 4.500V1.500H14.500V11.500H11.500M1.5 4.500H11.500V14.500H1.500ZM4 9.500H9',
};
function drawn(name) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  const line = document.createElementNS(NS, 'path');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('aria-hidden', 'true');
  line.setAttribute('d', DRAWN[name]);
  svg.append(line);
  return svg;
}

/** deps: { h, api }. show(project) opens a project's folder, show(null) empties the panel. */
export function createFiles({ h, api }) {
  const action = (icon, title, onclick) => h('button', { title, 'aria-label': title, onclick }, drawn(icon));
  const tree = h('div', { class: 'filetree', role: 'tree', onkeydown: keys });
  const name = h('span', { class: 'clip grow' });
  const viewer = createViewer({ h, api, back: () => drawn('back'), onClose: () => { place().file = null; view(); tree.querySelector('[tabindex="0"]')?.focus(); } });
  const side = h('div', { class: 'fileside' },
    h('div', { class: 'explorer' }, name,
      action('file', 'New file', () => make(false)), action('folder', 'New folder', () => make(true)), action('refresh', 'Refresh', () => { load(); view(); }),
      action('collapse', 'Collapse all folders', () => { place().open.clear(); draw(); })),
    // Pressing the empty space chooses nothing, so that something new goes in the project's own folder.
    h('div', { class: 'toolscroll', tabindex: -1, onclick: (e) => { if (project && !e.target.closest('.leaf')) { place().at = null; draw(); } } }, tree));
  // The edge between the tree and the file can be dragged. Its place is kept in pixels, and the page's look limits it to the room there is.
  const edge = h('div', { class: 'treeedge', role: 'separator', tabindex: 0, 'aria-orientation': 'vertical', 'aria-label': 'Width of the folder tree', title: 'Drag to resize. Double-click for the normal width' });
  const el = h('div', { id: 'files', hidden: true }, side, edge, viewer.el);
  function setWidth(px) { // null for the normal width
    if (px) el.style.setProperty('--tree', `${Math.round(px)}px`); else el.style.removeProperty('--tree');
  }
  function keepWidth(px) {
    setWidth(px);
    if (px) { const real = side.getBoundingClientRect().width; setWidth(real); localStorage.setItem('filetree', Math.round(real)); } else localStorage.removeItem('filetree');
  }
  setWidth(Number(localStorage.getItem('filetree')) || null);
  edge.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    e.preventDefault();
    edge.setPointerCapture(e.pointerId);
    const off = side.getBoundingClientRect().width - e.clientX; // the edge stays under the pointer where it was grabbed
    let moved = false;
    const move = (m) => { moved = true; setWidth(Math.max(1, m.clientX + off)); };
    document.documentElement.classList.add('sizing');
    edge.addEventListener('pointermove', move);
    edge.addEventListener('lostpointercapture', () => {
      edge.removeEventListener('pointermove', move);
      document.documentElement.classList.remove('sizing');
      if (moved) keepWidth(side.getBoundingClientRect().width);
    }, { once: true });
  });
  edge.addEventListener('dblclick', () => keepWidth(null));
  edge.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -16, ArrowRight: 16 }[e.key];
    if (!step) return;
    e.preventDefault();
    keepWidth(side.getBoundingClientRect().width + step);
  });
  const places = new Map(); // project -> { open: paths of its open folders, at: the chosen row, file: the one that is shown }, kept while the page is open
  let project = null;
  let turn = 0; // answers to an earlier question are dropped
  let read = new Map(); // path of a folder -> { entries, more } or { error }
  let states = new Map(); // path -> its state in git
  let ignored = new Set();
  let making = null; // the row for a new file or folder: { path of its folder, folder: which of the two, input, error }
  let drawing = false;
  const place = () => places.get(project.id);
  const join = (path, name) => (path ? `${path}/${name}` : name);

  async function readFolder(p, path) {
    try { return await api('GET', `/projects/${p.id}/files?path=${encodeURIComponent(path)}`); } catch (e) { return { error: e.message }; }
  }
  /** Reads the project's folder and every open one, and asks git. What is shown stays until all of it is there. */
  async function load() {
    const p = project;
    const mine = ++turn;
    const gitting = p.git ? api('GET', `/projects/${p.id}/files/states`).catch(() => null) : null;
    const paths = ['', ...place().open];
    const got = new Map(await Promise.all(paths.map(async (path) => [path, await readFolder(p, path)])));
    if (mine !== turn) return;
    read = got;
    draw();
    const files = (await gitting)?.files ?? []; // git can take longer in a large folder
    if (mine !== turn) return;
    states = new Map();
    ignored = new Set(files.filter((f) => f.state === 'ignored').map((f) => f.path.replace(/\/$/, '')));
    for (const f of files) {
      if (!STATES[f.state]) continue;
      for (let path = f.path; path; path = parentOf(path)) {
        if (!states.has(path) || ORDER.indexOf(f.state) < ORDER.indexOf(states.get(path))) states.set(path, f.state);
      }
    }
    draw();
    if (place().file && states.has(place().file)) view();
  }
  /** Shows the file that was chosen last, read again, or the tree alone. */
  function view() {
    const { file } = place();
    el.classList.toggle('reading', !!file);
    if (file) viewer.show(project, file, ['changed', 'renamed', 'conflict'].includes(states.get(file))); else viewer.show(null);
  }
  async function toggle(path) {
    const { open } = place();
    if (open.delete(path)) return draw();
    open.add(path);
    draw();
    const mine = turn;
    const got = await readFolder(project, path);
    if (mine === turn) { read.set(path, got); draw(); }
  }

  const parentOf = (path) => path.slice(0, Math.max(0, path.lastIndexOf('/')));
  /** Asks for a name in the tree itself: in the chosen folder, or in the one the chosen file is in. */
  function make(folder) {
    const { at, open } = place();
    const chosen = at && read.get(parentOf(at))?.entries?.find((x) => join(parentOf(at), x.name) === at);
    const path = !chosen ? '' : chosen.folder ? at : parentOf(at);
    const what = folder ? 'Name of the new folder' : 'Name of the new file';
    const input = h('input', { 'aria-label': what, spellcheck: 'false', autocomplete: 'off', maxlength: 255,
      onkeydown: (e) => {
        e.stopPropagation();
        if (e.key === 'Enter' && !e.isComposing) finish();
        else if (e.key === 'Escape') { e.preventDefault(); cancel(); tree.querySelector('[tabindex="0"]')?.focus(); }
      },
      oninput: () => { if (making?.error) { making.error = null; draw(); } }, onblur: () => { if (!drawing && document.hasFocus()) cancel(); } });
    making = { path, folder, input, error: null, busy: false };
    if (path && !open.has(path)) toggle(path); else draw();
    input.focus();
    input.scrollIntoView({ block: 'nearest' });
  }
  function cancel() { if (making && !making.busy) { making = null; draw(); } }
  async function finish() {
    const mine = making;
    const p = project;
    const called = mine.input.value.trim();
    if (mine.busy) return;
    if (!called) return cancel();
    mine.busy = true;
    try {
      await api('POST', `/projects/${p.id}/files`, { path: mine.path, name: called, folder: mine.folder });
      if (making === mine) making = null;
      if (project !== p) return;
      place().at = join(mine.path, called);
      if (!mine.folder) { place().file = place().at; view(); }
      await load();
      const now = tree.querySelector('[aria-selected=true]');
      now?.focus({ preventScroll: true });
      now?.scrollIntoView({ block: 'nearest' });
    } catch (e) {
      mine.busy = false;
      if (making === mine) { mine.error = e.message; draw(); }
    }
  }
  function newRow(depth) {
    const { folder, input, error } = making;
    return [h('div', { class: 'leaf naming', style: `--depth: ${depth}` }, h('span', { class: folder ? 'twist' : 'twist none', 'aria-hidden': 'true' }), h('img', { src: `/icons/${folder ? 'folder' : 'file'}.svg`, alt: '', width: 16, height: 16 }), input),
      error && h('div', { class: 'leaf said error', role: 'alert', style: `--depth: ${depth}` }, h('span', { class: 'twist none' }), error)].filter(Boolean);
  }

  function row(x, path, depth, dull) {
    const state = !dull && states.get(path);
    const [letter, words] = STATES[state] ?? [];
    const open = x.folder && place().open.has(path);
    const about = [path, x.link && 'Link', x.size != null && sizeOf(x.size), words && (x.folder ? 'Has changes' : words), dull && 'Ignored by git'].filter(Boolean).join(' • ');
    return h('button', { class: `leaf${dull ? ' ignored' : state ? ` git-${state}` : ''}`, role: 'treeitem', style: `--depth: ${depth}`, title: about, tabindex: -1, 'data-path': path,
      'aria-level': depth + 1, 'aria-selected': String(place().at === path), 'aria-expanded': x.folder && String(open),
      onclick: () => { place().at = path; if (x.folder) toggle(path); else { place().file = path; draw(); view(); if (!tree.offsetParent) viewer.el.querySelector('.fileback').focus(); } } },
    h('span', { class: x.folder ? 'twist' : 'twist none', 'aria-hidden': 'true' }), h('img', { src: `/icons/${open ? x.open : x.icon}.svg`, alt: '', width: 16, height: 16 }),
    h('span', { class: 'clip grow' }, x.name), x.link && h('span', { class: 'leafmark', 'aria-hidden': 'true' }, '⤷'),
    letter && h('span', { class: 'leafmark', 'aria-label': words }, x.folder ? '●' : letter));
  }
  const message = (text, depth, bad) => h('div', { class: `leaf said${bad ? ' error' : ''}`, style: `--depth: ${depth}` }, h('span', { class: 'twist none' }), text);
  function rows(path, depth, dull) {
    const got = read.get(path);
    const fresh = making?.path === path ? newRow(depth) : [];
    if (!got) return [...fresh, message('Loading', depth)];
    if (got.error) return [...fresh, message(got.error, depth, true)];
    if (!got.entries.length) return fresh.length ? fresh : depth ? [] : [message('This folder is empty', depth)];
    const list = got.entries.flatMap((x) => {
      const full = join(path, x.name);
      const off = dull || ignored.has(full);
      return [row(x, full, depth, off), ...(x.folder && place().open.has(full) ? rows(full, depth + 1, off) : [])];
    });
    // Its place is where it will land: a folder first, a file after the folders.
    if (fresh.length) list.splice(making.folder ? 0 : list.findLastIndex((n) => n.hasAttribute('aria-expanded') || Number(n.getAttribute('aria-level')) > depth + 1) + 1, 0, ...fresh);
    if (got.more > 0) list.push(message(`${got.more} more not shown`, depth));
    return list;
  }
  function draw() {
    if (!project) return;
    const box = tree.parentElement;
    const { scrollTop } = box;
    const focused = tree.contains(document.activeElement);
    const typing = making && document.activeElement === making.input;
    drawing = true; // a field that is taken out and put back is not left
    tree.replaceChildren(...rows('', 0, false));
    if (typing && making.input.isConnected) making.input.focus({ preventScroll: true });
    drawing = false;
    box.scrollTop = scrollTop;
    const items = [...tree.querySelectorAll('[role=treeitem]')];
    const at = items.find((n) => n.dataset.path === place().at) ?? items[0];
    if (at) { at.tabIndex = 0; if (focused && !typing) at.focus({ preventScroll: true }); }
  }
  /** Up, down, home and end choose a row; right opens a folder or goes into it, left closes it or goes to the folder it is in. */
  function keys(e) {
    const now = e.target.closest('[role=treeitem]');
    if (!now || e.ctrlKey || e.metaKey || e.altKey) return;
    const items = [...tree.querySelectorAll('[role=treeitem]')];
    const i = items.indexOf(now);
    const { path } = now.dataset;
    const open = now.getAttribute('aria-expanded');
    let to;
    if (e.key === 'ArrowDown') to = items[i + 1];
    else if (e.key === 'ArrowUp') to = items[i - 1];
    else if (e.key === 'Home') to = items[0];
    else if (e.key === 'End') to = items.at(-1);
    else if (e.key === 'ArrowRight') { if (open === 'false') toggle(path); else if (open && items[i + 1]?.dataset.path.startsWith(`${path}/`)) to = items[i + 1]; }
    else if (e.key === 'ArrowLeft') { if (open === 'true') toggle(path); else to = items.find((n) => n.dataset.path === parentOf(path)); }
    else return;
    e.preventDefault();
    if (!to) return;
    place().at = to.dataset.path;
    draw();
    tree.querySelector('[tabindex="0"]').scrollIntoView({ block: 'nearest' });
  }
  return {
    el,
    show(p) {
      if (p?.id === project?.id) return;
      project = p;
      turn++;
      making = null;
      read = new Map();
      states = new Map();
      ignored = new Set();
      if (!p) { viewer.show(null); return tree.replaceChildren(); }
      if (!places.has(p.id)) places.set(p.id, { open: new Set(), at: null, file: null });
      name.textContent = p.name;
      tree.setAttribute('aria-label', `Files of ${p.name}`);
      tree.parentElement.scrollTop = 0;
      draw();
      load();
      view();
    },
  };
}
