import { Terminal } from '/vendor/xterm.mjs';
import { FitAddon } from '/vendor/fit.mjs';
import { WebLinksAddon } from '/vendor/links.mjs';
import { egypt } from '/egypt.js';
import { drawStaves, orchestra, pick } from '/orchestra.js';
import { drawRails, kitchen } from '/kitchen.js';
import { drawLights, santa } from '/santa.js';
import { corporate, drawChart } from '/corporate.js';
import { drawStars, orio } from '/orio.js';
import { drawInk, muna } from '/muna.js';
import { cats, drawYarn } from '/cats.js';
import { drawTracks, neon } from '/neon.js';
import { bus, drawRoads } from '/bus.js';
import { demoAnswer, withDemo } from '/demo.js';
import { createChat } from '/chat.js';
import { EFFORTS } from '/controls.js';
import { createGit } from '/git.js';
import { copyButton } from '/markdown.js';
import { drawWhips } from '/whip.js';
import { createToolbox } from '/toolbox.js';
import { createStatus } from '/status.js';
import { createFiles } from '/files.js';
import { createBanter } from '/banter.js';
import { EVENTS, SOUND_NAMES, chooseSound, chosenSound, playSound, ringFor } from '/sound.js';

const $ = (s) => document.querySelector(s);
const STATE = { starting: 'Starting', working: 'Working', needs: 'Needs you', idle: 'Idle' };

let data = { projects: [], sessions: [] };
let loaded = false;

// ---------- themes ----------
const THEMES = { plain: 'Default', egypt: 'Egypt', orchestra: 'Orchestra', kitchen: "Hell's Kitchen", santa: "Santa's Workshop", corporate: 'Corporate Inc', orio: 'Orio', muna: 'Muna the Mangaka', cats: 'Crazy and cats', neon: 'Neon Grid', bus: 'Bus Prime Noctis' }; // data-theme in the styles -> its name in the menu
const root = document.documentElement;
root.dataset.theme = Object.hasOwn(THEMES, localStorage.getItem('theme')) ? localStorage.getItem('theme') : 'egypt';
const ART = { egypt, orchestra, kitchen, santa, corporate, orio, muna, cats, neon, bus }; // the illustrated themes: their pictures and words
const art = () => ART[root.dataset.theme];
const showTheme = () => { root.toggleAttribute('data-art', !!art()); };
showTheme();
const TERMINAL = {
  egypt: { background: '#0c1417', foreground: '#efe7d6', cursor: '#d8b673', selectionBackground: '#35494b' },
  orchestra: { background: '#150c10', foreground: '#f4e8df', cursor: '#e0b15e', selectionBackground: '#4f2a35' },
  kitchen: { background: '#131314', foreground: '#f3efe9', cursor: '#ff9a52', selectionBackground: '#4a3527' },
  santa: { background: '#0f1524', foreground: '#f2eee6', cursor: '#ff9c8c', selectionBackground: '#35425f' },
  corporate: { background: '#17181d', foreground: '#eef0f5', cursor: '#8ab4ff', selectionBackground: '#394666' },
  orio: { background: '#10183a', foreground: '#f7efdc', cursor: '#ffc06a', selectionBackground: '#3a4c8a' },
  muna: { background: '#191622', foreground: '#f6f1ea', cursor: '#ff7fa9', selectionBackground: '#4a3a5c' },
  cats: { background: '#231a2b', foreground: '#fbeee4', cursor: '#ff8fb3', selectionBackground: '#5a3f5f' },
  neon: { background: '#05090d', foreground: '#e4f3f8', cursor: '#72dcf5', selectionBackground: '#1f4656' },
  bus: { background: '#171433', foreground: '#f3f0ff', cursor: '#ffdc5e', selectionBackground: '#443c7c' },
};
/** Claude Code puts two greys behind text: 236 for the messages you sent, 237 for a section you expanded. Here both are a lighter shade of the theme's background. */
const GREYS = [236, 237];
const lighter = (back, front, part) => `#${[1, 3, 5].map((i) => { const [a, b] = [back, front].map((c) => parseInt(c.slice(i, i + 2), 16)); return Math.round(a + (b - a) * part).toString(16).padStart(2, '0'); }).join('')}`;
function termTheme() {
  const theme = TERMINAL[root.dataset.theme] ?? { background: '#101312', foreground: '#e4eae7', cursor: '#63bda6', selectionBackground: '#35544c' };
  const extendedAnsi = []; // colours 16 to 255; the ones left out stay as they are
  for (const n of GREYS) extendedAnsi[n - 16] = lighter(theme.background, theme.foreground, 0.15);
  return { ...theme, extendedAnsi };
}
function setTheme(name) {
  root.dataset.theme = name;
  showTheme();
  localStorage.setItem('theme', name);
  delete termBar.dataset.sig; // its state icon belongs to the theme
  $('#view').replaceChildren(); // nothing of the old look stays, whatever happens
  for (const t of terms.values()) t.term.options.theme = termTheme();
  render();
}

