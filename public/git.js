// The git panel: a graph of commits, newest first. A click opens a commit's message and files, a click on a file its changes.
import { codeBlock, copyButton } from '/markdown.js';

const NS = 'http://www.w3.org/2000/svg';
const LANE = 14; // px between branches
const ROW = 30; // px per commit
const MOST = 14; // branches drawn side by side; the ones beyond share the last lane's edge
const COLOURS = 8;
const PAGE = 300;

/** Gives every commit a lane and lists the lines that cross its row: [lane above, lane below, colour]. */
export function layout(commits, head, pending) {
  const lanes = []; // what each lane is heading for: { hash, colour }
  let next = 0;
  const free = () => { const i = lanes.findIndex((l) => !l); return i < 0 ? lanes.length : i; };
  const rows = [];
  if (pending) { lanes[0] = { hash: head, colour: next++ }; rows.push({ lane: 0, colour: 0, lines: [], start: true }); }
  for (const c of commits) {
    const before = lanes.map((l) => l && { ...l });
    let lane = lanes.findIndex((l) => l?.hash === c.hash);
    const start = lane < 0; // nothing newer leads here
    if (start) { lane = free(); lanes[lane] = { hash: c.hash, colour: next++ }; }
    const { colour } = lanes[lane];
    const lines = [];
    before.forEach((l, i) => { if (l?.hash === c.hash) { lines.push([i, 'in', l.colour]); lanes[i] = null; } });
    lanes[lane] = null;
    c.parents.forEach((p, k) => {
      let to = lanes.findIndex((l) => l?.hash === p);
      if (to < 0) { to = k ? free() : lane; lanes[to] = { hash: p, colour: k ? next++ : colour }; }
      else if (!k && to > lane) { lanes[lane] = { hash: p, colour }; to = lane; } // the first parent goes straight on
      lines.push([to, 'out', lanes[to].colour === colour || !k ? colour : lanes[to].colour]);
    });
    before.forEach((l, i) => { if (l && l.hash !== c.hash) lines.push([i, 'by', l.colour]); });
    while (lanes.length && !lanes.at(-1)) lanes.pop();
    rows.push({ lane, colour, lines, start, after: lanes.map((l, i) => l && [i, l.colour]).filter(Boolean) });
  }
  return rows;
}
const xOf = (lane) => 10 + Math.min(lane, MOST) * LANE;
const tint = (c) => `var(--lane-${c % COLOURS})`;
function svg(tag, attrs, ...kids) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  node.append(...kids);
  return node;
}
function drawRow(row, width, { hollow, current }) {
  const mid = ROW / 2;
  const x = xOf(row.lane);
  const paths = row.lines.map(([lane, way, colour]) => {
    const o = xOf(lane);
    const d = way === 'by' ? `M${o} 0V${ROW}`
      : way === 'in' ? (o === x ? `M${x} 0V${mid}` : `M${o} 0C${o} ${mid * 0.8} ${x} ${mid * 0.4} ${x} ${mid}`)
        : (o === x ? `M${x} ${mid}V${ROW}` : `M${x} ${mid}C${x} ${mid * 1.6} ${o} ${mid * 1.2} ${o} ${ROW}`);
    return svg('path', { d, stroke: tint(colour) });
  });
  if (hollow) paths.push(svg('path', { d: `M${x} ${mid}V${ROW}`, stroke: tint(row.colour), 'stroke-dasharray': '3 3' }));
  return svg('svg', { class: 'lanes', style: `width: ${width}px`, 'aria-hidden': 'true' }, ...paths,
    ...(current ? [svg('circle', { cx: x, cy: mid, r: 7.5, class: 'here', stroke: tint(row.colour) })] : []),
    svg('circle', { cx: x, cy: mid, r: 4.2, class: hollow ? 'dot-open' : 'dot-full', style: `--c: ${tint(row.colour)}` }));
}

