// Artwork for the Neon Grid look: a city made of light, on black glass. The session is the architect, its agents are the programs
// that work there, and the tokens a project uses light up buildings. New class names start with ne-, as all stylesheets are loaded.
// A line glows because a wide, faint one lies under it (glowing): blurred shadows would be slow on so many moving things.
import { LAYOUTS, el, gradient, placeOf, standing, turn, widthOf } from '/egypt.js';
import { EYE, HEAD, carryBubbles, f1, group, part, person, pick, still } from '/orchestra.js';

const UNIT = 42; // lines of light for one building
const circle = (cls, cx, cy, r) => el('circle', { class: cls, cx, cy, r });
const rect = (cls, x, y, width, height, rx = 0) => el('rect', { class: cls, x, y, width, height, rx });
const line = (cls, d, width) => part(`ne-line ${cls}`, d, { 'stroke-width': width });
const glowing = (cls, d, width) => [line(`${cls} ne-aura`, d, width * 3.6), line(cls, d, width)];

// ---------- portraits, in profile ----------
const cube = (x, y, r) => { // a cube of light, drawn from its corners
  const [w, h] = [r * 0.87, r / 2];
  return `M${x} ${y - r}L${f1(x + w)} ${y - h}V${y + h}L${x} ${y + r}L${f1(x - w)} ${y + h}V${y - h}ZM${f1(x - w)} ${y - h}L${x} ${y}L${f1(x + w)} ${y - h}M${x} ${y}V${y + r}`;
};
const BOSSES = [
  () => [ // the architect: a silver bob cut with a ruler, a bar of light for glasses, and a coat with a collar like a wall
    part('ne-suit', 'M-2 40C-1 35 4 32 11 30L27 30.5C34 32 37 35 38 40Z'), part('skin tone-1', HEAD),
    part('ne-silver', 'M29.500 12.500L28.500 6L23.500 2.500L15.500 2.500L9.500 7L7 21.500L16.500 23.500L18 18V13L24 12Z'), line('ne-l-seam', 'M13 7L10.500 20M18 5.500L15 11L14 21M25.500 5L21 8.500', 0.9),
    part('ne-suit-lit', 'M8 34L9.500 22.500L17 28.500L23.500 32L28.500 27L31.500 33.500L24 38.500Z'), ...glowing('ne-l-lit', 'M9.500 23L17 28.800L23.500 32.300L28.500 27.300', 1.200),
    ...glowing('ne-l-lit', 'M4 40V35.500L8 34M34 40V36L31 33.500', 1.200), part('ink', 'M26.300 24.300L29.600 23.800'),
    part('ne-bar', 'M16 15.300L30.300 14.800L30.800 18.900L16 19.600Z'), line('ne-l-white', 'M18 16.800L29 16.400', 1),
    group({ class: 'ne-plan' }, ...glowing('ne-l-lit', cube(37.500, 9, 6.500), 1.100))],
];
// The programs: a suit with lines of light, and a tool of their own.
const suit = (cls) => [part('ne-suit', 'M1 40C3 34.500 9.500 32 16 31L23.500 31C29.500 32 34.500 35 36 40Z'), ...glowing(cls, 'M6 40V36.500L13 33.500L20 37L27 33.500L32 36.500V40', 1.200)];
const WORKERS = [
  { light: 'ne-l-lit', // the welder: mask pushed up, and a torch
    hat: () => [part('ne-plate', 'M13 9L16 1.500L26 -3L32.500 3.500L29 10.500L20 9.500Z'), part('ne-glass', 'M23.500 1.500L28 -.300L30.500 2.500L27.500 6L23 5Z'), line('ne-l-steel', 'M12 13L16.500 8.500', 2)],
    tool: () => [line('ne-l-steel', 'M32 40L36 27', 3.400), line('ne-l-steel', 'M36 27L41 22', 2), group({ class: 'ne-spark' }, ...glowing('ne-l-lit', 'M42 13V17M49 20H45M47 15L44.500 17.500M37 15L39.500 17.500', 1.500), circle('ne-white', 42, 20.500, 2.300))] },
  { light: 'ne-l-mint', // the courier: a helmet with a fin, and a parcel of data
    hat: () => [part('ne-shell', 'M11.500 16.500C8 7 13 .500 20.500 .500C27 .500 30.500 6 29.800 12L23 11.300L19.500 17Z'), part('ne-fin', 'M9.500 9L1 1.500L14 1.800L21 .500C15 2 12 5 9.500 9Z'), ...glowing('ne-l-mint', 'M13 12C13.500 6.500 17 4 22 4', 1.200)],
    tool: () => [part('ne-parcel', 'M31 20L39 16.500L47 20V31L39 35L31 31Z'), ...glowing('ne-l-mint', 'M31 20L39 23.500L47 20M39 23.500V35M31 20L39 16.500L47 20V31L39 35L31 31Z', 1.100)] },
];
const program = (state, look) => {
  const { light, hat, tool } = WORKERS[look % WORKERS.length];
  const { skin, hair, face } = person(look);
  return [...suit(light), part(skin, HEAD), ...hair, ...hat(), ...face, ...(state === 'done'
    ? [part('ink', 'M23.500 18.300C24.600 16.800 26.500 16.800 27.500 18.200M25.500 23C26.500 24.600 28 24.500 29.200 23.500'), ...glowing(light, 'M33.500 28.500L38 33L46.500 22', 2.200)] // a tick of light
    : state === 'quiet' ? [part('ink', 'M23.500 17.700C24.600 19.200 26.500 19.200 27.500 18M27.500 23.900L29.200 24')]
      : [part('inkfill', EYE), part('ink', 'M23.300 15.600L27.500 15.700M26.500 23.800C27.500 24.500 28.500 24.400 29.300 23.800'), ...tool()])];
};
function figure(role, state, look = 0) {
  const bust = (cls, box, ...kids) => el('svg', { viewBox: box, class: `bust ${cls}`, 'aria-hidden': 'true' }, ...kids);
  if (role === 'boss') return bust('ne-boss', '-2 -6 48 46', ...BOSSES[look % BOSSES.length]());
  const shown = ['done', 'quiet'].includes(state) ? state : 'working';
  return bust(`ne-program ne-${shown}`, '-8 -6 48 46', group({ transform: 'translate(40 0) scale(-1 1)' }, ...program(shown, look)), ...(shown === 'quiet' ? [part('zed', 'M-4 12H2L-4 19H2')] : []));
}