// ---------- helpers ----------
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'value') el.value = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat().filter((x) => x != null && x !== false));
  return el;
}
async function api(method, url, body) {
  const made = demoAnswer(method, url, body);
  if (made !== undefined) return made;
  const res = await fetch('/api' + url, {
    method,
    ...(method === 'GET' ? {} : { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) }),
  });
  const json = await res.json();
  if (!res.ok) throw Object.assign(new Error(json.error || 'Request failed'), { code: json.code });
  return json;
}
let toastTimer;
function toast(msg) {
  $('#toast').textContent = msg;
  $('#toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 4000);
}
// Wraps an action: shows errors, then refreshes.
const act = (fn) => async (...a) => {
  try { await fn(...a); await refresh(true); } catch (e) { toast(e.message); }
};
function ago(t) {
  const s = (Date.now() - t) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)}d ago`;
  return new Date(t).toLocaleDateString();
}
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const stateMark = (state) => art()?.mark(state) || h('span', { class: 'dot' });
const stateTag = (s) => h('span', { class: `state ${s.state}` }, stateMark(s.state), STATE[s.state] || s.state);

const ICONS = { // 24x24, filled, even-odd so inner shapes are holes
  cog: (() => { // eight teeth around a ring, with a hole in the middle
    const pt = (r, deg) => `${(12 + r * Math.cos(deg * Math.PI / 180)).toFixed(2)} ${(12 + r * Math.sin(deg * Math.PI / 180)).toFixed(2)}`;
    const teeth = Array.from({ length: 8 }, (_, i) => i * 45)
      .flatMap((a) => [pt(7.6, a - 14), pt(10.8, a - 9), pt(10.8, a + 9), pt(7.6, a + 14)]);
    return `M${teeth.join('L')}Z M15.4 12a3.4 3.4 0 1 0-6.8 0 3.4 3.4 0 1 0 6.8 0Z`;
  })(),
  pencil: 'M3 21l1.2-5L15 5.2 18.8 9 8 19.8Z M16.3 3.9l1.5-1.5a1.4 1.4 0 0 1 2 0l1.8 1.8a1.4 1.4 0 0 1 0 2l-1.5 1.5Z',
  edit: 'M4 4h9v2H6v12h12v-7h2v9H4Z M9.300 14.700l.9-3.700 8.500-8.500 2.800 2.800-8.500 8.500Z', // a pencil writing on a page
  bell: 'M12 2a1.500 1.500 0 0 1 1.500 1.500v.700A6 6 0 0 1 18 10v5l2 2.500V19H4v-1.500L6 15v-5a6 6 0 0 1 4.500-5.800v-.700A1.500 1.500 0 0 1 12 2Z M9.500 20.300h5a2.500 2.500 0 0 1-5 0Z',
  again: 'M12 4.500a7.500 7.500 0 0 1 5.600 2.500L20.500 4v7h-7l2.700-2.700A5.500 5.500 0 1 0 17.300 13.500h2.100A7.500 7.500 0 1 1 12 4.500Z',
  boxes: 'M3 3h8v8H3Z M13 3h8v8h-8Z M3 13h8v8H3Z M13 13h8v8h-8Z', // the overview: a box per project
  play: 'M7 4.500L19.500 12 7 19.500Z',
  steps: 'M3 4h5v5H3Z M11 5.400h10v2.200H11Z M3 10.500h5v5H3Z M4.600 12.100v1.800h1.800v-1.800Z M11 11.900h10v2.200H11Z M3 17h5v5H3Z M4.600 18.600v1.800h1.800v-1.800Z M11 18.400h10v2.200H11Z', // one done, two to go
  flag: 'M5 2h2v1.2h12.5L16.3 8l3.2 4.800H7V22H5Z',
  trash: 'M9 3h6l1 2h4v2H4V5h4Z M5.5 8.5h13L17.6 21H6.4Z M9 11v7.5h1.6V11Z M13.4 11v7.5H15V11Z',
  user: 'M16.5 7.5a4.5 4.5 0 1 0-9 0 4.5 4.5 0 1 0 9 0Z M3.5 21c0-4.6 3.6-7.5 8.5-7.5s8.5 2.900 8.5 7.500Z',
  // The same person in a suit: open collar with a tie.
  branch: 'M9 5.500a3 3 0 1 0-4 2.830v7.340a3 3 0 1 0 2 0V13h7a4 4 0 0 0 4-4v-.670a3 3 0 1 0-2 0V9a2 2 0 0 1-2 2H7V8.330A3 3 0 0 0 9 5.500Z',
  folder: 'M2.500 5h7l2 2.500h10v12h-19Z',
  spark: 'M10 3.500l2.300 6.200 6.200 2.300-6.200 2.300L10 20.500l-2.300-6.200L1.500 12l6.200-2.300Z M18.800 2l1 2.700 2.700 1-2.700 1-1 2.700-1-2.700-2.700-1 2.700-1Z',
  remote: 'M3 3.500A1.500 1.500 0 0 1 4.500 2h8A1.500 1.500 0 0 1 14 3.500v17a1.500 1.500 0 0 1-1.500 1.500h-8A1.500 1.500 0 0 1 3 20.500Z M5 5v12.500h7V5Z M7.500 19h2v1.300h-2Z M16 8.500a5 5 0 0 1 0 7l1.200 1.200a6.700 6.700 0 0 0 0-9.400Z M18.500 6a8.500 8.500 0 0 1 0 12l1.200 1.200a10.200 10.200 0 0 0 0-14.400Z', // a phone that sends
  terminal: 'M2.500 4h19v16h-19Z M6 8.300L9.700 12 6 15.700l1.300 1.300 5-5-5-5Z M12.500 15h5.500v1.900h-5.500Z', // a window with a prompt
  boss: 'M16.200 6.200a4.200 4.200 0 1 0-8.400 0 4.200 4.200 0 1 0 8.400 0Z M2.500 22c0-5 2.300-8.600 6-9.700L12 21l3.500-8.700c3.700 1.100 6 4.700 6 9.700Z M10.500 12h3l-.7 2 1 3.600L12 20l-1.800-2.400 1-3.600Z',
};
function icon(name) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', ICONS[name]);
  path.setAttribute('fill-rule', 'evenodd');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.append(path);
  return svg;
}
// Default's 4 sessions and 12 agents, drawn over each other in order. 'hole' shows the box through.
const dot = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0 ${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const SUIT = 'M2.500 22c0-5 2.300-8.600 6-9.700L12 21l3.500-8.700c3.700 1.100 6 4.700 6 9.700Z M10.500 12h3l-.7 2 1 3.600L12 20l-1.800-2.400 1-3.600Z';
const SHADES = 'M7 6H17V7L16.300 8.800H13.300L12.500 7.200H11.500L10.700 8.800H7.700L7 7Z';
const SESSIONS = [
  [ICONS.boss],
  [ICONS.boss, ['hole', 'M5 6.300H19V7.400H5Z'], 'M8 .500H16V4.500H18.800V6.300H5.200V4.500H8Z'], // a top hat
  [SUIT, 'M6 12.300V7a6 6 0 0 1 12 0V12.300H14.500V10H9.500V12.300Z', ['hole', dot(12, 7.8, 3.2)], dot(12, 8, 2.3)], // a bob
  [dot(12, 6.2, 4.2), 'M2.500 22c0-5 2.300-8.600 6-9.700h7c3.700 1.100 6 4.700 6 9.700Z', ['hole', 'M12 15L8 12.800V18.200L12 16L16 18.200V12.800Z'], ['hole', SHADES]], // sunglasses and a bow tie
];
const AGENTS = [
  [],
  [dot(12, 2, 2.4)], // a bun
  ['M5.800 15V7.500a6.200 6.200 0 0 1 12.400 0V15Z', ['hole', dot(12, 8.3, 3.2)]], // long hair
  [['hole', 'M6 6H22V8H6Z'], 'M7 6.300A5 5 0 0 1 16.500 4.500H21.500V6.300Z'], // a cap
  [`${dot(5.2, 8.5, 2.5)}${dot(18.8, 8.5, 2.5)}`], // pigtails
  [dot(12, 6.8, 6.6), ['hole', dot(12, 8.6, 3)]], // an afro
  [['hole', dot(12, 7.5, 5.4)], dot(12, 7.8, 4), 'M4.800 9.500V7.500a7.200 7.200 0 0 1 14.400 0V9.500H17.600V7.500a5.600 5.600 0 0 0-11.200 0V9.500Z', 'M4 7.500H7.500V12H4ZM16.500 7.500H20V12H16.500Z'], // headphones
  [['hole', SHADES]], // sunglasses
  ['M15 3.500C19.500 1.500 22.500 5 21 9C20.300 11 20.500 12 21.500 13C18.500 13.500 16.800 11.500 17.300 9C17.500 7.500 17 6.800 15.500 6.500Z'], // a ponytail
  ['M8.500 5L8.300 1L10.300 2.500L12 -.500L13.700 2.500L15.700 1L15.500 5Z'], // a mohawk
  [['hole', 'M6 6H18V7.300H6Z'], 'M7 6.200a5 4.500 0 0 1 10 0Z', dot(12, 1.3, 1.6)], // a woolly hat
  ['M7.700 6.500L7 .500L11.500 3.300ZM16.300 6.500L17 .500L12.500 3.300Z'], // cat ears
];
/** Default's drawing of session or agent number `look`. */
function plainFigure(name, look) {
  const svg = icon(name);
  const shapes = name === 'boss' ? SESSIONS[look % SESSIONS.length] : [ICONS.user, ...AGENTS[look % AGENTS.length]];
  svg.replaceChildren(...shapes.map((s) => {
    const [cls, d] = Array.isArray(s) ? s : ['', s];
    const path = document.createElementNS(svg.namespaceURI, 'path');
    if (cls) path.setAttribute('class', cls);
    path.setAttribute('d', d);
    path.setAttribute('fill-rule', 'evenodd');
    return path;
  }));
  return svg;
}
// Every theme draws 4 sessions and 12 agents. Who gets which: nobody looks like another until all have been used, and everybody
// keeps their looks while the page is open. The first choice follows from the id, so a reload gives the same people.
const LOOKS = { boss: 4, user: 12 };
const looks = new Map(); // session or agent -> its number
const leads = new Map(); // session -> the number of the one that has the lead in its project: a theme with a `lead` gives that one its number 0
const places = new Map(); // agent -> its place in its session: the number for a theme that hands them out `inOrder`
// The looks you gave them yourself, by clicking a portrait: the same number in every theme. Kept in the browser, the last 300 of them.
let chosen = new Map(); // session or agent -> its number
try { chosen = new Map(JSON.parse(localStorage.getItem('chosen')) || []); } catch {}
function choose(id, look) {
  chosen.delete(id); // so that it moves to the end
  chosen.set(id, look);
  chosen = new Map([...chosen].slice(-300));
  localStorage.setItem('chosen', JSON.stringify([...chosen]));
}
function cast(role, ids, given = looks, first = (id, n) => pick(id, n, 7)) { // the oldest first
  const used = Array(LOOKS[role]).fill(0);
  for (const id of ids) if (given.has(id)) used[given.get(id)]++;
  for (const id of ids) {
    if (given.has(id)) continue;
    const least = Math.min(...used);
    let look = first(id, used.length);
    while (used[look] > least) look = (look + 1) % used.length;
    given.set(id, look);
    used[look]++;
  }
}
/** The session on top when a project is first shown has the lead, and keeps it while the page is open. */
function castLead(ids) {
  const lead = ids.map((id) => leads.get(id)).find((x) => x != null) ?? looks.get(ids[0]);
  for (const id of ids) if (!leads.has(id)) leads.set(id, lead);
}
function badge(name, label, state, id) {
  const number = (name === 'user' && art()?.inOrder ? places : looks).get(id) ?? 0;
  const look = chosen.get(id) ?? (name === 'boss' && art()?.lead ? (number - (leads.get(id) ?? number) + LOOKS.boss) % LOOKS.boss : number);
  const drawn = art() && name !== 'pencil';
  const next = LOOKS[name] && ((e) => { // the box around it opens the session or agent: not now
    e.stopPropagation();
    choose(id, (look + 1) % LOOKS[name]);
    el.replaceWith(badge(name, label, state, id));
  });
  const el = h('span', { class: `badge ${drawn ? 'figure' : name}${next ? ' recast' : ''}`, title: next ? `${label}. Click for another look` : label, role: 'img', 'aria-label': label, onclick: next },
    drawn ? art().figure(name, state, look) : LOOKS[name] ? plainFigure(name, look) : icon(name));
  return el;
}

// ---------- routing: #/  #/p/<project>  #/p/<project>/<session> ----------
function route() {
  const [, p, pid, sid, aid] = location.hash.split('/');
  const project = p === 'p' ? data.projects.find((x) => x.id === pid) : null;
  const session = project && data.sessions.find((s) => s.id === sid && s.projectId === pid);
  const git = !!project && sid === 'git'; // the project's commits, in the panel a chat would use
  const files = !!project && sid === 'files'; // its folder tree
  const tools = !!project && sid === 'skills'; // what Claude can use in it
  const status = !!project && sid === 'status'; // its milestones and features, when it uses YADS
  const shell = sid === 'terminal' && !!project?.terminal; // a terminal in the project's folder, as long as it runs
  return { project, session, agent: session && aid, git, files, tools, status, shell, panel: git || files || tools || status || shell || !!session };
}
const go = (pid, sid, aid) => { location.hash = pid ? `/p/${[pid, sid, aid].filter(Boolean).join('/')}` : '/'; };

const open = (s) => go(s.projectId, s.id);

// ---------- confirmation ----------
/** Asks before something that can't be undone. Resolves to true only when the action button is used. */
function ask({ title, text, action, danger = true }) {
  return new Promise((resolve) => {
    const cancel = h('button', { type: 'button', onclick: () => box.close() }, 'Cancel');
    const ok = h('button', { type: 'button', class: danger ? 'stop' : 'primary', onclick: () => box.close('yes') }, action);
    const box = h('dialog', { class: 'ask', role: 'alertdialog', 'aria-labelledby': 'ask-title', 'aria-describedby': 'ask-text' },
      h('div', { class: 'askbody' }, h('h2', { id: 'ask-title' }, title), text && h('p', { id: 'ask-text' }, text),
        h('div', { class: 'row' }, h('span', { class: 'grow' }), cancel, ok)));
    // Pressing outside the box cancels. The body fills it, so only the backdrop hits the dialog itself.
    box.addEventListener('pointerdown', (e) => { if (e.target === box) box.close(); });
    box.addEventListener('close', () => { box.remove(); resolve(box.returnValue === 'yes'); });
    document.body.append(box);
    box.showModal();
    (danger ? cancel : ok).focus();
  });
}

// ---------- actions ----------
const start = act(async (project, opts = {}) => {
  const s = await api('POST', `/projects/${project.id}/sessions`, opts);
  await refresh(true);
  go(project.id, s.id);
});
const stop = act(async (s) => {
  if (['working', 'needs'].includes(s.state) && !await ask({
    title: 'Stop this session?', text: `Claude is in the middle of something in "${s.title}".`, action: 'Stop session',
  })) return;
  await end(s);
});
/** The × on a card: always asks, as it is easily hit by accident. */
const close = act(async (s) => {
  const agents = s.agents.filter((a) => a.state === 'working').length;
  if (await ask({
    title: 'Close this session?',
    text: s.state === 'working' || s.state === 'needs' || agents
      ? `Claude is in the middle of something in "${s.title}"${agents ? `, with ${plural(agents, 'agent')} at work` : ''}. Closing stops it.`
      : `This stops Claude in "${s.title}" and takes it off the board.`,
    action: 'Close session',
  })) await end(s);
});
async function end(s) {
  await api('DELETE', `/sessions/${s.id}`);
  if (route().session?.id === s.id) go(s.projectId); // a panel that shows another session stays open
  await refresh(true);
}

const openShell = act(async (p) => {
  if (p.demo) return toast('The demo has no real terminal');
  await api('POST', `/projects/${p.id}/terminal`);
  await refresh(true);
  go(p.id, 'terminal');
});
const endShell = act(async (p) => {
  if (!await ask({ title: 'End this terminal?', text: 'This stops whatever is running in it.', action: 'End terminal' })) return;
  await api('DELETE', `/projects/${p.id}/terminal`);
  if (route().shell && route().project.id === p.id) go(p.id);
});

// ---------- dialogs ----------
function openDialog(title, fields, { submit, onsubmit, extra }) {
  const error = h('p', { class: 'error', hidden: true, role: 'alert' });
  const form = h('form', {
    onsubmit: async (e) => {
      e.preventDefault();
      try { await onsubmit(Object.fromEntries(new FormData(form)), form); $('#dialog').close(); await refresh(true); }
      catch (err) { error.textContent = err.message; error.hidden = false; }
    },
  }, h('h2', {}, title), fields, error,
  h('div', { class: 'row' }, extra, h('span', { class: 'grow' }),
    h('button', { type: 'button', onclick: () => $('#dialog').close() }, 'Cancel'),
    h('button', { class: 'primary' }, submit)));
  $('#dialog').replaceChildren(form);
  $('#dialog').showModal();
}
async function addProject() {
  const folders = await api('GET', '/suggestions').catch(() => []);
  const pathInput = h('input', { name: 'path', required: true, placeholder: '~/my-project', spellcheck: 'false', class: 'mono' });
  let offered = null;
  const quick = h('div', { class: 'chips' }, folders.map((f) =>
    h('button', { type: 'button', onclick: () => { pathInput.value = f; } }, f.split('/').pop())));
  // Browsing: a click goes into a folder, and the folder you are in is the one that gets added.
  const list = h('div', { class: 'browser', hidden: true });
  const browseButton = h('button', { type: 'button', class: 'withicon', 'aria-expanded': 'false', onclick: () => toggleBrowser() }, icon('folder'), 'Browse');
  let asked = 0;
  async function enter(path, focus = true) {
    const mine = ++asked;
    const got = await api('GET', `/folders?path=${encodeURIComponent(path)}`);
    if (mine !== asked || list.hidden) return; // another folder was picked meanwhile
    pathInput.value = got.path;
    const up = h('button', { type: 'button', disabled: !got.parent, title: 'Go to the folder above', onclick: () => step(got.parent) }, 'Up');
    list.replaceChildren(
      h('div', { class: 'row' }, up, h('span', { class: 'mono clip grow here', title: got.path }, h('bdi', { dir: 'ltr' }, got.path)), got.used && h('span', { class: 'dim small' }, 'Already added')),
      h('ul', { 'aria-label': `Folders in ${got.path}` }, got.folders.length ? got.folders.map((f) => h('li', {}, h('button', { type: 'button', onclick: () => step(f.path) },
        h('span', { class: 'clip grow' }, f.name), (f.used || f.git) && h('span', { class: 'dim small' }, f.used ? 'Already added' : 'Git'))))
        : h('li', { class: 'dim none' }, 'No folders in here')));
    if (focus) (list.querySelector('li button') || (got.parent ? up : browseButton)).focus();
  }
  const say = (message = '') => { const line = list.closest('form').querySelector('.error'); line.textContent = message; line.hidden = !message; };
  const step = (path) => enter(path).then(() => say(), (e) => say(e.message));
  async function toggleBrowser() {
    list.hidden = !list.hidden;
    quick.hidden = !list.hidden;
    browseButton.setAttribute('aria-expanded', String(!list.hidden));
    say();
    if (list.hidden) return;
    // It starts at the folder that was typed, or at home when there is no such folder.
    await enter(pathInput.value.trim(), false).catch(() => enter('', false)).catch((e) => { toggleBrowser(); say(e.message); });
  }
  openDialog('Add a project', [
    h('div', { class: 'pick' }, h('label', {}, 'Folder', pathInput), browseButton),
    folders.length > 0 && quick,
    list,
    h('label', {}, 'Name (optional)', h('input', { name: 'name', placeholder: 'Uses the folder name' })),
  ], {
    submit: 'Add project',
    onsubmit: async (v, form) => {
      try {
        const p = await api('POST', '/projects', { ...v, create: offered === v.path });
        await refresh(true);
        go(p.id);
      } catch (e) {
        if (e.code !== 'missing-folder') throw e;
        offered = v.path;
        form.querySelector('.primary').textContent = 'Create folder and add';
        throw new Error('That folder does not exist yet. Submit again to create it.');
      }
    },
  });
}
/** Asks first. Resolves to true when the project is gone. */
async function removeProject(p) {
  if (!await ask({
    title: `Remove ${p.name}?`, text: 'Its notes are deleted, and its sessions and terminal stopped. The folder itself is not touched.', action: 'Remove project',
  })) return false;
  await api('DELETE', `/projects/${p.id}`);
  restore(p.id); // forgets that it was dismissed
  if (route().project?.id === p.id) go();
  return true;
}
function editProject(p) {
  openDialog('Project settings', [
    h('label', {}, 'Name', h('input', { name: 'name', required: true, value: p.name })),
    h('p', { class: 'mono dim' }, p.path),
  ], {
    submit: 'Save project',
    onsubmit: (v) => api('PATCH', `/projects/${p.id}`, v),
    extra: h('button', {
      type: 'button', class: 'plain danger',
      onclick: act(async () => {
        if (await removeProject(p)) $('#dialog').close();
      }),
    }, 'Remove from Agents Spy'),
  });
}

// ---------- views ----------
function until(t) {
  const m = Math.max(1, Math.round((t - Date.now()) / 60000));
  if (m < 60) return `${m}m`;
  if (m < 1440) return `${Math.floor(m / 60)}h ${m % 60}m`;
  return `${Math.floor(m / 1440)}d ${Math.floor((m % 1440) / 60)}h`;
}
function usageMeter(label, name, u, hours) {
  const current = u && u.resetsAt > Date.now(); // after a reset the old number means nothing
  const pct = current ? Math.round(u.used) : null;
  const title = current
    ? `Claude ${name} limit: ${pct}% used. Resets in ${until(u.resetsAt)} (the mark in the bar shows how far the window has run), ${new Date(u.resetsAt).toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' })}. Number last changed ${ago(u.at)}.`
    : `Claude ${name} limit: ${u ? 'the window has reset' : 'no reading yet'}. Updates when Claude replies in an Agents Spy session.`;
  // The mark moves from left to right as the window runs; what is right of it is the time left until the reset.
  const passed = current ? Math.max(0, Math.min(100, 100 - (u.resetsAt - Date.now()) / (hours * 36000))) : 0;
  return h('div', { class: `usage ${level(pct)}`, title },
    h('span', { class: 'dim' }, label),
    h('span', { class: 'meter', role: 'meter', 'aria-label': `Claude ${name} usage`, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': pct ?? 0, 'aria-valuetext': title },
      h('i', { style: `width:${Math.min(100, pct ?? 0)}%` }),
      current && h('b', { style: `left:clamp(3px, ${passed.toFixed(1)}%, 100% - 3px)` })),
    h('strong', {}, pct == null ? '–' : `${pct}%`),
    current && h('span', { class: 'dim reset' }, `resets in ${until(u.resetsAt)}`));
}

// ---------- round gauges: this computer's CPU, GPU and memory ----------
const gauges = h('div', { class: 'gauges' });
const level = (pct) => (pct >= 90 ? 'high' : pct >= 75 ? 'warn' : '');
function gauge(label) {
  const ns = 'http://www.w3.org/2000/svg';
  const ring = (cls) => {
    const c = document.createElementNS(ns, 'circle');
    for (const [k, v] of Object.entries({ cx: 20, cy: 20, r: 17, pathLength: 100, class: cls })) c.setAttribute(k, v);
    return c;
  };
  const arc = ring('arc');
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 40 40');
  svg.setAttribute('aria-hidden', 'true');
  svg.append(ring('track'), arc);
  const number = h('span', { class: 'number' });
  const el = h('div', { class: 'gauge', role: 'meter', 'aria-label': `${label} usage`, 'aria-valuemin': 0, 'aria-valuemax': 100, hidden: true },
    h('span', { class: 'dim' }, label), h('span', { class: 'dial' }, svg, number));
  gauges.append(el);
  return (load, title) => {
    el.hidden = !load;
    if (!load) return;
    const pct = Math.max(0, Math.min(100, load.percent));
    arc.style.strokeDasharray = `${pct} 100`;
    arc.style.opacity = pct ? 1 : 0;
    number.textContent = `${pct}%`;
    el.className = `gauge ${level(pct)}`;
    el.title = title;
    el.setAttribute('aria-valuenow', pct);
  };
}
const showCpu = gauge('CPU');
const showGpu = gauge('GPU');
const showMemory = gauge('RAM');
const gb = (n) => (n / 1073741824).toFixed(1);
async function pollSystem() {
  if (!document.hidden) {
    try {
      const s = await api('GET', '/system');
      showCpu(s.cpu, `CPU: ${s.cpu.percent}% of ${s.cpu.cores} cores`);
      showGpu(s.gpu, s.gpu && `${s.gpu.name}: ${s.gpu.percent}% busy, ${gb(s.gpu.used)} of ${gb(s.gpu.total)} GB video memory used`);
      showMemory(s.memory, `Memory: ${gb(s.memory.used)} of ${gb(s.memory.total)} GB used`);
    } catch {}
  }
  setTimeout(pollSystem, 2000);
}
pollSystem();

const demoTag = () => h('span', { class: 'demotag', title: 'An example, not a real project' }, 'Example');
const menu = h('div', { id: 'projects', class: 'dropdown', popover: 'auto' });
const themeMenu = h('div', { id: 'themes', class: 'dropdown', popover: 'auto' });
themeMenu.addEventListener('beforetoggle', (e) => {
  if (e.newState !== 'open') return;
  const at = $('#bar .themepick').getBoundingClientRect();
  themeMenu.style.top = `${at.bottom + 6}px`;
  themeMenu.style.left = `${Math.max(12, Math.min(at.left, at.right - 170))}px`;
  themeMenu.replaceChildren(...Object.entries(THEMES).map(([name, label]) => h('button', { 'aria-current': name === root.dataset.theme && 'true',
    onclick: () => { themeMenu.hidePopover(); setTheme(name); $('#bar .themepick').focus(); } }, label)));
});
const soundWidth = () => Math.min(400, innerWidth - 24);
const soundMenu = h('div', { id: 'sounds', class: 'dropdown', popover: 'auto' });
const listen = async (name) => { if (!await playSound(name)) toast('The browser does not allow sound on this page'); };
/** Two columns, one for each event: what it plays is chosen by its name, and the arrow only plays it. */
function drawSounds() {
  soundMenu.replaceChildren(...Object.entries(EVENTS).map(([event, { label: title }]) => h('div', { role: 'group', 'aria-label': `Sound when a session ${title.toLowerCase()}` },
    h('p', { class: 'dim small' }, title),
    ...Object.entries(SOUND_NAMES).map(([name, label]) => h('div', { class: 'item' },
      h('button', { 'data-sound': `${event}-${name}`, 'aria-pressed': `${name === chosenSound(event)}`, onclick: () => {
        chooseSound(event, name); listen(name); drawSounds();
        soundMenu.querySelector(`[data-sound=${event}-${name}]`).focus();
        $('#bar .soundpick:not(.restart)').replaceWith(soundButton());
      } }, label),
      name !== 'off' && h('button', { class: 'listen', title: 'Play', 'aria-label': `Play ${label}`, onclick: () => listen(name) }, icon('play')))))));
}
soundMenu.addEventListener('beforetoggle', (e) => {
  if (e.newState !== 'open') return;
  const at = $('#bar .soundpick:not(.restart)').getBoundingClientRect();
  soundMenu.style.top = `${at.bottom + 6}px`;
  soundMenu.style.left = `${Math.max(12, Math.min(at.left, innerWidth - soundWidth() - 12))}px`;
  drawSounds();
});
const soundButton = () => {
  const now = Object.entries(EVENTS).map(([event, { label }]) => `${label}: ${SOUND_NAMES[chosenSound(event)]}`);
  return h('button', { class: `soundpick ${Object.keys(EVENTS).every((event) => chosenSound(event) === 'off') ? 'off' : ''}`, popovertarget: 'sounds', title: `Sounds\n${now.join('\n')}`,
    'aria-label': `Sounds. ${now.join('. ')}` }, icon('bell'));
};
let restarting = false;
async function restart() {
  if (restarting || !await ask({ title: 'Restart Agents Spy?', text: 'Claude sessions and terminals keep running. The page is gone for a moment and then loads again, so send or copy what you are typing first.', action: 'Restart', danger: false })) return;
  restarting = true;
  render();
  try {
    const { boot } = await api('POST', '/restart');
    const until = Date.now() + 20000;
    while (Date.now() < until) {
      toast('Restarting Agents Spy');
      await new Promise((r) => setTimeout(r, 400));
      const now = await api('GET', '/boot').catch(() => null);
      if (now && now.boot !== boot) return location.reload();
    }
    toast('Agents Spy did not come back. The terminal where it runs shows why.');
  } catch (e) { toast(e.message); }
  restarting = false;
  render();
}
const restartButton = () => h('button', { class: `soundpick restart${restarting ? ' busy' : ''}`, disabled: restarting, title: 'Restart Agents Spy. Sessions keep running', 'aria-label': 'Restart Agents Spy', onclick: restart }, icon('again'));
function renderBar(current) {
  const pick = (pid) => { menu.hidePopover(); restore(pid); go(pid); render(); };
  const item = (p) => {
    const states = data.sessions.filter((s) => s.projectId === p.id).map((s) => s.state);
    const top = ['needs', 'working', 'idle', 'starting'].find((x) => states.includes(x));
    const choose = h('button', { 'aria-current': p === current && 'page', onclick: () => pick(p.id) },
      h('span', { class: 'clip grow' }, p.name), p.demo ? demoTag() : top && stateTag({ state: top }));
    return p.demo ? choose : h('div', { class: 'item' }, choose,
      h('button', { class: 'remove', title: 'Remove project', 'aria-label': `Remove ${p.name}`, onclick: act(async () => { menu.hidePopover(); await removeProject(p); }) }, '×'));
  };
  menu.replaceChildren(
    h('button', { 'aria-current': !current && 'page', onclick: () => pick() }, 'Overview'),
    ...data.projects.filter((p) => !p.demo).map(item),
    h('hr'), ...data.projects.filter((p) => p.demo).map(item));
  $('#bar').replaceChildren(
    h('button', { class: 'picker', popovertarget: 'projects', 'aria-label': `Projects, showing ${current?.name || 'Overview'}` },
      h('span', { class: 'clip grow' }, current?.name || 'Overview'), current?.demo && demoTag(),
      h('span', { class: 'chevron', 'aria-hidden': 'true' })),
    h('button', { class: 'overview', 'aria-current': !current && 'page', title: 'Overview of all projects', 'aria-label': 'Overview', onclick: () => go() }, icon('boxes')),
    h('button', { class: 'primary addproject', title: 'Add project', 'aria-label': 'Add project', onclick: addProject }, h('span', {}, 'Add project')),
    h('div', { class: 'usages' },
      gauges,
      usageMeter('5h', '5-hour', data.usage?.five_hour, 5),
      usageMeter('Week', 'weekly', data.usage?.seven_day, 7 * 24),
      soundButton(),
      restartButton(),
      h('button', { class: 'themepick', popovertarget: 'themes', title: 'Theme', 'aria-label': `Theme, now ${THEMES[root.dataset.theme]}` },
        h('span', { class: 'label' }, THEMES[root.dataset.theme]), h('span', { class: 'chevron', 'aria-hidden': 'true' }))),
    art() ? art().ornament() : '');
}
$('#bar').after(menu, themeMenu, soundMenu);

// ---------- project strip: every project at a glance, and what Claude wants from you in it ----------
const wants = (s) => s.activity || (s.waitingFor ? `waiting for ${s.waitingFor}` : 'waiting for your answer');
function projectTab(p, current, openSession) {
  const mine = data.sessions.filter((s) => s.projectId === p.id);
  const of = (state) => mine.filter((s) => s.state === state);
  // The session on screen shows its own question, so it is not repeated here.
  const urgent = of('needs').filter((s) => s !== openSession);
  const yours = of('idle').filter((s) => s !== openSession);
  const working = of('working').length + of('starting').length;
  const first = urgent[0];
  const key = (k) => ({ 'data-key': `${p.id}/${k}` });
  const names = (list) => list.map((s) => s.title).join('\n');
  return h('div', { class: `tab ${first ? `is-${first.state}` : ''}`, 'data-current': p === current },
    h('button', { ...key(''), class: 'name', 'aria-current': p === current && 'page', title: `${p.name}: open the board`, onclick: () => go(p.id) },
      h('span', { class: 'clip' }, p.name),
      working > 0 && h('span', { class: 'state working', title: names([...of('working'), ...of('starting')]) }, stateMark('working'), `${working} working`)),
    first && h('button', { ...key(first.id), class: 'want', title: `${first.title}\n${wants(first)}`, onclick: () => open(first) },
      stateTag(first), h('span', { class: 'clip' }, wants(first))),
    urgent.length > 1 && h('button', { ...key('more'), class: 'want', title: names(urgent.slice(1)), onclick: () => go(p.id) }, `+${urgent.length - 1} more`),
    yours.length > 0 && h('button', { ...key('yours'), class: 'want quiet', title: `Claude has finished and waits for your next message:\n${names(yours)}`, onclick: () => (yours.length > 1 ? go(p.id) : open(yours[0])) },
      h('span', { class: 'state idle' }, stateMark('idle'), yours.length > 1 ? `${yours.length} idle` : 'Idle')),
    h('button', { ...key('x'), class: 'close', title: 'Dismiss. Pick it in the projects menu to bring it back', 'aria-label': `Dismiss ${p.name}`, onclick: () => dismiss(p) }, '×'));
}
// Projects closed with the x: { project: [questions it had then] }. One comes back when it asks something new.
let dismissed = {};
try { dismissed = JSON.parse(localStorage.getItem('dismissed')) || {}; } catch {}
const saveDismissed = () => localStorage.setItem('dismissed', JSON.stringify(dismissed));
const questions = (p) => data.sessions.filter((s) => s.projectId === p.id && s.state === 'needs')
  .map((s) => `${s.id} ${s.state} ${wants(s)}`);
function dismiss(p) {
  dismissed[p.id] = questions(p);
  saveDismissed();
  renderStrip();
}
/** Choosing a project in the dropdown puts it back in the strip. */
function restore(pid) {
  if (!dismissed[pid]) return;
  delete dismissed[pid];
  saveDismissed();
}
function isDismissed(p) {
  const old = dismissed[p.id];
  if (!old) return false;
  const now = questions(p);
  if (now.some((q) => !old.includes(q))) delete dismissed[p.id];
  else if (now.length < old.length) dismissed[p.id] = now; // answered: the same question later counts as new
  else return true;
  saveDismissed();
  return !!dismissed[p.id];
}
const strip = h('div', { id: 'strip', role: 'navigation', 'aria-label': 'All projects', hidden: true });
let stripSig = '';
/** Drawn apart from the rest of the page, so a question shows up even while you are typing. */
function renderStrip() {
  const { project, session, panel } = route();
  // It sits below the banner. Where a chat covers the board, only what needs you is shown, above the chat. The overview lists everything already.
  const covered = panel && narrow.matches;
  const asking = (p) => data.sessions.some((s) => s !== session && s.projectId === p.id && s.state === 'needs');
  const kept = project ? data.projects.filter((p) => !isDismissed(p) && (!p.demo || p === project)) : [];
  const shownTabs = covered ? kept.filter(asking) : kept;
  // A project on its own says nothing new, unless it is another one that needs you.
  strip.hidden = !shownTabs.length || (shownTabs.length === 1 && !covered && !(shownTabs[0] !== project && asking(shownTabs[0])));
  if (project && !covered) {
    const bar = $('#view > .toolbar');
    if (bar && bar.previousElementSibling !== strip) bar.before(strip);
  } else if (strip.parentElement !== $('main')) $('#head').before(strip);
  const sig = strip.hidden ? '' : JSON.stringify([root.dataset.theme, project.id, session?.id, shownTabs.map((p) => [p.id, p.name]),
    data.sessions.map((s) => [s.id, s.projectId, s.state, s.title, s.state === 'needs' && wants(s)])]);
  if (sig === stripSig) return;
  stripSig = sig;
  const focused = strip.contains(document.activeElement) && document.activeElement.dataset.key;
  strip.classList.toggle('many', shownTabs.length > 8);
  strip.replaceChildren(...(strip.hidden ? [] : shownTabs.map((p) => projectTab(p, project, session))));
  if (focused) strip.querySelector(`[data-key="${CSS.escape(focused)}"]`)?.focus();
}

function gitLine(p) {
  if (p.missing) return h('span', { style: 'color:var(--bad)' }, 'Folder is missing');
  if (!p.git) return 'Not a git repository';
  return [p.git.branch, p.git.changes ? plural(p.git.changes, 'uncommitted file') : 'clean'].join(', ');
}

/** Lets a project's card be dragged to another place. A press that hardly moves is still a click. */
function dragCard(e, card) {
  if (e.button || e.pointerType === 'touch') return; // a finger scrolls
  const cards = card.parentElement;
  const slot = card.getBoundingClientRect();
  const grab = { x: (e.clientX - slot.left) / slot.width, y: (e.clientY - slot.top) / slot.height }; // a card's height depends on its row
  const listening = new AbortController();
  const on = (type, fn) => addEventListener(type, fn, { signal: listening.signal, capture: true });
  let moving = false;
  let over = null;
  const end = () => { listening.abort(); card.classList.remove('dragging'); card.style.translate = ''; };
  const cancel = () => { end(); if (moving) render(); };
  on('pointermove', (m) => {
    if (!card.isConnected) return end();
    if (!moving && Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) < 6) return;
    moving = true;
    card.classList.add('dragging'); // lets the pointer reach the card below
    const target = document.elementFromPoint(m.clientX, m.clientY)?.closest('.card');
    if (target !== over) { // once per card, or two of different heights would keep changing places
      over = target;
      if (target?.parentElement === cards) {
        const later = card.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING;
        if (later && target.dataset.project) target.after(card); else target.before(card); // the demo stays last
      }
    }
    card.style.translate = '';
    const at = card.getBoundingClientRect();
    card.style.translate = `${m.clientX - grab.x * at.width - at.left}px ${m.clientY - grab.y * at.height - at.top}px`;
  });
  on('pointerup', () => {
    end();
    if (!moving || !card.isConnected) return;
    const swallow = (c) => { c.stopPropagation(); c.preventDefault(); }; // dropping is not a click
    addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => removeEventListener('click', swallow, true));
    const ids = [...cards.children].map((c) => c.dataset.project).filter(Boolean);
    if (ids.join() !== data.projects.filter((p) => !p.demo).map((p) => p.id).join()) saveOrder(ids);
  });
  on('pointercancel', cancel);
  on('blur', (b) => { if (b.target === window) cancel(); });
  on('keydown', (k) => { if (k.key === 'Escape') cancel(); });
}
const saveOrder = act(async (ids) => {
  try { await api('PUT', '/projects/order', { ids }); } catch (e) { render(); throw e; } // back to where it was
});