/** deps: { h, api, ago, plural, onAbout(about) }. show(project) opens a project's graph, show(null) empties the panel. */
export function createGit({ h, api, ago, plural, onAbout }) {
  const list = h('div', { class: 'commits' });
  const el = h('div', { id: 'git', hidden: true, tabindex: -1 }, list);
  let project = null;
  let all = localStorage.getItem('gitall') !== '0';
  let limit = PAGE;
  let seen = ''; // what is on screen, so an unchanged graph is left alone
  let timer;
  const opened = new Map(); // hash -> its open details, kept when the graph is redrawn

  function fileRow(pid, hash, f) {
    let body = null;
    const button = h('button', { class: 'file', 'aria-expanded': 'false', title: f.from ? `${f.from} is now ${f.path}` : f.path, onclick: async () => {
      if (body) { body.remove(); body = null; button.setAttribute('aria-expanded', 'false'); return; }
      const mine = body = h('div', { class: 'dim small' }, 'Loading');
      button.after(mine);
      button.setAttribute('aria-expanded', 'true');
      let shown;
      try { shown = codeBlock((await api('GET', `/projects/${pid}/git/changes?${new URLSearchParams({ hash, file: f.path, ...(f.from && { from: f.from }) })}`)).text, 'diff'); } catch (e) { shown = h('p', { class: 'error' }, e.message); }
      if (body === mine) { mine.replaceWith(shown); body = shown; }
    } },
    h('span', { class: 'clip grow path' }, f.path.includes('/') && h('span', { class: 'dim' }, f.path.slice(0, f.path.lastIndexOf('/') + 1)), f.path.slice(f.path.lastIndexOf('/') + 1)),
    f.state && h('span', { class: `filestate ${f.state}` }, f.state),
    f.added > 0 && h('span', { class: 'plus' }, `+${f.added}`), f.removed > 0 && h('span', { class: 'minus' }, `-${f.removed}`), f.added === null && h('span', { class: 'dim' }, 'binary'));
    return h('div', {}, button);
  }
  async function details(c) {
    const box = h('div', { class: 'about' }, h('span', { class: 'dim small' }, 'Loading'));
    const pid = project.id;
    const fill = async () => {
      let got;
      try { got = await api('GET', `/projects/${pid}/git/commit?hash=${c.hash}`); } catch (e) { return box.replaceChildren(h('p', { class: 'error' }, e.message)); }
      const body = got.message?.split('\n').slice(1).join('\n').trim();
      const plus = got.files.reduce((n, f) => n + (f.added || 0), 0);
      const minus = got.files.reduce((n, f) => n + (f.removed || 0), 0);
      const SOME = 60;
      const files = got.files.slice(0, SOME).map((f) => fileRow(pid, c.hash, f));
      if (got.files.length > SOME) files.push(h('button', { class: 'plain', onclick: (e) => e.currentTarget.replaceWith(...got.files.slice(SOME).map((f) => fileRow(pid, c.hash, f))) }, `Show ${got.files.length - SOME} more files`));
      box.replaceChildren(...[
        c.hash !== 'working' && h('strong', { class: 'subject' }, c.subject),
        c.refs?.length > 0 && h('div', { class: 'refs' }, c.refs.map(chip)),
        body && h('pre', { class: 'message' }, body),
        c.hash !== 'working' && h('div', { class: 'row wrap dim small' }, h('span', {}, `${c.author}, ${new Date(c.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}`),
          h('span', { class: 'row hash' }, c.hash.slice(0, 10), copyButton(c.hash, 'Copy the full commit id', 'icon')),
          c.parents.length > 1 && h('span', {}, `merge of ${c.parents.length} branches, compared with the first`)),
        h('div', { class: 'small row' }, plural(got.files.length, 'file'), plus > 0 && h('span', { class: 'plus' }, `+${plus}`), minus > 0 && h('span', { class: 'minus' }, `-${minus}`)),
        h('div', { class: 'files' }, files)].filter(Boolean));
    };
    fill();
    return box;
  }
  const chip = (r) => h('span', { class: `ref is-${r.kind}${r.current ? ' current' : ''}`, title: `${{ branch: 'Branch', remote: 'Remote branch', tag: 'Tag', head: 'Checked out here' }[r.kind]}: ${r.name}` }, h('span', { class: 'clip' }, r.name));

  function draw(g) {
    const pending = g.changes > 0;
    const commits = pending ? [{ hash: 'working', subject: plural(g.changes, 'uncommitted change'), refs: [], parents: [] }, ...g.commits] : g.commits;
    const rows = layout(g.commits, g.head, pending);
    const widest = Math.min(MOST, Math.max(0, ...rows.map((r) => Math.max(r.lane, ...(r.after ?? []).map(([i]) => i), ...r.lines.map(([i]) => i)))));
    const width = xOf(widest) + 12;
    const at = el.scrollTop;
    const by = new Map(); // the same name on every line says nothing, so only the others are shown
    for (const c of g.commits) by.set(c.author, (by.get(c.author) || 0) + 1);
    const usual = [...by].sort((a, b) => b[1] - a[1])[0]?.[0];
    const focused = list.contains(document.activeElement) && document.activeElement.dataset.hash;
    for (const hash of opened.keys()) if (!commits.some((c) => c.hash === hash)) opened.delete(hash);
    const nodes = commits.flatMap((c, i) => {
      const row = rows[i];
      const under = () => svg('svg', { class: 'through', style: `width: ${width}px`, 'aria-hidden': 'true' }, ...(c.hash === 'working' ? [[0, 0]] : row.after).map(([lane, colour]) => svg('line', { x1: xOf(lane), x2: xOf(lane), y1: 0, y2: '100%', stroke: tint(colour) })));
      const wrap = (box) => h('div', { class: 'open' }, under(), box);
      const toggle = async () => {
        if (opened.has(c.hash)) { opened.delete(c.hash); button.nextElementSibling?.remove(); button.setAttribute('aria-expanded', 'false'); return; }
        const box = await details(c);
        opened.set(c.hash, box);
        button.after(wrap(box));
        button.setAttribute('aria-expanded', 'true');
      };
      const shown = c.refs.slice(0, 2);
      const button = h('button', { class: `commit${c.hash === g.head ? ' current' : ''}${c.hash === 'working' ? ' pending' : ''}`, 'data-hash': c.hash, 'aria-expanded': String(opened.has(c.hash)), title: c.author ? `${c.subject}\n${c.author}, ${new Date(c.at).toLocaleString()}` : c.subject, onclick: toggle },
        drawRow(row, width, { hollow: c.hash === 'working', current: c.hash === g.head }),
        shown.length > 0 && h('span', { class: 'refs' }, shown.map(chip), c.refs.length > 2 && h('span', { class: 'ref', title: c.refs.slice(2).map((r) => r.name).join('\n') }, `+${c.refs.length - 2}`)),
        h('span', { class: 'clip grow' }, c.subject || '(no message)'),
        c.at && h('span', { class: 'when dim' }, c.author !== usual && h('span', { class: 'who clip' }, c.author), ago(c.at)));
      return opened.has(c.hash) ? [button, wrap(opened.get(c.hash))] : [button];
    });
    list.replaceChildren(...nodes,
      ...(!g.commits.length ? [h('p', { class: 'dim nothing' }, 'No commits yet.')] : []),
      ...(g.more ? [h('button', { class: 'older', onclick: () => { limit = limit < 1200 ? limit * 2 : limit + 1200; load(); } }, 'Show older commits')] : []));
    el.scrollTop = at;
    if (focused) list.querySelector(`[data-hash="${focused}"]`)?.focus({ preventScroll: true });
  }
  async function load() {
    clearTimeout(timer);
    const pid = project?.id;
    if (!pid) return;
    const asked = `${pid} ${all} ${limit}`;
    const current = () => project?.id === pid && asked === `${pid} ${all} ${limit}`;
    if (!document.hidden) {
      try {
        const g = await api('GET', `/projects/${pid}/git?all=${all ? 1 : 0}&limit=${limit}`);
        if (!current()) return;
        const now = asked + Math.floor(Date.now() / 60000) + JSON.stringify(g); // the minute, for the ages
        if (now !== seen) {
          // Uncommitted files may have changed even if their number has not.
          if (opened.has('working') && !seen.endsWith(JSON.stringify(g))) opened.delete('working');
          seen = now;
          onAbout({ project, branch: g.branch, head: g.head, changes: g.changes });
          draw(g);
        }
      } catch (e) {
        if (!current()) return;
        if (!seen) list.replaceChildren(h('p', { class: 'nothing error' }, e.message));
      }
    }
    if (current()) { clearTimeout(timer); timer = setTimeout(load, 4000); }
  }
  return {
    el,
    all: () => all,
    setAll(on) { all = on; limit = PAGE; seen = ''; localStorage.setItem('gitall', on ? '1' : '0'); el.scrollTop = 0; load(); },
    show(p) {
      if (p?.id === project?.id) { project = p; return; }
      project = p;
      clearTimeout(timer);
      opened.clear();
      seen = '';
      limit = PAGE;
      list.replaceChildren(...(p ? [h('p', { class: 'dim nothing' }, 'Loading commits')] : []));
      el.scrollTop = 0;
      load();
    },
  };
}