// ---------- status ----------
const icon = (box, cls, ...kids) => el('svg', { viewBox: box, class: `mark ${cls}`, 'aria-hidden': 'true' }, ...kids);
const mark = (state) => ({
  // A disc of light, turning.
  working: () => icon('0 0 24 24', 'ne-disc', circle('ne-ring', 12, 12, 9), part('ne-arc', 'M12 3A9 9 0 0 1 21 12M12 21A9 9 0 0 1 3 12'), circle('ne-hub', 12, 12, 3.200)),
  // Insert coin to continue.
  needs: () => icon('0 0 24 24', 'ne-coin', rect('ne-slot-plate', 11.500, 2, 11, 20, 2), part('ne-slot', 'M17 6V18'), circle('ne-money', 5.800, 12, 5)),
  // Switched off, ready for the next thing.
  idle: () => icon('0 0 24 24', 'ne-power', part('ne-arc', 'M7.500 5.500A8.500 8.500 0 1 0 16.500 5.500M12 2.500V11.500')),
})[state]?.();

// The ornament in the header line: a chip, with a line of light on both sides.
const ornament = () => el('svg', { viewBox: '0 0 120 20', class: 'winged ne-chip', 'aria-hidden': 'true' },
  ...glowing('ne-l-now', 'M0 10H16L22 4H38L44 10H50M120 10H104L98 16H82L76 10H70', 1.200), circle('ne-now', 22, 4, 2), circle('ne-now', 98, 16, 2),
  ...glowing('ne-l-now', 'M60 1L69 10L60 19L51 10Z', 1.400), part('ne-now', 'M60 6L64 10L60 14L56 10Z'));