function renderOverview() {
  $('#head').replaceChildren(h('h1', { class: 'unseen' }, 'Overview'));
  const none = data.projects.every((p) => p.demo);
  const byId = Object.fromEntries(data.projects.map((p) => [p.id, p]));
  const waiting = data.sessions.filter((s) => !s.demo && s.state === 'needs');
  const card = (p) => {
    const sessions = data.sessions.filter((s) => s.projectId === p.id);
    return h('article', { class: 'card', 'data-project': !p.demo && p.id, onpointerdown: !p.demo && ((e) => dragCard(e, e.currentTarget)) },
      art()?.mini(p.stones || 0),
      h('h3', { class: 'clip' }, h('button', { onclick: () => go(p.id) }, p.name), p.demo && demoTag()),
      h('div', { class: 'dim clip' }, gitLine(p)),
      p.git?.lastCommit && h('div', { class: 'dim clip', title: p.git.lastCommit.subject }, `${ago(p.git.lastCommit.at)}: ${p.git.lastCommit.subject}`),
      p.notes.length > 0 && h('div', { class: 'dim' }, plural(p.notes.length, 'note')),
      sessions.length > 0 && h('div', { class: 'sessions' }, sessions.map((s) =>
        h('button', { onclick: () => open(s) }, h('span', { class: 'clip' }, s.title), stateTag(s)))));
  };
  $('#view').replaceChildren(
    ...(waiting.length ? [h('div', { class: 'waiting' }, waiting.map((s) =>
      h('button', { onclick: () => open(s) }, stateTag(s), h('strong', {}, byId[s.projectId]?.name), h('span', { class: 'clip' }, s.title))))] : []),
    ...(none ? [h('div', { class: 'empty' }, h('p', {}, 'Add a project folder to run Claude in it and keep notes, or look around in the demo.'), h('button', { class: 'primary', onclick: addProject }, 'Add project'))] : []),
    h('div', { class: 'cards' }, data.projects.map(card)));
}

