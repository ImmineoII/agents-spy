// The Status panel: the milestones of a project's roadmap, drawn as a road, and all its features, from the records of YADS.
import { markdown } from '/markdown.js';

const KINDS = { milestones: 'Milestones', features: 'Features' };
const GROUPS = [['ongoing', 'In progress'], ['blocked', 'Blocked'], ['waiting', 'To do'], ['draft', 'Drafts'], ['done', 'Done']];
const LABEL = { ...Object.fromEntries(GROUPS), dropped: 'Dropped' };
const EVERY = 5000; // ms between two looks at the records while the panel is open
const SVG = 'http://www.w3.org/2000/svg';
function draws(tag, props, ...kids) {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(props)) el.setAttribute(k, v);
  el.append(...kids);
  return el;
}
const counted = (m) => m.items.filter((i) => i.state !== 'dropped');
const capital = (s) => s && s[0].toUpperCase() + s.slice(1);

/** deps: { h, api, plural }. show(project) opens a project's status, show(null) empties the panel. */
export function createStatus({ h, api, plural }) {
  const tabs = h('div', { class: 'kinds', role: 'group', 'aria-label': 'What to show' });
  const search = h('input', { type: 'search', placeholder: 'Search', 'aria-label': 'Search by id, title or part of the project', spellcheck: 'false', oninput: () => draw() });
  const list = h('div', { class: 'tools' });
  const scroll = h('div', { class: 'toolscroll', tabindex: -1 }, list);
  const el = h('div', { id: 'status', hidden: true }, h('div', { class: 'toolhead' }, tabs, search), scroll);
  let project = null;
  let got = null;
  let last = ''; // the answer on the page, as text
  let kind = null; // null until chosen: milestones when there are any
  let timer;
  let picked = null; // the milestone that was clicked; until then the one being worked on
  const open = new Map(); // what was opened or closed by hand -> whether it is open
  const specs = new Map(); // feature -> { sections }, { error } or {} while it loads

  const isOpen = (key, byDefault) => open.get(key) ?? byDefault;
  const toggle = (key, byDefault) => { open.set(key, !isOpen(key, byDefault)); draw(); };
  const words = () => search.value.toLowerCase().split(/\s+/).filter(Boolean);
  const fits = (...texts) => { const all = texts.join(' ').toLowerCase(); return words().every((w) => all.includes(w)); };
  const featureFits = (f) => fits(f.id, f.title, f.project, LABEL[f.state], f.word, ...f.items);
  const mark = (state) => h('i', { class: `buildmark build-${state}`, 'aria-hidden': 'true' });

  function fold(key, byDefault, title, ...more) {
    const searching = !!words().length; // while searching all are open, so that nothing found stays hidden
    return h('h2', {}, h('button', { class: 'fold', 'data-key': key, disabled: searching, 'aria-expanded': String(searching || isOpen(key, byDefault)), onclick: () => toggle(key, byDefault) },
      h('span', { class: 'arrow', 'aria-hidden': 'true' }), title, ...more));
  }
  const unfolded = (key, byDefault) => !!words().length || isOpen(key, byDefault);

  // ---------- a feature ----------
  async function load(id) {
    const p = project;
    specs.set(id, {});
    let spec;
    try { spec = await api('GET', `/projects/${p.id}/status/${id}`); } catch (e) { spec = { error: e.message }; }
    if (project !== p) return;
    specs.set(id, spec);
    draw();
  }
  function about(f, at) {
    const spec = specs.get(f.id) ?? {};
    const fact = (name, value) => value && [h('dt', {}, name), h('dd', {}, value)];
    const facts = [fact('Part', f.project), fact('Roadmap', f.items.join(', ')),
      fact('Needs', f.depends.map((id) => { const d = got.features.find((x) => x.id === id); return d ? `${id} (${LABEL[d.state].toLowerCase()})` : id; }).join(', '))].filter(Boolean);
    return h('div', { class: 'featureabout' }, facts.length > 0 && h('dl', {}, facts.flat()),
      spec.error ? h('p', { class: 'error' }, spec.error) : !spec.sections ? h('p', { class: 'dim' }, 'Loading') : !spec.sections.length ? h('p', { class: 'dim' }, 'Nothing is written about it yet.')
        : spec.sections.map((s, i) => {
          const key = `${at} ${s.title}`;
          const shown = isOpen(key, i === 0); // the goal
          return h('section', {}, h('h3', {}, h('button', { class: 'fold', 'data-key': key, 'aria-expanded': String(shown), onclick: () => toggle(key, i === 0) }, h('span', { class: 'arrow', 'aria-hidden': 'true' }), s.title)),
            shown && h('div', { class: 'msg spec' }, markdown(s.text)));
        }));
  }
  /** `where` tells the same feature apart in two places. */
  function featureRow(f, where) {
    const key = `${where} ${f.id}`;
    const shown = isOpen(key, false);
    if (shown && !specs.has(f.id)) load(f.id);
    const waitsFor = ['waiting', 'draft', 'blocked'].includes(f.state) ? f.depends.filter((id) => got.features.some((d) => d.id === id && d.state !== 'done')) : [];
    return h('li', { class: `build-${f.state}` },
      h('button', { class: 'tool statusrow', 'data-key': key, 'aria-expanded': String(shown), onclick: () => toggle(key, false) },
        mark(f.state), h('span', { class: 'buildid' }, f.id), h('span', { class: 'statuswhat' }, f.title || 'Not in the backlog', waitsFor.length > 0 && h('span', { class: 'dim small' }, `Waits for ${waitsFor.join(', ')}`)),
        h('span', { class: 'statusword small' }, capital(f.word) || LABEL[f.state])),
      shown && about(f, key));
  }

  // ---------- milestones ----------
  const ROW = 208; // px from one row of the road to the next
  const MID = 62; // from the top of a row to the middle of its stops
  const SIDE = 30; // on both sides, for the turns
  const RING = 40;
  /** The counter of a milestone: a ring with a part for every item, in the colour of its state, around how many are done. */
  function ring(m) {
    const items = counted(m);
    const round = 2 * Math.PI * RING;
    const gap = items.length > 1 ? 4 : 0;
    let at = 0;
    const parts = ['done', 'ongoing', 'blocked', 'waiting'].flatMap((state) => items.filter((i) => i.state === state)).map((i) => {
      const long = round / items.length;
      const part = draws('circle', { class: `build-${i.state}`, r: RING, 'stroke-dasharray': `${Math.max(1, long - gap)} ${round}`, 'stroke-dashoffset': -at, transform: 'rotate(-90)' });
      at += long;
      return part;
    });
    return draws('svg', { viewBox: '-50 -50 100 100', 'aria-hidden': 'true' }, draws('circle', { class: 'stopback', r: 48 }), draws('circle', { class: 'stopring', r: RING }), ...parts);
  }
  /** How far the road into a stop is done, from 0 to 1. Items and what is left to reach it count alike, so it is only full once it is reached. */
  function share(m) {
    const all = counted(m).length + m.exits.length;
    return m.reached ? 1 : all ? (counted(m).filter((i) => i.state === 'done').length + m.exits.filter((e) => e.met).length) / all : 0;
  }
  function stop(m, next, chosen, x, y, width) {
    const items = counted(m);
    const closed = items.filter((i) => i.state === 'done').length;
    const met = m.exits.filter((e) => e.met).length;
    const later = m.id === 'Later';
    const said = m.reached ? 'Reached' : later ? 'No milestone yet' : m.exits.length ? `${met} of ${plural(m.exits.length, 'check')} met` : `${Math.round(share(m) * 100)}%`;
    const name = later ? 'Later' : `${m.id} ${m.title}`;
    return h('button', { class: `stopat${m.reached ? ' reached' : ''}${m === next ? ' next' : ''}${later ? ' later' : ''}${words().length && !matches(m) ? ' missed' : ''}`, 'data-key': `stop ${m.id}`, 'aria-pressed': String(m === chosen), title: name,
      'aria-label': `${name}. ${later ? plural(items.length, 'item') : `${closed} of ${plural(items.length, 'item')} done`}. ${said}${m === next ? '. You are here' : ''}${m.golive ? '. Go-live' : ''}`,
      style: `left:${x - width / 2}px;top:${y - MID}px;width:${width}px`, onclick: () => { picked = m.id; draw(); } },
    h('span', { class: 'stoptags' }, m.golive && h('span', { class: 'statustag' }, 'Go-live'), m === next && h('span', { class: 'statustag here' }, 'Now')),
    h('span', { class: 'stopcount' }, ring(m), h('b', {}, later ? items.length : `${closed}/${items.length}`), h('span', {}, items.length === 1 ? 'item' : 'items')),
    h('strong', {}, name), h('span', { class: `small ${m.reached ? 'statusword build-done' : 'dim'}` }, said));
  }
  /** The road: from left to right, then back on the next row, with a stop for each milestone and done as far as the work is. */
  function road(plan, next, chosen) {
    const all = plan.milestones;
    const wide = Math.max(280, list.clientWidth);
    const columns = Math.max(1, Math.min(all.length, Math.max(2, Math.floor((wide - 2 * SIDE) / 150))));
    const width = (wide - 2 * SIDE) / columns;
    const place = (i) => { const row = Math.floor(i / columns); const n = i % columns; return { row, x: SIDE + width * ((row % 2 ? columns - 1 - n : n) + 0.5), y: row * ROW + MID }; };
    const back = [];
    const done = [];
    all.forEach((m, i) => {
      const to = place(i);
      const from = i ? place(i - 1) : { ...to, x: 8 };
      const right = from.row % 2 === 0; // the side of the turn
      const edge = right ? wide - 10 : 10;
      const r = 20 * (right ? 1 : -1);
      const d = from.row === to.row ? `M${from.x} ${from.y}H${to.x}` : `M${from.x} ${from.y}H${edge - r}q${r} 0 ${r} 20V${to.y - 20}q0 20 ${-r} 20H${to.x}`;
      back.push(draws('path', { d, class: m.id === 'Later' ? 'road later' : 'road' }));
      // Under the ring nothing shows, so the part that is done is measured from ring to ring.
      const length = from.row === to.row ? Math.abs(to.x - from.x) : Math.abs(edge - from.x) + Math.abs(edge - to.x) + ROW - 40 + 2 * (32.46 - 20);
      const start = i ? 48 : 0;
      const part = share(m);
      if (part > 0) done.push(draws('path', { d, class: 'roaddone', 'stroke-dasharray': `${start + Math.max(0, length - start - 48) * part + (part === 1 ? 48 : 0)} ${length * 2}` }));
    });
    const tall = (place(all.length - 1).row + 1) * ROW;
    const lines = back.filter((x) => !x.classList.contains('later')).map((x) => draws('path', { d: x.getAttribute('d'), class: 'roadline' }));
    return h('div', { class: 'roadmap', role: 'group', 'aria-label': 'Roadmap', style: `height:${tall}px` }, draws('svg', { viewBox: `0 0 ${wide} ${tall}`, width: wide, height: tall, 'aria-hidden': 'true' }, ...back, ...done, ...lines),
      all.map((m, i) => { const { x, y } = place(i); return stop(m, next, chosen, x, y, width); }));
  }
  function itemRow(item, byId) {
    return h('li', { class: `statusitem build-${item.state}` },
      h('div', { class: 'statusrow' }, mark(item.state), h('span', { class: 'buildid' }, item.id),
        h('span', { class: 'statuswhat' }, h('strong', {}, item.what), (item.type === 'activity' || item.note) && h('span', { class: 'dim small' }, [item.type === 'activity' && 'Activity', item.note].filter(Boolean).join(': '))),
        h('span', { class: 'statusword small' }, item.word)),
      item.features.length > 0 && h('ul', {}, item.features.map((id) => featureRow(byId.get(id), item.id))));
  }
  const byIds = () => new Map(got.features.map((f) => [f.id, f]));
  const itemFits = (i, byId) => fits(i.id, i.what, i.note, i.word, ...i.features.map((id) => `${id} ${byId.get(id).title}`));
  const matches = (m) => fits(m.id, m.title, m.outcome) || m.items.some((i) => itemFits(i, byIds()));
  /** What is behind a stop: its items with their features, and what is left to reach it. */
  function milestone(m, byId) {
    const found = fits(m.id, m.title, m.outcome) ? m.items : m.items.filter((i) => itemFits(i, byId));
    return h('section', { class: 'milestone' }, h('h2', {}, m.id === 'Later' ? 'Later' : `${m.id} ${m.title}`),
      m.outcome && h('p', {}, m.outcome),
      m.exits.length > 0 && [h('h3', {}, 'To reach it'),
        h('ul', { class: 'exits' }, m.exits.map((e) => h('li', { class: e.met ? 'build-done' : 'build-waiting' }, h('i', { class: `buildmark build-${e.met ? 'done' : 'waiting'}`, role: 'img', 'aria-label': e.met ? 'Met' : 'Not met yet' }), h('span', {}, e.text)))), h('h3', {}, 'Items')],
      found.length > 0 ? h('ul', {}, found.map((i) => itemRow(i, byId))) : h('p', { class: 'dim' }, 'No items yet.'));
  }
  function milestones() {
    const plan = got.roadmap;
    if (!plan) return [h('p', { class: 'dim none' }, 'No milestones yet. Plan them with /yads:milestone in a Claude session.')];
    const byId = byIds();
    const next = plan.milestones.find((m) => m.id !== 'Later' && !m.reached);
    const searching = words().length > 0;
    const chosen = searching ? null : plan.milestones.find((m) => m.id === picked) ?? next ?? plan.milestones.at(-1);
    const nodes = plan.milestones.filter((m) => (searching ? matches(m) : m === chosen)).map((m) => milestone(m, byId));
    const outside = got.features.filter((f) => f.state !== 'done' && !f.items.some((id) => plan.milestones.some((m) => m.items.some((i) => i.id === id))) && featureFits(f));
    if (outside.length) nodes.push(h('section', { class: 'milestone' }, fold('outside', false, h('span', { class: 'grow' }, 'Outside the milestones'), h('span', { class: 'dim small' }, plural(outside.length, 'feature'))),
      unfolded('outside', false) && h('ul', {}, outside.map((f) => featureRow(f, 'outside')))));
    if (!nodes.length) nodes.push(h('p', { class: 'dim none' }, 'Nothing matches your search.'));
    const real = plan.milestones.filter((m) => m.id !== 'Later');
    const items = real.flatMap(counted);
    nodes.unshift(h('div', { class: 'statusgoal' }, plan.goal && h('p', {}, plan.goal),
      h('p', { class: 'dim small' }, h('b', {}, `${real.filter((m) => m.reached).length}/${real.length}`), ' milestones reached, ', h('b', {}, `${items.filter((i) => i.state === 'done').length}/${items.length}`), ' items done')), road(plan, next, chosen));
    if (plan.unread) nodes.push(h('p', { class: 'dim none' }, `${plural(plan.unread, 'row')} of the roadmap could not be read.`));
    return nodes;
  }

  // ---------- features ----------
  function features() {
    if (!got.features.length) return [h('p', { class: 'dim none' }, 'No features yet. Describe one with /yads:feature in a Claude session.')];
    const found = got.features.filter(featureFits);
    if (!found.length) return [h('p', { class: 'dim none' }, 'Nothing matches your search.')];
    return GROUPS.flatMap(([state, title]) => {
      const some = found.filter((f) => f.state === state);
      if (state === 'done') some.reverse(); // the latest on top
      const byDefault = state !== 'done';
      return some.length ? [fold(`group ${state}`, byDefault, title, h('span', { class: 'dim small' }, some.length)), unfolded(`group ${state}`, byDefault) && h('ul', {}, some.map((f) => featureRow(f, 'group')))] : [];
    }).filter(Boolean);
  }

  function draw() {
    if (!got) return;
    const now = kind ?? (got.roadmap ? 'milestones' : 'features');
    const held = el.contains(document.activeElement) ? document.activeElement.dataset.key : null;
    const count = { milestones: got.roadmap?.milestones.filter((m) => m.id !== 'Later').length ?? 0, features: got.features.length };
    tabs.replaceChildren(...Object.entries(KINDS).map(([k, label]) => h('button', { 'data-key': `tab ${k}`, 'aria-pressed': String(k === now), onclick: () => { kind = k; draw(); scroll.scrollTop = 0; } }, label, h('span', { class: 'dim' }, count[k]))));
    const top = scroll.scrollTop;
    list.replaceChildren(...(now === 'milestones' ? milestones() : features()));
    scroll.scrollTop = top;
    if (held) [...el.querySelectorAll('[data-key]')].find((x) => x.dataset.key === held)?.focus({ preventScroll: true });
  }
  // The road is laid out for the width of the panel, which can be dragged.
  let width = 0;
  new ResizeObserver(() => { if (list.clientWidth && list.clientWidth !== width) { width = list.clientWidth; if (got?.roadmap && list.querySelector('.roadmap')) draw(); } }).observe(list);
  async function look() {
    const p = project;
    clearTimeout(timer);
    try {
      const answer = document.hidden && got ? got : await api('GET', `/projects/${p.id}/status`);
      if (project !== p) return;
      const text = JSON.stringify(answer);
      const selecting = !getSelection().isCollapsed && list.contains(getSelection().anchorNode); // not under somebody who copies a text
      if (text !== last && !(got && selecting)) {
        if (got) for (const [id, spec] of specs) if (spec.sections || spec.error) specs.delete(id); // what is open is read again
        last = text;
        got = answer;
        draw();
      }
    } catch (e) { if (project === p && !got) list.replaceChildren(h('p', { class: 'error none' }, e.message)); }
    if (project === p) timer = setTimeout(look, EVERY);
  }
  return {
    el,
    show(p) {
      if (p?.id === project?.id) return;
      clearTimeout(timer);
      project = p;
      got = null;
      last = '';
      kind = null;
      picked = null;
      open.clear();
      specs.clear();
      search.value = '';
      tabs.replaceChildren();
      list.replaceChildren(...(p ? [h('p', { class: 'dim none' }, 'Loading')] : []));
      if (p) look();
    },
  };
}