// ---------- buildings ----------
// Each one is drawn on 100 units of width, from the ground (0) up to about -60.
const BUILDINGS = [
  { plan: 'M22 0V-34H32V-48H44V-60H56V-48H68V-34H78V0Z', // a data tower
    draw: () => [part('ne-wall', 'M22 0V-34H32V-48H44V-60H56V-48H68V-34H78V0Z'), part('ne-side', 'M56 0V-60V-48H68V-34H78V0Z'), line('ne-l-cool', 'M28 -28H72M28 -22H72M28 -16H72M28 -10H72M38 -42H62M38 -37H62', 1),
      ...glowing('ne-l-lit', 'M22 0V-34H32V-48H44V-60H56V-48H68V-34H78V0M50 -52V-6', 1.100)] },
  { plan: 'M10 0V-30L20 -40H36V-56H64V-40H80L90 -30V0Z', // the arcade
    draw: () => [part('ne-wall', 'M10 0V-30L20 -40H80L90 -30V0Z'), rect('ne-side', 36, -56, 28, 17), rect('ne-dark', 40, -20, 20, 20), ...glowing('ne-l-mint', 'M46 -52.500V-42.500L55 -47.500Z', 1.300),
      line('ne-l-cool', 'M17 -22H33V-6H17ZM67 -22H83V-6H67ZM50 -20V0', 1), ...glowing('ne-l-lit', 'M10 0V-30L20 -40H36V-56H64V-40H80L90 -30V0M10 -30H90M40 0V-20H60V0', 1.100)] },
  { plan: 'M4 0V-16L14 -34H86L96 -16V0Z', // the arena
    draw: () => [part('ne-wall', 'M4 0V-16L14 -34H86L96 -16V0Z'), part('ne-dark', 'M20 -30H80L86 -19H14Z'), line('ne-l-cool', 'M4 -11H96M4 -6H96M26 -19L31 -30M42 -19L44 -30M58 -19L56 -30M74 -19L69 -30', 1),
      ...glowing('ne-l-lit', 'M4 0V-16L14 -34H86L96 -16V0M14 -19H86', 1.100), ...glowing('ne-l-mint', 'M14 -34L8 -52M86 -34L92 -52M4 -52H12M88 -52H96', 1.100)] },
  { plan: 'M2 -9V-14H22V-58H30V-14H70V-58H78V-14H98V-9H78V0H70V-9H30V0H22V-9Z', // a bridge
    draw: () => [part('ne-wall', 'M22 0V-58H30V0ZM70 0V-58H78V0Z'), rect('ne-side', 2, -14, 96, 5), line('ne-l-cool', 'M26 -56L6 -14M26 -46L13 -14M26 -56L46 -14M26 -46L38 -14M74 -56L54 -14M74 -46L62 -14M74 -56L94 -14M74 -46L87 -14', 0.9),
      ...glowing('ne-l-lit', 'M2 -14H98M22 0V-58H30V0M70 0V-58H78V0', 1.100)] },
];
const at = (cx, w, y) => `translate(${(cx - w / 2).toFixed(1)} ${y}) scale(${(w / 100).toFixed(4)})`;
const building = (cx, w, y, number) => group({ class: 'ne-building', transform: at(cx, w, y) }, ...BUILDINGS[turn(number, BUILDINGS.length)].draw());
let clips = 0;
// Lit from the ground up as far as its lines reach, over an outline of the whole.
function rising(cx, w, y, count, number, fresh) {
  const h = w * 0.62;
  const id = `lit-${++clips}`;
  const level = el('rect', { x: cx - w / 2, y: y - (h * count) / UNIT, width: w, height: (h * count) / UNIT });
  if (fresh) { level.setAttribute('class', 'rise'); level.style.setProperty('--step', `${h / UNIT}px`); }
  return [group({ class: 'ne-building', transform: at(cx, w, y) }, part('plan', BUILDINGS[turn(number, BUILDINGS.length)].plan)), el('clipPath', { id }, level), group({ 'clip-path': `url(#${id})` }, building(cx, w, y, number))];
}
function mini(total) {
  const now = total % UNIT || (total ? UNIT : 0);
  return el('svg', { viewBox: '0 0 80 50', class: 'mini', 'aria-hidden': 'true' }, ...rising(40, 78, 49, now, Math.max(0, Math.ceil(total / UNIT) - 1)));
}