let banner = localStorage.getItem('banner') !== 'off'; // whether illustrated themes show theirs
const SLIDE = 450; // ms
let sliding = 0; // when the banner started to open or close, as a redraw replaces it halfway
/** Opens or closes the banner, from as far as it has got. */
function slide(el) {
  if (!sliding) return;
  el.classList.toggle('closing', !banner); // the strip below it moves up at the same time
  el.getAnimations().forEach((a) => a.cancel());
  const scene = el.querySelector('.scene');
  Object.assign(scene.style, { height: `${scene.getBoundingClientRect().height}px`, top: 'auto' }); // slides up behind the header instead of shrinking
  // Ends at the space the board keeps to the header without a banner, so that nothing jumps.
  const run = el.animate([{ height: '20px', opacity: 0 }, { height: `${el.offsetHeight}px`, opacity: 1 }],
    { duration: SLIDE, easing: 'ease-in-out', direction: banner ? 'normal' : 'reverse', fill: 'both' });
  run.currentTime = Date.now() - sliding;
  run.onfinish = () => {
    if (!el.isConnected) return;
    sliding = 0;
    if (!banner) return el.remove();
    run.cancel();
    Object.assign(scene.style, { height: '', top: '' });
  };
}
function bannerButton(p) {
  const label = () => (banner ? 'Hide banner' : 'Show banner');
  const button = h('button', { class: 'bannerpick', title: label(), 'aria-label': label(), onclick: () => {
    banner = !banner;
    localStorage.setItem('banner', banner ? 'on' : 'off');
    button.title = label();
    button.setAttribute('aria-label', label());
    button.firstChild.classList.toggle('up', banner);
    const gone = Date.now() - sliding;
    sliding = Date.now() - (gone < SLIDE ? SLIDE - gone : 0); // pressed again halfway: back the same way
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) sliding = 1; // long over
    if (!$('#view > .site')) $('#view').prepend(site(p));
    slide($('#view > .site'));
  } }, h('span', { class: `chevron ${banner ? 'up' : ''}`, 'aria-hidden': 'true' }));
  return button;
}
function toolbar(p) {
  return h('div', { class: 'toolbar row wrap' },
    h('button', { class: 'primary', disabled: p.missing, 'data-keep': true, onclick: () => start(p) }, 'New Claude session'),
    h('button', { class: 'withicon', disabled: p.missing, 'data-keep': true, title: p.terminal ? 'Open the terminal running in this folder' : 'Start a terminal in this folder', onclick: () => openShell(p) },
      icon('terminal'), 'Terminal', p.terminal && h('span', { class: 'on', role: 'img', 'aria-label': 'Running' })),
    h('button', { class: 'withicon', disabled: !p.git, title: p.git ? 'Branches and commits' : 'This folder is not a git repository', onclick: () => go(p.id, 'git') }, icon('branch'), 'Git'),
    h('button', { class: 'withicon', disabled: p.missing, title: 'The folders and files of this project', onclick: () => go(p.id, 'files') }, icon('folder'), 'Files'),
    h('button', { class: 'withicon', disabled: p.missing, title: 'Skills, MCP servers, plugins and agents Claude can use here', onclick: () => go(p.id, 'skills') }, icon('spark'), 'Skills'),
    h('button', { class: 'withicon', onclick: () => editNote(p) }, icon('pencil'), 'Add note'),
    p.backlog && h('button', { class: 'withicon', disabled: p.missing, title: 'Milestones and features of YADS', onclick: () => go(p.id, 'status') }, icon('steps'), 'Status'),
    p.backlog && h('span', { class: 'yadscount', title: p.backlog.total ? `YADS backlog: ${p.backlog.taken} of ${plural(p.backlog.total, 'feature')} picked up by a run` : 'No features in the YADS backlog' }, 'Backlog: ', h('b', {}, p.backlog.total ? `${p.backlog.taken}/${p.backlog.total}` : 'empty')),
    p.missing && h('span', { style: 'color:var(--bad)' }, `Folder is missing: ${p.path}`),
    p.demo ? h('span', { class: 'dim right' }, 'An example: nothing here is real') : h('button', { class: 'withicon right', onclick: () => editProject(p) }, icon('cog'), 'Settings'),
    art() && bannerButton(p));
}
const closePanel = (s, title = 'Close. The session keeps running') => h('button', { class: 'closepanel', title, 'aria-label': 'Close this panel', onclick: () => go(s.projectId) }, '×');

