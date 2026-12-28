// Search inside the open chat: highlights every match and steps through them, newest first.
const MAX = 2000;
const BLOCKS = 'p,li,td,th,h1,h2,h3,h4,h5,h6,pre,blockquote,summary,div,small';

/** deps: { h, list, scroller, onChange } — `list` holds one element per message, each with data-mid. */
export function createFind({ h, list, scroller, onChange }) {
  const input = h('input', { type: 'search', placeholder: 'Search this chat', 'aria-label': 'Search this chat', autocomplete: 'off', spellcheck: 'false' });
  const count = h('span', { class: 'count', role: 'status' });
  const button = (label, cls, fn) => h('button', { type: 'button', title: label, 'aria-label': label, onmousedown: (e) => e.preventDefault(), onclick: fn }, h('span', { class: `chevron ${cls}`, 'aria-hidden': 'true' }));
  const older = button('Older match (Enter)', 'up', () => step(-1));
  const newer = button('Newer match (Shift+Enter)', '', () => step(1));
  const clear = h('button', { type: 'button', title: 'Clear search (Esc)', 'aria-label': 'Clear search', onclick: () => { reset(); input.focus(); } }, '✕');
  const lens = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  lens.setAttribute('viewBox', '0 0 24 24');
  lens.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13ZM15.500 15.500 20 20');
  lens.append(path);
  const el = h('div', { class: 'find', role: 'search' }, lens, input, count, older, newer, clear);

  let query = '';
  let found = []; // { range, key }
  let now = -1;
  let waiting = false;

  function search() {
    found = [];
    if (!query) return;
    const re = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'), 'gi');
    for (const message of list.children) {
      // Join the text of a message so a match can cross bold or code, but not two paragraphs.
      const nodes = [];
      let text = '';
      let block = null;
      const walk = document.createTreeWalker(message, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (n.parentElement.closest('button, .codehead, .from, .came')) continue;
        const b = n.parentElement.closest(BLOCKS);
        if (block && b !== block) text += '\u0000';
        block = b;
        nodes.push({ n, start: text.length });
        text += n.data;
      }
      let i = 0;
      let nth = 0;
      for (const m of text.matchAll(re)) {
        const end = m.index + m[0].length;
        while (nodes[i + 1]?.start <= m.index) i++;
        let j = i;
        while (nodes[j + 1]?.start < end) j++;
        const range = new Range();
        range.setStart(nodes[i].n, m.index - nodes[i].start);
        range.setEnd(nodes[j].n, end - nodes[j].start);
        found.push({ range, key: `${message.dataset.mid} ${nth++}` });
      }
    }
    if (found.length > MAX) found = found.slice(-MAX);
  }
  function paint() {
    if (globalThis.CSS?.highlights) {
      CSS.highlights.set('find', new Highlight(...found.map((f) => f.range)));
      const current = new Highlight(...(found[now] ? [found[now].range] : []));
      current.priority = 1;
      CSS.highlights.set('find-now', current);
    }
    count.textContent = !query ? '' : found.length ? `${now + 1} of ${found.length}${found.length === MAX ? '+' : ''}${waiting ? ', searching older' : ''}` : waiting ? 'Searching' : 'No matches';
    older.hidden = newer.hidden = clear.hidden = !query;
    older.disabled = newer.disabled = found.length < 2;
  }
  function reveal() {
    const range = found[now]?.range;
    if (!range) return;
    const titled = range.startContainer.parentElement.closest('summary')?.parentElement; // a match in a title shows without unfolding it
    for (let d = range.startContainer.parentElement.closest('details'); d; d = d.parentElement.closest('details')) {
      if (!d.open && d !== titled) d.open = true;
    }
    // Code blocks scroll on their own, so bring the match into view in each of them, innermost first.
    for (let box = range.startContainer.parentElement; box; box = box === scroller ? null : box.parentElement) {
      const r = range.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      const margin = box === scroller ? 30 : 0;
      if (box === scroller || /auto|scroll/.test(getComputedStyle(box).overflowY)) {
        if (r.top < b.top + margin || r.bottom > b.bottom - margin) box.scrollTop += r.top - b.top - box.clientHeight / 2;
      }
      if (box !== scroller && /auto|scroll/.test(getComputedStyle(box).overflowX)) {
        if (r.left < b.left || r.right > b.right) box.scrollLeft += r.left - b.left - box.clientWidth / 2;
      }
    }
  }
  function step(by) {
    if (!found.length) return;
    now = (now + by + found.length) % found.length;
    paint();
    reveal();
  }
  let timer;
  function run() {
    clearTimeout(timer);
    const next = input.value.trim();
    if (next === query) return;
    query = next;
    search();
    now = found.length - 1;
    onChange();
    paint();
    reveal();
  }
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 150); });
  input.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if (e.key === 'Enter') { e.preventDefault(); if (input.value.trim() !== query) run(); else step(e.shiftKey ? 1 : -1); }
    if (e.key === 'Escape') { e.preventDefault(); reset(); }
  });
  function reset() {
    clearTimeout(timer);
    input.value = query = '';
    found = [];
    now = -1;
    waiting = false;
    paint();
  }
  paint();
  return {
    el, reset,
    get query() { return query; },
    loading(on) { if (on !== waiting) { waiting = on; paint(); } },
    /** Is the current match on screen? */
    inView() {
      const r = found[now]?.range.getBoundingClientRect();
      const b = scroller.getBoundingClientRect();
      return !!r?.height && r.bottom > b.top && r.top < b.bottom;
    },
    /** The messages were redrawn: search again and stay on the same match. */
    update(wasInView) {
      const key = found[now]?.key;
      search();
      now = found.findIndex((f) => f.key === key);
      const lost = now < 0;
      if (lost) now = found.length - 1;
      paint();
      if (lost || wasInView) reveal(); // otherwise leave the scroll position to the reader
    },
  };
}