// ---------- the city, at night ----------
const since = (ms, shift = 0) => `animation-delay: -${Math.round((Date.now() + shift) % ms)}ms`; // where an animation is by now, as the banner is drawn again and again
const SKYLINE = Array.from({ length: 34 }, (_, i) => [i * 48, 26 + ((i * 37) % 11) * 5 + (i % 4) * 6]); // x and height of the blocks far away
const [HORIZON, FRONT, EYEPOINT] = [204, 260, 1040];
function scene(total, fresh) {
  const done = Math.floor(total / UNIT);
  const far = standing(done).map((number, i) => ({ number, i, w: widthOf(i) })).sort((a, b) => a.w - b.w).map(({ number, i, w }) => {
    const node = group({ class: 'far' }, building(0, w, 0, number));
    LAYOUTS.forEach((l, k) => node.style.setProperty(`--x${k}`, `${placeOf(k, i).x}px`));
    node.style.setProperty('--y', `${(206 + w / 27).toFixed(1)}px`);
    return node;
  });
  const small = (...kids) => group({ transform: 'translate(330 57.7) scale(.74)' }, ...kids);
  const lanes = Array.from({ length: 41 }, (_, i) => `M${EYEPOINT + (i - 20) * 42} ${HORIZON}L${EYEPOINT + (i - 20) * 190} ${FRONT}`).join('');
  const rows = [0, 3, 8, 16, 28, 45].map((y) => `M0 ${HORIZON + y}H1600`).join('');
  return el('svg', { viewBox: '0 62 1600 198', class: 'scene ne-city', preserveAspectRatio: 'xMaxYMax slice', 'aria-hidden': 'true' },
    el('defs', {}, gradient('ne-sky', {}, [0, 'ne-sky-a'], [1, 'ne-sky-b']), gradient('ne-calm', { x2: 1, y2: 0 }, [0, 'ne-calm-a'], [0.22, 'ne-calm-a'], [0.5, 'ne-calm-b'])),
    el('rect', { y: 62, width: 1600, height: 198, fill: 'url(#ne-sky)' }),
    part('ne-blocks', SKYLINE.map(([x, h]) => `M${x} ${HORIZON}V${HORIZON - h}H${x + 40}V${HORIZON}Z`).join('')),
    part('ne-tops', SKYLINE.filter((_, i) => i % 3 === 0).map(([x, h]) => `M${x} ${HORIZON - h}H${x + 40}`).join('')),
    ...[0, 1].map((k) => part('ne-traffic', `M-90 ${104 + k * 22}h60`, { style: since(k ? 23000 : 17000), class: `ne-traffic${k ? ' late' : ''}` })),
    el('rect', { class: 'ne-floor', y: HORIZON, width: 1600, height: 56 }), part('ne-grid', lanes + rows),
    el('rect', { y: 62, width: 1600, height: 198, fill: 'url(#ne-calm)' }), part('ne-horizon', `M0 ${HORIZON}H1600`),
    small(...far, ...rising(960, 270, 222, total % UNIT, done, fresh)));
}