// ---------- live map: a box per session, linked to a box per agent it spawned ----------
function duration(ms) {
  const m = Math.floor(ms / 60000);
  return m < 1 ? '<1m' : m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`;
}
// Tokens: the headline leaves out what was only read again from the cache, which would dwarf everything else.
const compact = (n) => (n < 1000 ? String(n) : n < 999500 ? `${(n / 1000).toFixed(n < 9950 ? 1 : 0)}k` : `${(n / 1e6).toFixed(n < 9.95e6 ? 2 : 1)}M`);
const fresh = (t) => t.input + t.cacheWrite + t.output;
const tokenDetail = (t) => `${compact(t.input + t.cacheWrite)} read, ${compact(t.output)} written, ${compact(t.cacheRead)} reused from cache${t.context ? `. Context now ${compact(t.context)}` : ''}`;
const tokenTag = (t) => t && h('span', { class: 'tokens', title: `Tokens: ${tokenDetail(t)}` }, `${compact(fresh(t))} tokens`);
const agentTokenTag = (t) => t?.count > 0 && h('span', { class: 'tokens', title: `Tokens used by its agents: ${tokenDetail(t)}` }, `+ ${compact(fresh(t))} by ${plural(t.count, 'agent')}`);

// Claude Code's Remote Control is on: the session can be followed and steered from a phone or browser.
const remoteTag = () => h('span', { class: 'remote', role: 'img', 'aria-label': 'Remote', title: 'Remote Control is on: this session can also be used from the Claude app or claude.ai' }, icon('remote'), h('span', { class: 'word' }, 'Remote'));
// The bottom of a card: the type of an agent, how long it has been open, its model and effort on the left, tokens on the right. The rest is in the tooltips.
const foot = (ms, about, { type, model, effort, remote }, tokens, detail) => h('span', { class: 'foot small' },
  h('span', { class: 'facts' }, type && h('span', { class: 'kind clip', title: `Type of agent: ${type}` }, type), h('span', { title: about }, duration(ms)), model && h('span', { title: `Model: ${model}` }, model),
    effort && h('span', { title: 'Effort' }, EFFORTS.find((e) => e[0] === effort)?.[1] ?? effort), remote && remoteTag()),
  tokens != null && h('span', { class: 'tokens', title: `${compact(tokens)} tokens. ${detail}` }, compact(tokens), h('span', { class: 'unit' }, ' tokens')));
// What YADS is building: a card of its own above the session, which stays where it is while the session moves. The batches and the
// features in each; their names are in the tooltips.
const BUILD = { waiting: 'Waiting', ongoing: 'Ongoing', done: 'Done' };
const asIs = (x) => (x.word && x.word.toLowerCase() !== BUILD[x.state].toLowerCase() ? `${BUILD[x.state]}: ${x.word}` : BUILD[x.state]);
const buildMark = (x) => h('i', { class: `buildmark build-${x.state}`, role: 'img', 'aria-label': BUILD[x.state] });
// The card is as wide as the session and its agents, and never gets narrower while they come and go. Kept by the width of the board,
// as another width is another layout. A run that is over, merged, fades away.
const FADE = 5000;
const widest = new Map(); // session, run and width of the board -> px
const building = new Map(); // session and run -> { s, run, gone: when it ended }
function buildsOf(s) {
  const now = Date.now();
  const id = (run) => `${s.id} ${run.key}`;
  const runs = s.implementing || [];
  for (const run of runs) building.set(id(run), { s, run, gone: 0 });
  for (const [key, b] of building) {
    if (b.s.id !== s.id || runs.some((run) => id(run) === key)) continue;
    if (!b.gone) { b.gone = now; setTimeout(() => { const p = route().project; if (p && live.isConnected) renderLive(p); }, FADE + 50); }
    if (now - b.gone >= FADE) { building.delete(key); shut(key); }
  }
  return [...building.values()].filter((b) => b.s.id === s.id);
}
function withBuilds(s, tree) {
  const builds = buildsOf(s);
  if (!builds.length) return tree;
  return h('div', { class: 'withbuild', 'data-run': `${s.id} ${builds[0].run.key}` }, builds.map((b) => buildNode(s, b)), tree);
}
function fitBuilds() {
  const board = $('#view').clientWidth;
  for (const node of live.querySelectorAll('.withbuild')) {
    const key = `${node.dataset.run} ${board}`;
    const known = widest.get(key) || 0;
    node.style.minWidth = `min(${known}px, 100%)`; // not what another width of the board left there
    const width = Math.max(known, node.offsetWidth);
    if (width > known) widest.set(key, width);
    node.style.minWidth = `min(${width}px, 100%)`;
  }
}
const opened = new Set(); // session and run of the cards that show everything, and with a feature behind them, the features that show their description
const shut = (id) => { for (const x of opened) if (x === id || x.startsWith(`${id} `)) opened.delete(x); };
function buildNode(s, { run: { key, step, batches }, gone }) {
  const all = batches.flatMap((b) => b.features);
  const done = all.filter((f) => f.state === 'done').length;
  const id = `${s.id} ${key}`;
  const open = opened.has(id);
  const redraw = () => { const p = route().project; if (p) renderLive(p); };
  const toggle = () => { if (open) shut(id); else opened.add(id); redraw(); };
  const letter = (b, i) => /^[A-Z](?= )/.exec(b.name)?.[0] || i + 1;
  const now = (x) => h('span', { class: 'buildstate', title: asIs(x) }, x.state === 'ongoing' && x.word ? x.word[0].toUpperCase() + x.word.slice(1) : BUILD[x.state]);
  const short = () => batches.map((b, i) => h('span', { class: `batch build-${b.state}` },
    h('b', { class: 'batchname', title: `${b.name || `Batch ${i + 1}`}. ${asIs(b)}` }, letter(b, i)),
    b.features.map((f) => h('span', { class: `feature build-${f.state}`, title: `${f.id} ${f.title || f.name}. ${asIs(f)}` }, buildMark(f), f.id))));
  const full = () => h('div', { class: 'buildfull' },
    step && h('p', { class: 'buildstep' }, `Last step: ${step}`),
    h('div', { class: 'buildbatches' }, batches.map((b, i) => h('section', { class: `build-${b.state}` },
      h('h3', { class: 'buildhead' }, h('span', { class: 'batchname' }, letter(b, i)), h('span', { class: 'grow' }, b.name.replace(/^[A-Z] /, '') || `Batch ${i + 1}`), now(b)),
      h('ul', {}, b.features.map((f) => featureNode(f)))))));
  const featureNode = (f) => { // a click anywhere on it shows or hides its description, and leaves the card open
    const about = f.name && f.title !== f.name && f.title;
    const key = `${id} ${f.id}`;
    const shown = opened.has(key);
    return h('li', { class: `build-${f.state}${about ? ' tells' : ''}`, onclick: (e) => { e.stopPropagation(); if (!about) return; if (!opened.delete(key)) opened.add(key); redraw(); } }, buildMark(f),
      h('div', { class: 'buildwhat' }, h('div', { class: 'buildhead' }, h('span', { class: 'buildid' }, f.id),
        about ? h('button', { class: 'buildname grow', 'data-build': key, 'aria-expanded': String(shown) }, f.name) : h('strong', { class: 'grow' }, f.name || f.title), now(f)),
        shown && about && h('p', {}, about)));
  };
  return h('section', { class: `build small${open ? ' open-build' : ''}${gone ? ' over' : ''}`, style: gone ? `animation-delay:-${Date.now() - gone}ms` : null, 'aria-label': `What YADS is building in ${s.title}`, 'data-keep': '', onclick: toggle },
    h('div', { class: `box session frame ${s.state}`, 'aria-hidden': 'true' }), // empty: every theme draws the border of a session on it
    h('div', { class: 'buildrow' }, // the whole card can be clicked; for the keyboard its title is the button
      h('button', { class: 'buildof clip', 'data-build': id, 'aria-expanded': String(open), title: `YADS is building features in ${s.title}` }, s.title),
      !open && short(),
      h('b', { class: 'buildcount', title: `${done} of ${plural(all.length, 'feature')} done${step ? `. Last step: ${step}` : ''}` }, `${done}/${all.length}`)),
    open && full());
}
const AGENT_STATE = { working: 'Working', done: 'Finished', quiet: 'No recent activity' };
function agentNode(a, all, s) {
  const box = h('button', { class: `box agent ${a.state}`, 'data-sid': `${s.id}/${a.id}`, onclick: () => go(s.projectId, s.id, a.id) },
    h('span', { class: 'row' }, badge('user', 'Agent', a.state, `${s.id}/${a.id}`), h('strong', { class: 'clip grow', title: a.title }, a.title),
      h('span', { class: `state ${a.state}` }, stateMark(a.state), AGENT_STATE[a.state])),
    h('span', { class: 'now', title: a.activity || null }, a.activity || ''),
    foot((a.endedAt || Date.now()) - a.startedAt, `${a.endedAt ? 'Time it took' : 'Time since it started'}. ${plural(a.tools, 'tool call')}`, a,
      a.tokens && fresh(a.tokens), a.tokens && tokenDetail(a.tokens)));
  return h('li', { class: a.state }, box, branch(all.filter((x) => x.parent === a.id), all, s));
}
const branch = (list, all, s) => list.length ? h('ul', { class: 'branch' },
  list.map((a) => agentNode(a, all, s))) : null;

function sessionNode(s) {
  const now = s.state === 'needs' ? s.activity || (s.waitingFor ? `Waiting: ${s.waitingFor}` : 'Waiting for your answer')
    : s.state === 'working' ? s.activity || (s.agents.some((a) => a.state === 'working') ? 'Waiting for its agents' : 'Thinking')
    : s.message || 'Ready for a prompt';
  const kids = [
    h('span', { class: 'row' }, badge('boss', 'Claude session', s.state, s.id), h('button', { class: 'open clip grow', title: s.title }, h('strong', {}, s.title)), stateTag(s),
      !s.external && h('button', { class: 'closebox', title: 'Close session', 'aria-label': `Close session ${s.title}`, 'data-keep': true, onclick: (e) => { e.stopPropagation(); close(s); } }, '×')),
    h('span', { class: 'now', title: now }, now),
    foot(Date.now() - s.createdAt, `Time since it was opened${s.external ? (s.background ? ', as a background session' : ', in another terminal') : ''}`, s,
      s.tokens && fresh(s.tokens) + (s.agentTokens?.count ? fresh(s.agentTokens) : 0),
      s.tokens && `Session: ${tokenDetail(s.tokens)}${s.agentTokens?.count ? `\n${plural(s.agentTokens.count, 'agent')}: ${tokenDetail(s.agentTokens)}` : ''}`),
  ];
  const tree = h('div', { class: 'tree' }, // the whole box can be clicked; for the keyboard its title is the button
    h('div', { class: `box session ${s.state}${s.external ? ' external' : ''}`, 'data-sid': s.id, onclick: () => open(s) }, kids),
    branch(s.agents.filter((a) => !a.parent), s.agents, s));
  return withBuilds(s, tree);
}
const live = h('section', { class: 'live', 'aria-label': 'Running sessions' });
function renderLive(p) {
  const active = live.contains(document.activeElement) && document.activeElement;
  const focused = active && active.closest('.box')?.dataset.sid;
  const build = active && active.dataset.build;
  const sessions = data.sessions.filter((s) => s.projectId === p.id);
  cast('boss', [...sessions].sort((a, b) => a.createdAt - b.createdAt).map((x) => x.id));
  castLead(sessions.map((x) => x.id));
  for (const x of sessions) {
    const ids = [...x.agents].sort((a, b) => a.startedAt - b.startedAt).map((a) => `${x.id}/${a.id}`);
    cast('user', ids);
    cast('user', ids, places, () => 0);
  }
  live.style.setProperty('--sync', `-${Date.now() % 60000}ms`); // keeps animations in step across redraws
  live.replaceChildren(
    ...(sessions.length ? sessions.map(sessionNode) : [h('p', { class: 'dim' }, 'No Claude sessions are running in this folder. Start one and it shows up here with every agent it spawns.')]));
  if (focused) {
    const box = live.querySelector(`.box[data-sid="${CSS.escape(focused)}"]`);
    ((active.matches('.closebox') && box?.querySelector('.closebox')) || box?.querySelector('.open') || box)?.focus();
  }
  if (build) live.querySelector(`[data-build="${CSS.escape(build)}"]`)?.focus();
  const { session, agent } = route(); // the box whose panel is open
  if (session) live.querySelector(`.box[data-sid="${CSS.escape(agent ? `${session.id}/${agent}` : session.id)}"]`)?.setAttribute('aria-current', 'true');
  queueMicrotask(decorate); // once the board is on the page, before it is painted
}
const banter = createBanter(live);
function decorate() { fitBuilds(); drawWhips(live); drawStaves(live); drawRails(live); drawLights(live); drawChart(live); drawStars(live); drawInk(live); drawYarn(live); drawTracks(live); drawRoads(live); banter.place(); }
new ResizeObserver(() => decorate()).observe($('#view')); // the boxes move when the board gets wider or narrower
new ResizeObserver(decorate).observe(live);

// ---------- notes: boxes on the board, edited in place ----------
const notes = h('div', { class: 'notes' });
const iconButton = (name, label, onclick, props = {}) =>
  h('button', { class: 'icon', title: label, 'aria-label': label, onclick, ...props }, icon(name));

function noteBox(p, n) {
  const el = h('article', { class: `box note${n.urgent ? ' urgent' : ''}`, 'data-keep': '' },
    h('div', { class: 'row' }, badge('pencil', 'Note'), h('strong', { class: 'grow' }, n.urgent ? 'Urgent' : 'Note'),
      iconButton('flag', n.urgent ? 'Not urgent any more' : 'Mark as urgent', act(() => api('PATCH', `/projects/${p.id}/notes/${n.id}`, { urgent: !n.urgent }))),
      copyButton(n.text, 'Copy note', 'icon'),
      iconButton('edit', 'Edit note', () => editNote(p, n, el)),
      iconButton('trash', 'Delete note', act(async () => {
        if (!await ask({ title: 'Delete this note?', text: n.text.length > 140 ? `${n.text.slice(0, 140)}…` : n.text, action: 'Delete note' })) return;
        await api('DELETE', `/projects/${p.id}/notes/${n.id}`);
      }))),
    h('div', { class: 'text' }, n.text));
  return el;
}
// Replaces `el` with an editor, or adds a new one when there is no note yet. Leaving the box saves it.
function editNote(p, n, el) {
  const input = h('textarea', { rows: 5, value: n?.text || '', 'aria-label': 'Note text', placeholder: 'Write a note' });
  let closed = false;
  let saving = Promise.resolve();
  const store = () => (saving = saving.catch(() => {}).then(async () => {
    const value = input.value.trim();
    if (!value || value === n?.text) return;
    n = n ? await api('PATCH', `/projects/${p.id}/notes/${n.id}`, { text: value })
      : await api('POST', `/projects/${p.id}/notes`, { text: value });
  }));
  const close = () => {
    closed = true;
    if (n) editor.replaceWith(noteBox(p, n)); else editor.remove();
  };
  const finish = async () => {
    if (closed) return;
    try { await store(); } catch (e) { return toast(`Note not saved: ${e.message}`); }
    if (closed) return;
    close();
    refresh(true).catch(() => {}); // forced: while the editor was there, a redraw left the notes as they were
  };
  input.addEventListener('blur', () => {
    // Switching to another window also blurs: save, but keep the editor open.
    if (document.activeElement === input) return store().catch((e) => toast(`Note not saved: ${e.message}`));
    if (!pressed) return finish();
    // Clicked away: save now, but close after the click, as that moves the notes below and the click would miss them.
    store().catch(() => {}); // finish tries again, and says so when it fails
    const release = new AbortController();
    for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => { release.abort(); setTimeout(finish); }, { capture: true, signal: release.signal });
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) finish();
  });
  // A click on the box around the text is not a click away: the text keeps the focus.
  const editor = h('article', { class: `box note editing${n?.urgent ? ' urgent' : ''}`, 'data-keep': '', onmousedown: (e) => { if (e.target !== input) e.preventDefault(); } },
    h('div', { class: 'row' }, badge('pencil', 'Note'), h('strong', { class: 'grow' }, n ? 'Edit note' : 'Add note'),
      h('button', { class: 'primary small', onclick: finish }, 'Save')),
    input,
    h('div', { class: 'dim small' }, 'Saves when you click away. Esc cancels.'));
  if (el) el.replaceWith(editor); else notes.prepend(editor);
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);
}

// The building site: the tokens a project uses lay the stones (stones.js).
const lastStones = new Map();
function site(p) {
  const n = p.stones || 0;
  const fresh = lastStones.has(p.id) && n > lastStones.get(p.id);
  if (p.stones != null) lastStones.set(p.id, n);
  const { unit, label, counting, count, finished, rule, scene } = art();
  const hide = () => { // the arrow in the toolbar brings it back, and does the same for the keyboard
    if (banner && !(route().panel && !narrow.matches) && getSelection().isCollapsed) $('.bannerpick')?.click(); // with a panel open, a click here closes that
  };
  return h('section', { class: 'site', 'aria-label': label, title: 'Click to hide the banner', onclick: hide }, scene(n, fresh), p.stones == null ? h('p', {}, h('strong', {}, counting))
    : h('p', { title: `${rule}\nThis one has ${n % unit}, so ${unit - (n % unit)} to go.` }, h('strong', {}, count(n)), finished(Math.floor(n / unit))));
}

function renderBoard(p) {
  renderLive(p);
  notes.replaceChildren(...[...p.notes].reverse().map((n) => noteBox(p, n)));
  $('#view').replaceChildren(
    ...(art() && (banner || sliding) ? [site(p)] : []),
    toolbar(p),
    h('div', { class: 'canvas' }, live, notes));
  if ($('#view > .site')) slide($('#view > .site'));
}

// ---------- terminals: one kept open per session or project terminal visited ----------
const terms = new Map();
function connect(t) {
  const ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/term/${t.id}`);
  t.ws = ws;
  ws.binaryType = 'arraybuffer';
  ws.onopen = () => { t.term.reset(); resize(t); };
  ws.onmessage = (e) => t.term.write(typeof e.data === 'string' ? e.data : new Uint8Array(e.data));
  ws.onclose = () => { // server restarted or session ended; retry while the session still exists
    if (terms.get(t.id) === t) setTimeout(() => terms.get(t.id) === t && connect(t), 1500);
  };
}
const sendTo = (t, msg) => t.ws?.readyState === 1 && t.ws.send(JSON.stringify(msg));
function resize(t) {
  if (t.el.hidden || !t.el.clientWidth) return;
  t.fit.fit();
  sendTo(t, { resize: [t.term.cols, t.term.rows] });
}
function makeTerm(id) {
  const el = h('div');
  const term = new Terminal({
    fontFamily: getComputedStyle(root).getPropertyValue('--terminal').trim(), fontSize: 14, cursorBlink: true,
    theme: termTheme(),
  });
  const t = { id, el, term, fit: new FitAddon() };
  term.loadAddon(t.fit);
  term.loadAddon(new WebLinksAddon());
  term.onData((input) => sendTo(t, { input }));
  // tmux sends copied text as OSC 52; pass it on to the system clipboard.
  term.parser.registerOscHandler(52, (payload) => {
    const b64 = payload.split(';')[1];
    if (b64 && b64 !== '?') {
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      navigator.clipboard?.writeText(new TextDecoder().decode(bytes)).catch(() => {});
    }
    return true;
  });
  term.attachCustomKeyEventHandler((e) => {
    if (e.key === 'Enter' && e.shiftKey) { // newline in Claude's prompt
      if (e.type === 'keydown') { e.preventDefault(); sendTo(t, { input: '\x1b\r' }); }
      return false;
    }
    if (e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'v') return false; // let the browser paste
    if (e.ctrlKey && e.key === 'c' && term.hasSelection()) {
      if (e.type === 'keydown') { navigator.clipboard?.writeText(term.getSelection()); term.clearSelection(); }
      return false;
    }
    return true;
  });
  terms.set(id, t);
  return t;
}
// The search box sits between two parts that are redrawn, so it keeps its text and focus.
const barStart = h('div', { class: 'part start' });
const barEnd = h('div', { class: 'part end' });
const termBar = h('div', { class: 'termbar' }, barStart, barEnd);
const barTitle = (title, hint, ...tags) => h('div', { class: 'titles' }, h('strong', { class: 'clip', title: hint }, title), h('div', { class: 'under' }, tags, tokenBar));
const termBox = h('div', { class: 'termbox' });
$('#terms').append(termBox);
new ResizeObserver(() => { if (!root.classList.contains('resizing')) for (const t of terms.values()) resize(t); }).observe(termBox); // after a drag, once

let shown = null;
function renderTerm(s) {
  let t = terms.get(s.id);
  const fresh = !t;
  if (fresh) { t = makeTerm(s.id); termBox.append(t.el); }
  for (const o of terms.values()) o.el.hidden = o !== t;
  if (fresh) { t.term.open(t.el); connect(t); }
  if (shown !== s.id) { shown = s.id; requestAnimationFrame(() => { resize(t); t.term.focus(); }); }
}

// ---------- session panel, over the right half of the board: chat, or the terminal in its place ----------
let diffs = localStorage.getItem('diffs') !== 'off'; // whether edits in the chat show what they changed
const chat = createChat({ h, api, toast, act, ask, refresh: (f) => refresh(f), go, showTerminal: (on) => showTerminal(on), diffs: () => diffs, onAgent: (a) => drawAgentBar(a) });
const page = h('section', { id: 'session', 'aria-label': 'Session', inert: true });
const narrow = matchMedia('(max-width: 1000px)'); // too narrow for two halves: the panel covers the board
narrow.addEventListener('change', () => render());
const panes = h('div', { class: 'panes' }, chat.el);
$('#terms').before(page);
barStart.after(chat.search);
page.append(termBar, panes);
let gitAbout = null;
const gitPanel = createGit({ h, api, ago, plural, onAbout: (a) => { gitAbout = a; const r = route(); if (r.git) drawGitBar(r.project); } });
page.append(gitPanel.el);
function drawGitBar(p) {
  const a = gitAbout?.project.id === p.id ? gitAbout : null;
  const place = a && (a.branch || (a.head ? `not on a branch, at ${a.head.slice(0, 7)}` : 'no commits yet'));
  const sig = JSON.stringify(['git', p.id, p.name, place, a?.changes, gitPanel.all()]);
  if (termBar.dataset.sig === sig) return;
  termBar.dataset.sig = sig;
  const view = (on, label, title) => h('button', { 'aria-pressed': String(gitPanel.all() === on), title, onclick: () => { gitPanel.setAll(on); drawGitBar(p); } }, label);
  barStart.replaceChildren(h('div', { class: 'titles' }, h('strong', { class: 'clip' }, `Git: ${p.name}`),
    h('div', { class: 'under' }, place && h('span', { class: 'clip', title: place }, place), a && h('span', { class: 'dim' }, a.changes ? plural(a.changes, 'uncommitted change') : 'nothing to commit'))));
  barEnd.replaceChildren(h('div', { class: 'switch', role: 'group', 'aria-label': 'Which commits' }, view(true, 'All branches', 'Every branch, remote and tag'), view(false, 'Current', 'Only the history of what is checked out')),
    closePanel({ projectId: p.id }));
}
function renderGit(p) {
  viewed = null;
  shown = null;
  chat.show(null);
  drawGitBar(p);
  gitPanel.show(p);
}
const filePanel = createFiles({ h, api });
page.append(filePanel.el);
function renderFiles(p) {
  viewed = null;
  shown = null;
  chat.show(null);
  const sig = JSON.stringify(['files', p.id, p.name, p.path]);
  if (termBar.dataset.sig !== sig) {
    termBar.dataset.sig = sig;
    barStart.replaceChildren(h('div', { class: 'titles' }, h('strong', { class: 'clip' }, `Files: ${p.name}`), h('div', { class: 'under' }, h('span', { class: 'clip dim', title: p.path }, p.path))));
    barEnd.replaceChildren(closePanel({ projectId: p.id }, 'Close'));
  }
  filePanel.show(p);
}
const toolPanel = createToolbox({ h, api, plural });
page.append(toolPanel.el);
function renderTools(p) {
  viewed = null;
  shown = null;
  chat.show(null);
  const sig = JSON.stringify(['skills', p.id, p.name]);
  if (termBar.dataset.sig !== sig) {
    termBar.dataset.sig = sig;
    barStart.replaceChildren(h('div', { class: 'titles' }, h('strong', { class: 'clip' }, `Skills: ${p.name}`), h('div', { class: 'under' }, h('span', { class: 'clip dim' }, 'What Claude can use in this folder'))));
    barEnd.replaceChildren(closePanel({ projectId: p.id }, 'Close'));
  }
  toolPanel.show(p);
}
const statusPanel = createStatus({ h, api, plural });
page.append(statusPanel.el);
function renderStatus(p) {
  viewed = null;
  shown = null;
  chat.show(null);
  const sig = JSON.stringify(['status', p.id, p.name]);
  if (termBar.dataset.sig !== sig) {
    termBar.dataset.sig = sig;
    barStart.replaceChildren(h('div', { class: 'titles' }, h('strong', { class: 'clip' }, `Status: ${p.name}`), h('div', { class: 'under' }, h('span', { class: 'clip dim' }, 'Milestones and features of YADS'))));
    barEnd.replaceChildren(closePanel({ projectId: p.id }, 'Close'));
  }
  statusPanel.show(p);
}
/** The project's own terminal. It has no chat, so the terminal fills the panel. */
function renderShell(p) {
  viewed = null;
  chat.show(null);
  const sig = JSON.stringify(['terminal', p.id, p.name, p.path]);
  if (termBar.dataset.sig !== sig) {
    termBar.dataset.sig = sig;
    barStart.replaceChildren(h('div', { class: 'titles' }, h('strong', { class: 'clip' }, `Terminal: ${p.name}`), h('div', { class: 'under' }, h('span', { class: 'clip dim', title: p.path }, p.path))));
    barEnd.replaceChildren(h('button', { class: 'stop', onclick: () => endShell(p) }, 'End terminal'), closePanel({ projectId: p.id }, 'Close. The terminal keeps running'));
  }
  panes.classList.add('terminal');
  $('#terms').hidden = false;
  renderTerm({ id: `t-${p.id}` });
}
panes.append($('#terms'));
let terminalOpen = true; // a session opens with its terminal, an agent with its own chat. Switching lasts until something else is opened
let openedAt = null;
const hasTerminal = (s) => !s.external && !s.demo;
function showTerminal(on) { if (on && route().session?.demo) return toast('The demo has no real terminal'); terminalOpen = on; render(); }
function showDiffs(on) {
  diffs = on;
  localStorage.setItem('diffs', on ? 'on' : 'off');
  render();
  chat.redraw();
}
const diffsButton = () => h('button', { class: 'toggle', 'aria-pressed': String(diffs), title: diffs ? 'On: changed lines are shown in the chat. Click to hide them' : 'Off: click to show changed lines in the chat', onclick: () => showDiffs(!diffs) }, 'Diffs');
const tokenBar = h('span', { class: 'small row' });
const drawTokens = (s) => tokenBar.replaceChildren(...[tokenTag(s.tokens), agentTokenTag(s.agentTokens)].filter(Boolean));
// An agent's conversation, read only. The chat loads its details, so finished agents open too.
let viewed = null;
function drawAgentBar(a) {
  if (a !== viewed || !route().agent) return;
  drawTokens(a);
  const sig = JSON.stringify([a.id, a.state, a.title, a.parentTitle]);
  if (termBar.dataset.sig === sig) return;
  termBar.dataset.sig = sig;
  barStart.replaceChildren(barTitle(a.title, `${a.title}, agent of ${a.parentTitle}`, a.state && h('span', { class: `state ${a.state}` }, stateMark(a.state), AGENT_STATE[a.state])));
  const s = route().session;
  barEnd.replaceChildren(...(hasTerminal(s) ? [h('button', { title: 'The terminal of the session this agent runs in', onclick: () => showTerminal(true) }, 'Show session terminal')] : []), closePanel(a));
}
function renderAgent(s, aid) {
  const id = `${s.id}/agents/${aid}`;
  const known = s.agents?.find((x) => x.id === aid);
  if (viewed?.id !== id) viewed = { title: 'Agent', ...known, id, agent: true, external: true, projectId: s.projectId, parentId: s.id };
  viewed.parentTitle = s.title;
  panes.classList.remove('terminal');
  $('#terms').hidden = true;
  shown = null;
  drawAgentBar(viewed);
  chat.show(viewed);
}
/** A session. With `agent`, the terminal of its session was asked for from the agent's chat, as an agent has none of its own. */
function renderSession(s, agent) {
  viewed = null;
  delete termBar.dataset.sig;
  drawTokens(s);
  const terminal = terminalOpen && hasTerminal(s);
  barStart.replaceChildren(barTitle(s.title, s.title, stateTag(s), s.remote && remoteTag()));
  barEnd.replaceChildren(
    ...(terminal ? [] : [diffsButton()]), // the terminal shows them its own way
    ...(s.external ? [] : [
      h('button', { onclick: () => showTerminal(!terminalOpen) }, !terminal ? 'Show terminal' : agent ? 'Show agent chat' : 'Show chat'),
      h('button', { class: 'stop', onclick: () => stop(s) }, 'Stop session')]),
    closePanel(s));
  panes.classList.toggle('terminal', terminal);
  $('#terms').hidden = !terminal;
  if (terminal) renderTerm(s); else shown = null;
  chat.show(s);
}