// ---------- the rounds: the architect glides from program to program with sharp turns, and the programs move in small steps ----------
const between = ([a, b]) => a + Math.random() * (b - a);
const GLIDE = 85; // px a second, always the same
const VISIT = [2400, 4600]; // ms with a program
const rounds = new Map(); // session -> { route, start, rest, sid, shown }, so a redraw finds the boss where it was
const SIDE = 13; // px that it can go to the right
function visit(boss, now, passed) {
  const { sid, node, programs, low, high } = boss;
  if (still() || !boss.row) { rounds.delete(sid); return [0, 0]; }
  let r = rounds.get(sid);
  if (!r) rounds.set(sid, r = { route: [[0, 0]], start: now, rest: now + 900, sid: null, shown: [0, 0] });
  if (node.matches(':hover, :has(:focus-visible)')) { r.start += passed; r.rest += passed; return r.shown; } // waits, so that it can be clicked
  const go = (x, y, who) => { // out, along and in again: never diagonally
    const [x0, y0] = r.shown;
    const to = Math.min(high, Math.max(low, y));
    const back = Math.min(x0, x, 0);
    const route = [[x0, y0], [back, y0], [back, to], [x, to]];
    Object.assign(r, { route, sid: who, start: now, rest: now + (walked(route) / GLIDE) * 1000 + between(VISIT) });
  };
  if (!programs.length) { if (r.sid) go(0, 0, null); }
  else if (now >= r.rest || (r.sid && !programs.some((p) => p.sid === r.sid))) {
    const others = programs.filter((p) => p.sid !== r.sid);
    const next = others[Math.floor(Math.random() * others.length)] ?? programs[0];
    go(between([5, SIDE]), next.y + between([-6, 6]), next.sid);
  }
  return r.shown = along(r.route, ((now - r.start) / 1000) * GLIDE);
}
const walked = (pts) => pts.reduce((n, p, i) => (i ? n + Math.abs(p[0] - pts[i - 1][0]) + Math.abs(p[1] - pts[i - 1][1]) : 0), 0);
function along(pts, gone) { // the point after so many px; every stretch is level or upright
  for (let i = 1; i < pts.length; i++) {
    const [[x, y], [p, q]] = [pts[i - 1], pts[i]];
    const d = Math.abs(p - x) + Math.abs(q - y);
    if (d && gone < d) return [x + ((p - x) * gone) / d, y + ((q - y) * gone) / d];
    gone -= d;
  }
  return pts.at(-1);
}
// A program snaps from one point of a small grid to the next, one axis at a time. Follows from the clock.
const chance = (seed, k) => { const x = Math.sin((seed + 1) * 12.9898 + (k % 9973) * 78.233) * 43758.5453; return x - Math.floor(x); };
function step(now, sid) {
  const seed = pick(sid, 1000, 11);
  const beat = now / (620 + seed * 0.3) + seed / 1000;
  const k = Math.floor(beat);
  const t = Math.min(1, (beat - k) / 0.16);
  const spot = (n) => [0, 1].map((axis) => (Math.floor(chance(seed + axis * 0.37, Math.floor((n - axis) / 2)) * 3) - 1) * (axis ? 3 : 4));
  const [a, b] = [spot(k - 1), spot(k)];
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
const shares = new Map(); // program -> how much of its movement it makes
function move(now, passed) {
  for (const s of stage) {
    if (s.boss) s.own = s.at = visit(s, now, passed);
    else {
      const goal = !s.moves || still() || s.node.querySelector(':scope > .box').matches(':hover, :focus-visible') ? 0 : 1;
      const was = shares.get(s.sid) ?? goal;
      const share = was + Math.sign(goal - was) * Math.min(Math.abs(goal - was), passed / 300);
      shares.set(s.sid, share);
      s.own = share ? step(now, s.sid).map((v) => v * share) : [0, 0];
      s.at = s.parent ? [s.own[0] + s.parent.at[0], s.own[1] + s.parent.at[1]] : s.own; // agents of an agent move along with it
    }
    const [x, y] = s.own;
    s.node.style.translate = x || y ? `${x.toFixed(2)}px ${y.toFixed(2)}px` : '';
  }
  carryBubbles(stage);
}

// ---------- the light bikes: they race from the boss to whoever is at work, and leave a wall of light behind them ----------
const LAP = [3400, 1500]; // ms for one race, and how much longer it can take
const RACE = 0.6; // the share of a lap that the bike is on its way; the wall goes out after it
const WALL = [2.5, -7]; // px from the foot of the wall to its top
let stage = []; // who moves: { node, sid, at: [x, y] }, parents first
let fans = []; // the tracks from one box: { a, from, stacked, pin, runs: [{ b, to, working, ... }] }
let running = false;
let before = 0;
const bike = () => group({ class: 'ne-bike' }, part('ne-hull', 'M-11 0C-11 -6 -3 -8.500 3 -6.500L12 0L8 2.500H-8Z'), circle('ne-wheel', -7.500, 0, 4.300), circle('ne-wheel', 8, 0, 4.300), line('ne-l-white', 'M-3 -5.500L3 -5L8 -1.500', 1.200));
/** Draws the tracks of every session on the board. Needs the board to be on the page, as it measures the boxes. */
export function drawTracks(live) {
  live.querySelectorAll('.ne-tracks').forEach((s) => s.remove());
  stage = [];
  fans = [];
  if (!live.isConnected || document.documentElement.dataset.theme !== 'neon') return;
  for (const n of live.querySelectorAll('.box, .branch, .branch li')) { n.style.translate = ''; n.style.rotate = ''; } // measured at rest
  for (const tree of live.querySelectorAll('.tree')) {
    const session = tree.querySelector(':scope > .box.session');
    const o = tree.getBoundingClientRect();
    const r = session.getBoundingClientRect();
    const link = parseFloat(getComputedStyle(tree).getPropertyValue('--link-y')) || 34;
    const row = getComputedStyle(tree).flexDirection === 'row'; // where boxes are stacked (phones) nobody has room to move
    const boss = { node: session, sid: session.dataset.sid, boss: true, row, programs: [], low: Math.min(0, o.top - r.top), high: Math.max(0, o.bottom - r.bottom), at: [0, 0] };
    stage.push(boss);
    const known = new Map([[session, boss]]);
    const svg = el('svg', { class: 'ne-tracks', width: Math.ceil(o.width), height: Math.ceil(o.height), 'aria-hidden': 'true' });
    for (const list of tree.querySelectorAll('.branch')) { // every box that has agents of its own, parents first
      const owner = list.parentElement.querySelector(':scope > .box');
      const boxes = [...list.querySelectorAll(':scope > li > .box.agent')];
      if (!owner || !boxes.length) continue;
      for (const box of boxes) {
        const working = box.classList.contains('working');
        const one = { node: box.parentElement, sid: box.dataset.sid, moves: row && working, parent: owner === session ? null : known.get(owner), at: [0, 0] };
        known.set(box, one);
        stage.push(one);
        if (owner === session && working) boss.programs.push({ sid: one.sid, y: box.getBoundingClientRect().top - r.top });
      }
      svg.append(...tracks(o, owner, boxes, link, known));
    }
    if (svg.childElementCount) tree.append(svg);
  }
  before = Date.now();
  race(before, 0);
  if (stage.length && !running && !still()) { running = true; requestAnimationFrame(frame); }
}
function tracks(o, owner, boxes, link, known) {
  const from = owner.getBoundingClientRect();
  const rects = boxes.map((b) => b.getBoundingClientRect());
  const stacked = rects[0].left < from.right;
  const a = stacked ? { x: Math.max(from.left - o.left + 8, rects[0].left - o.left - 20), y: from.bottom - o.top + 4 }
    : { x: from.right - o.left + 5, y: from.top - o.top + (owner.classList.contains('session') ? from.height / 2 : link) };
  const fan = { a, from: known.get(owner), stacked, pin: rect('ne-port', -4, -4, 8, 8),
    runs: boxes.map((box, i) => ({ b: { x: rects[i].left - o.left - 5, y: rects[i].top - o.top + link }, to: known.get(box), working: box.classList.contains('working'), seed: pick(box.dataset.sid, 1000, 11),
      track: line('ne-track', 'M0 0', 1.500), wall: part('ne-wall-of-light', 'M0 0'), aura: line('ne-trail ne-aura', 'M0 0', 6), foot: line('ne-trail', 'M0 0', 2), top: line('ne-trail ne-top', 'M0 0', 1), bike: bike(), port: rect('ne-port', -3, -3, 6, 6) })) };
  fans.push(fan);
  return [...fan.runs.toSorted((p, q) => p.working - q.working).map((run) => group({ class: `ne-run${run.working ? ' working' : ''}` }, run.track, ...(run.working ? [run.aura, run.wall, run.foot, run.top] : []), run.port, ...(run.working ? [run.bike] : []))), fan.pin];
}
/** From the boss to a program with square corners. The farther away it is, the sooner the track turns, so that tracks do not cross. */
const route = (a, b, reach, stacked) => {
  if (stacked) return [[a.x, a.y], [a.x, b.y], [b.x, b.y]];
  const x = a.x + (b.x - a.x) * (0.7 - 0.42 * (Math.abs(b.y - a.y) / reach));
  return [[a.x, a.y], [x, a.y], [x, b.y], [b.x, b.y]];
};
function stretch(pts, from, to) { // the part of a route between two distances from its start
  const out = [along(pts, from)];
  let gone = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    gone += walked([pts[i - 1], pts[i]]);
    if (gone > from && gone < to) out.push(pts[i]);
  }
  return [...out, along(pts, to)];
}
const path = (pts) => `M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}`;
/** Puts everybody and the bikes where they belong at this moment. */
function race(now, passed) {
  move(now, passed);
  for (const { a, from, stacked, pin, runs } of fans) {
    const start = { x: a.x + from.at[0], y: a.y + from.at[1] };
    const ends = runs.map(({ b, to }) => ({ x: b.x + to.at[0], y: b.y + to.at[1] }));
    const reach = Math.max(60, ...ends.map((b) => Math.abs(b.y - start.y)));
    pin.setAttribute('transform', `translate(${f1(start.x)} ${f1(start.y)}) rotate(45)`);
    runs.forEach((run, i) => {
      const pts = route(start, ends[i], reach, stacked);
      run.track.setAttribute('d', path(pts));
      const lap = LAP[0] + (run.seed / 1000) * LAP[1];
      const t = still() ? RACE * 0.7 : ((now + run.seed * 7) % lap) / lap;
      const arrived = still() ? 0 : Math.max(0, 1 - Math.abs(t - RACE - 0.04) / 0.1); // a flash where the bike goes in
      run.port.setAttribute('transform', `translate(${f1(ends[i].x)} ${f1(ends[i].y)}) rotate(45) scale(${(1 + (run.working ? arrived * 0.8 : 0)).toFixed(2)})`);
      if (!run.working) return;
      const length = walked(pts);
      const head = length * Math.min(1, t / RACE);
      const tail = still() ? 0 : length * Math.min(1, Math.max(0, (t - 0.36) / RACE));
      const trail = stretch(pts, tail, Math.max(tail, head));
      const above = trail.map(([x, y]) => [x + WALL[0], y + WALL[1]]);
      run.foot.setAttribute('d', path(trail));
      run.aura.setAttribute('d', path(trail));
      run.top.setAttribute('d', path(above));
      run.wall.setAttribute('d', trail.slice(1).map((p, k) => `${path([trail[k], p, above[k + 1], above[k]])}Z`).join(''));
      const [x, y] = along(pts, head);
      const [p, q] = along(pts, Math.max(0, Math.min(head, length - 0.1) - 0.5));
      const [dx, dy] = [x - p, y - q];
      run.bike.setAttribute('transform', `translate(${f1(x)} ${f1(y)}) rotate(${Math.abs(dy) > Math.abs(dx) ? (dy > 0 ? 90 : -90) : 0}) scale(1.3)`);
      run.bike.style.opacity = Math.max(0, Math.min(1, head / 12, (RACE + 0.03 - t) / 0.03)).toFixed(2);
    });
  }
}
function frame() {
  if (!stage.length || !stage[0].node.isConnected || document.documentElement.dataset.theme !== 'neon' || still()) { running = false; return; }
  const now = Date.now();
  race(now, Math.min(1000, now - before));
  before = now;
  requestAnimationFrame(frame);
}

export const neon = {
  figure, mark, ornament, mini, scene, unit: UNIT, label: 'City of light', counting: 'Switching on the city',
  count: (n) => `${n.toLocaleString('en')} ${n === 1 ? 'line' : 'lines'} of light`, finished: (n) => `${n} ${n === 1 ? 'building' : 'buildings'} online`,
  rule: `One line of light for every 50k tokens, ${UNIT} lines for a building.`,
};