// Dragging the panel's left edge sets its width, kept as a share of the window for next time.
const HALF = 0.5;
const grip = h('div', { class: 'grip-edge', role: 'separator', tabindex: 0, 'aria-orientation': 'vertical', 'aria-label': 'Panel width', title: 'Drag to resize. Double-click for half the window' });
page.prepend(grip);
let share = HALF;
function setShare(value, save) {
  const w = innerWidth;
  share = Math.min(Math.max(value, 380 / w), Math.max(HALF, 1 - 60 / w)); // always wide enough to use, and never hiding the whole board
  page.style.setProperty('--share', `${(share * 100).toFixed(2)}%`);
  grip.setAttribute('aria-valuenow', Math.round(share * 100));
  if (save) localStorage.setItem('panel', share.toFixed(4));
}
const savedShare = () => Number(localStorage.getItem('panel')) || HALF;
setShare(savedShare());
addEventListener('resize', () => setShare(savedShare()));
grip.addEventListener('pointerdown', (e) => {
  if (e.button) return;
  e.preventDefault();
  grip.setPointerCapture(e.pointerId);
  const off = e.clientX - page.getBoundingClientRect().left; // the edge stays under the pointer where it was grabbed
  root.classList.add('resizing');
  const move = (m) => setShare((innerWidth - m.clientX + off) / innerWidth);
  grip.addEventListener('pointermove', move);
  grip.addEventListener('lostpointercapture', () => {
    grip.removeEventListener('pointermove', move);
    root.classList.remove('resizing');
    setShare(share, true);
    for (const t of terms.values()) resize(t);
  }, { once: true });
});
grip.addEventListener('dblclick', () => setShare(HALF, true));
grip.addEventListener('keydown', (e) => {
  const step = { ArrowLeft: 0.02, ArrowRight: -0.02 }[e.key];
  if (!step) return;
  e.preventDefault();
  setShare(share + step, true);
});

// Clicking outside the panel closes it, unless that click opens another chat or is on something with data-keep, such as a note.
let pressedAt = null; // { outside, hash } when the button went down, so selecting text out of the chat does not count
const isOutside = (e) => !e.composedPath().some((n) => n === page || n.matches?.('dialog, [popover], #bar button, [data-keep]'));
addEventListener('pointerdown', (e) => { pressedAt = { outside: isOutside(e), hash: location.hash }; }, true);
addEventListener('click', (e) => {
  const from = pressedAt;
  pressedAt = null;
  const { project, panel } = route();
  // A changed address means the click already led somewhere: another chat or another project.
  if (!panel || !from?.outside || !isOutside(e) || location.hash !== from.hash || narrow.matches) return;
  go(project.id);
});

// The panel slides over the board, which stays as it is underneath.
let emptied;
function slidePanel(on) {
  if (page.classList.contains('open') === on) return;
  clearTimeout(emptied);
  page.classList.toggle('open', on);
  page.inert = !on;
  // It keeps its content until it is out of sight.
  if (!on) emptied = setTimeout(() => { shown = null; viewed = null; delete termBar.dataset.sig; chat.show(null); gitPanel.show(null); filePanel.show(null); toolPanel.show(null); statusPanel.show(null); }, 300);
}

// ---------- render & refresh ----------
let boardOf = null;
function render() {
  if (!loaded) return;
  const { project, session, agent, git, files, tools, status, shell, panel } = route();
  for (const t of [...terms.values()]) { // drop terminals whose session ended
    if (!data.sessions.some((s) => s.id === t.id) && !data.projects.some((p) => p.terminal && t.id === `t-${p.id}`)) { terms.delete(t.id); t.ws?.close(); t.term.dispose(); t.el.remove(); }
  }
  renderBar(project);
  slidePanel(panel);
  if (panel) { // what it shows; while it slides out it keeps showing the same
    page.classList.toggle('showgit', git);
    page.classList.toggle('showfiles', files);
    page.classList.toggle('showtools', tools);
    page.classList.toggle('showstatus', status);
    gitPanel.el.hidden = !git;
    filePanel.el.hidden = !files;
    toolPanel.el.hidden = !tools;
    statusPanel.el.hidden = !status;
    page.setAttribute('aria-label', git ? 'Git' : files ? 'Files' : tools ? 'Skills' : status ? 'Status' : shell ? 'Terminal' : 'Session');
    if (!git) gitPanel.show(null);
    if (!files) filePanel.show(null);
    if (!tools) toolPanel.show(null);
    if (!status) statusPanel.show(null);
  }
  $('#view').inert = panel && narrow.matches; // fully covered
  if (project) {
    $('#head').replaceChildren(h('h1', { class: 'unseen' }, project.name)); // the dropdown shows it; this is for screen readers
    // A note being written stays put; only the boxes around it are redrawn.
    if (boardOf === project.id && notes.isConnected && notes.querySelector('.editing')) renderLive(project); else renderBoard(project);
    boardOf = project.id;
    if (git) renderGit(project);
    if (files) renderFiles(project);
    if (tools) renderTools(project);
    if (status) renderStatus(project);
    if (shell) renderShell(project);
    if (openedAt !== location.hash) { openedAt = location.hash; terminalOpen = !agent; }
    if (panel) page.classList.toggle('agentterm', !!agent && !(terminalOpen && hasTerminal(session)));
    if (session) { if (agent && !(terminalOpen && hasTerminal(session))) renderAgent(session, agent); else renderSession(session, agent); }
  } else renderOverview();
  renderStrip();
  const needs = data.sessions.filter((s) => s.state === 'needs' && !s.demo).length;
  document.title = `${needs ? `(${needs}) ` : ''}${project ? project.name + ' - ' : ''}Agents Spy`;
}

// Don't redraw under the user while they type, drag, or have a menu open.
let pressed = false; // redrawing between press and release would swallow the click
addEventListener('pointerdown', () => { pressed = true; }, true);
for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => setTimeout(() => { pressed = false; }), true);
const busy = () => pressed || $('.dropdown:popover-open') || document.activeElement?.matches('#view input, #view textarea');

let last = '';
let lastLive = '';
let offline = false;
async function refresh(force) {
  let next;
  try { next = withDemo(await api('GET', '/state')); } catch (e) {
    if (!offline && !restarting) toast('Lost connection to the Agents Spy server. Retrying.');
    offline = true;
    if (force) throw e;
    return;
  }
  offline = false;
  // Activity changes constantly, so it redraws only the live map; everything else redraws on real changes.
  const minute = Math.floor(Date.now() / 60000);
  const json = JSON.stringify([minute, next], (k, v) => (['activity', 'message', 'agents', 'tokens', 'agentTokens', 'waitingFor', 'implementing'].includes(k) ? undefined : v));
  const liveJson = JSON.stringify([minute, next.sessions]);
  data = next;
  loaded = true;
  ringFor(data.sessions);
  if (force || (json !== last && !busy())) {
    last = json;
    lastLive = liveJson;
    return render();
  }
  if (liveJson === lastLive || pressed) return;
  lastLive = liveJson;
  renderStrip();
  const { project, session, agent } = route();
  if (project && live.isConnected) renderLive(project);
  if (session && !agent) { drawTokens(session); chat.show(session); }
}
addEventListener('hashchange', render);
let timer;
let ticker = new Worker('/tick.js'); // keeps time in a background tab too
const later = () => { clearTimeout(timer); timer = setTimeout(poll, 1500); };
ticker.onmessage = () => poll();
ticker.onerror = () => { ticker = null; later(); };
async function poll() {
  await refresh().catch(() => {});
  if (ticker) ticker.postMessage(1500); else later();
}
poll();
