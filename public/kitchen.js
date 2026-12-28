// Artwork for the Hell's Kitchen look: dinner service, seen from the pass. The session is the head chef, its agents are
// the line cooks, and the tokens a project uses plate dishes. New class names start with k-, as all stylesheets are loaded.
import { LAYOUTS, el, gradient, placeOf, standing, turn, widthOf } from '/egypt.js';
import { EYE, HEAD, course, f1, group, lengthOf, part, pick, pointAt, still } from '/orchestra.js';

const UNIT = 42; // ingredients for one dish
const circle = (cls, cx, cy, r) => el('circle', { class: cls, cx, cy, r });
const oval = (cls, cx, cy, rx, ry) => el('ellipse', { class: cls, cx, cy, rx, ry });
const rect = (cls, x, y, width, height, rx = 0) => el('rect', { class: cls, x, y, width, height, rx });

// ---------- portraits, in profile ----------
const jacket = () => part('k-white', 'M1 40C3 34.500 9.500 32 16 31L23.500 31C29.500 32 34.500 35 36 40Z');
// The head chef: tall hat, eyebrows like thunder, in the middle of a shout.
const chef = () => [
  jacket(), part('k-seam', 'M20 32.500L24 40'), part('k-button', 'M17.500 35.500V35.500M18.800 38.500V38.500M25.500 34.800V34.800M27 38V38'),
  part('k-flushed', HEAD), part('hair-0', 'M12 13H18.500L17.500 18.500L15.500 21.500L12.600 21Z'),
  part('k-stubble', 'M17.500 24V24M20 25.400V25.400M22.600 25.800V25.800M19.500 22.800V22.800M22 23.500V23.500'),
  part('k-white', 'M10.500 7C4.500 6 4.500 -2.500 11 -2.500C12.500 -7.500 21 -8 23 -3.800C29.500 -5 32 3 27.800 6.500L28.500 13.500L11.500 14.500Z'),
  part('k-fold', 'M14.500 1L15.300 8M20 .5V7.500M25 1.500L24.300 7.500M11.300 10.800L28.200 9.800'),
  part('inkfill', EYE), part('k-brow', 'M21.500 14.300L28.300 16.800'), part('k-mouth', 'M30 21.300C27 20.800 24.500 22 24.800 24C25.200 26.300 28 26.800 29.300 25.500Z'),
  part('k-kerchief red', 'M15 30.500L24.500 29.500L25.500 32.500L21 34L15 33Z'),
  part('k-shout', 'M34.500 19L39.500 16M35.500 23.500H41M34.500 28L39 30.800'),
];
// A cook: hair, hat and tool depend on who it is.
const HATS = [
  ['k-white', 'M10.800 14C9.500 6.500 14 3.500 20 3.500C26 3.500 29 7 28.600 12L28.500 13.800Z'], // a skull cap
  ['k-band', 'M11 15C10 7 15 4 21 4.300C26.500 4.600 28.800 8 28.600 12.800ZM12 13L5 11.500L7.500 15L4.500 18.500L12 16.500Z'], // a bandana
  ['k-white', 'M11.500 13.500C5.500 11.500 7 4 13 4.800C15.500 .8 22.500 1 24.300 4C29.500 3.500 31 8.500 28.500 10.500L28.300 13.300Z'], // a low toque
];
const TAILS = [
  'M12 13.500H18L17 18.500L15.500 21L12.500 20.500Z', // short
  'M12 13.500H18C18.500 19 17 23 16 28C14 31.500 9 32 6.500 30.500C9 26 9.500 20 12 13.500Z', // long
  'M12 13.500H18L17 18.500L13 20.500A4.200 4.200 0 1 1 9 15.500Z', // a bun
];
const flame = (x, y, s) => group({ transform: `translate(${x} ${y}) scale(${s})` }, part('k-flame', 'M0 0C-6 0 -8 -4.500 -6 -9C-5 -7 -4 -6.500 -3.200 -7C-4 -12 -1 -15.500 2 -18C1.500 -13.500 7 -11 7 -5.500C7 -2 4 0 0 0Z'), part('k-core', 'M.5 0C-2.800 0 -3.500 -3 -2 -5.500C-.5 -5 .5 -7 .8 -9C3.500 -6.500 4.500 0 .5 0Z'));
const TOOLS = [
  () => [flame(38, 28, 0.8), part('k-iron', 'M30 29H46L44 33.500H32Z'), part('k-handle', 'M31.500 31L23.500 36.500')], // a flaming pan
  () => [part('k-handle', 'M29 39L32.500 31.500'), part('k-wire', 'M32.500 31.500C30 24 34 16 38.500 15.500C43 18 41 27 32.500 31.500C33 26 35 20 38.500 15.500M32.500 31.500C37 27 39 21 38.500 15.500')], // a whisk
  () => [part('k-steel', 'M33 31L33.500 12C38.500 15 40 23 39 31Z'), part('k-handle', 'M35.500 32.500V39.500')], // a knife
  () => [part('k-wire', 'M31 39L36 19'), part('k-steel', 'M32 14.500H43.500C43.500 21.500 33 22 32 14.500Z')], // a ladle
  () => [part('k-wood', 'M32.500 39L34 28.500L32.800 23H41.200L40 28.500L41.500 39Z'), part('k-wood', 'M33.500 21.500C33.500 16 40.500 16 40.500 21.500Z'), circle('k-steel', 37, 15.700, 1.500)], // a pepper mill
  () => [flame(37.500, 19.500, 0.75), part('k-steel', 'M35.700 20H39.300V25H35.700Z'), part('k-tomato', 'M33.500 27C33.500 24.500 41.500 24.500 41.500 27V39H33.500Z')], // a blowtorch
];
const cook = (state, id) => [
  jacket(), part('skin', HEAD), part(`hair-${pick(id, 3, 3)}`, TAILS[pick(id, TAILS.length, 7)]), part(...HATS[pick(id, HATS.length, 5)]),
  ...(state === 'done' ? [part('ink', 'M23.500 18.300C24.600 16.800 26.500 16.800 27.500 18.200M25.500 23C26.500 24.600 28 24.500 29.200 23.500'),
    part('k-steel', 'M29.500 28.500H46.500L43 31.500H33Z'), part('k-tomato', 'M34 28.500C34 22.500 42 22.500 42 28.500Z'), part('k-leaf', 'M38 24C37.500 20.500 40 19 42.500 19.300C42.500 22 41 24 38 24Z'), part('skin', 'M35 31.500H41L39 40H34Z')]
    : state === 'quiet' ? [part('ink', 'M23.500 17.700C24.600 19.200 26.500 19.200 27.500 18M27.500 23.900L29.200 24')]
      : [part('inkfill', EYE), part('ink', 'M23.300 15.400L27.500 15.200M27 24.200L29.300 24'), ...TOOLS[pick(id, TOOLS.length, 1)]()]),
  part(`k-kerchief ${pick(id, 2, 13) ? 'red' : 'blue'}`, 'M14.500 30L24 29L25 32L20.500 35L15 33Z'),
];
function figure(role, state, id) {
  const bust = (cls, box, ...kids) => el('svg', { viewBox: box, class: `bust ${cls}`, 'aria-hidden': 'true' }, ...kids);
  if (state === 'failed') return bust('k-burnt', '0 0 40 40', part('k-smoke', 'M13 20C9.500 16 16.500 13 13 8.500M20 19C16.500 14.500 23.500 11 20 6M27 20C23.500 16 30.500 13 27 8.500'), part('k-iron', 'M6.500 23H31.500L29 31H9Z'), part('k-handle', 'M31 25.500L37.500 23'));
  if (role === 'boss') return bust('k-chef', '-2 -8 44 48', ...chef());
  const shown = ['done', 'quiet'].includes(state) ? state : 'working';
  return bust('k-cook', '-6 0 44 44', group({ transform: 'translate(40 2.5) scale(-1 1)' }, ...cook(shown, id)), ...(shown === 'quiet' ? [part('zed', 'M1 12H6.500L1 18.500H6.500')] : []));
}

// ---------- status ----------
const icon = (box, cls, ...kids) => el('svg', { viewBox: box, class: `mark ${cls}`, 'aria-hidden': 'true' }, ...kids);
const mark = (state) => ({
  working: () => icon('0 0 20 22', 'k-burner', flame(9.500, 21.500, 1.150)),
  // Service! The bell rings for you.
  needs: () => icon('0 0 26 22', 'k-bell', part('k-ding', 'M3.500 7L1 4.500M22.500 7L25 4.500M13 3V.5'), part('k-dome', 'M4 16C4 4 22 4 22 16Z'), part('k-base', 'M2 19.500H24')),
  // Under the cloche: ready, and waiting for you to lift it.
  idle: () => icon('0 0 26 20', 'k-cloche', part('k-lid', 'M3.500 15C3.500 2 22.500 2 22.500 15Z'), circle('k-knob', 13, 3, 1.900), part('k-base', 'M1.500 18.500H24.500')),
})[state]?.();

// The ornament in the header line: a flame between a fork and a knife.
const ornament = () => el('svg', { viewBox: '0 0 120 20', class: 'winged k-cutlery', 'aria-hidden': 'true' },
  part('k-solid', 'M60 18C54.500 18 52.800 14 54.500 10C55.500 11.500 56.300 12 57 11.500C56.300 7 59 4 61.500 2C61.200 6 66 8.500 66 13C66 16 63.500 18 60 18Z'),
  part('', 'M4 11H34M34 6.500C36 11 36 11 34 15.500M34 6.500H46M35.200 11H46M34 15.500H46'), part('k-solid', 'M74 9H98C96 13.500 86 14.500 74 13.500Z'), part('', 'M98 10.500H116'));

// ---------- dishes ----------
// Each one is drawn on 100 units of width, from the counter (0) up to about -60.
const plate = () => [part('k-china', 'M3 -5H97L84 0H16Z'), part('k-china-edge', 'M3 -5H97L94.500 -4H5.500Z')];
const wavy = (from, to, y, step, d) => `M${from} ${y}${Array.from({ length: Math.round((to - from) / step) }, (_, i) => `q${step / 2} ${i % 2 ? -d : d} ${step} 0`).join('')}`;
const PUFFS = [6, 5, 5, 4, 3, 2, 1].flatMap((n, row) => Array.from({ length: n }, (_, i) => [50 + (i - (n - 1) / 2) * 10.200, -10.200 - row * 7.300, row + i]));
const DISHES = [
  { // a burger, two storeys high
    plan: 'M3 -5H9V-15H23V-5H25V-42C27 -56 45 -57 49 -57V-61H51V-57C55 -57 73 -56 75 -42V-5H78L76 -27H95L93 -5H97L84 0H16Z',
    draw: () => [...plate(),
      part('k-fry', 'M79 -14L77.500 -27H80.500L82 -14ZM82.500 -14V-31H85.500V-14ZM86 -14L87.500 -28H90.500L89 -14ZM89 -14L92 -25L94.500 -24L92 -14Z'), part('k-carton', 'M77 -18H94L92 -5H79Z'), part('k-stripe', 'M81.500 -18H84.500L84.800 -5H82.500ZM88 -18H91L89.500 -5H87.500Z'),
      part('k-china', 'M9 -14H23L21 -5H11Z'), oval('k-sauce', 16, -14, 7, 1.700),
      rect('k-bun', 26, -11, 48, 6.500, 3), ...[-11, -25].flatMap((y) => [
        part('k-lettuce', `${wavy(24, 76, y - 1, 6.500, 4)}V${y - 3}H24Z`), rect('k-patty', 25, y - 8.500, 50, 7, 3.400), part('k-cheese', `M26 ${y - 10}H74L68 ${y - 6}L62 ${y - 8.500}L54 ${y - 4}L46 ${y - 8.500}L36 ${y - 5.500}Z`), rect('k-tomato', 28, y - 13, 44, 3.500, 1.700)]),
      part('k-bun', 'M25 -38C25 -51 38 -57 50 -57C62 -57 75 -51 75 -38Z'), part('k-shade', 'M61 -55C70 -52 75 -46 75 -38H66C67 -45 65 -51 61 -55Z'), part('k-seed', 'M37 -47L39 -48M46 -51.500L48 -52M56 -51L58 -50.500M43 -44H45M52 -46H54M62 -45L64 -44.500M32 -42L34 -42.500'),
      part('k-pick', 'M50 -56V-61'), circle('k-leaf', 50, -59.500, 2.200)],
  },
  { // a croquembouche
    plan: 'M3 -5H18V-14L46 -59H54L82 -14V-5H97L84 0H16Z',
    draw: () => [...plate(), part('k-caramel-deep', 'M22 -5L47 -55H53L78 -5Z'), ...PUFFS.flatMap(([x, y, k]) => [circle(k % 2 ? 'k-puff' : 'k-puff light', x, y, 5.500), part('k-caramel', `M${f1(x - 4.500)} ${f1(y - 2.500)}C${f1(x - 2)} ${f1(y - 7)} ${f1(x + 3)} ${f1(y - 6.500)} ${f1(x + 4.500)} ${f1(y - 2)}C${f1(x + 2)} ${f1(y - 3.500)} ${f1(x - 1)} ${f1(y - .5)} ${f1(x - 4.500)} ${f1(y - 2.500)}Z`)]),
      part('k-sugar', 'M19 -10C36 -22 62 -14 77 -24M25 -26C42 -36 56 -28 69 -37M35 -42C44 -48 54 -43 60 -49'), ...[[30, -19], [58, -26], [44, -35], [70, -12], [52, -49]].map(([x, y]) => circle('k-petal', x, y, 1.900))],
  },
  { // a bowl of ramen
    plan: 'M8 -31H22L20 -55L36 -58L38 -38C44 -43 54 -43 60 -38L88 -61L90 -59L72 -31H92C90 -14 78 -6 66 -4L68 0H32L34 -4C22 -6 10 -14 8 -31Z',
    draw: () => [part('k-nori', 'M22 -28L20 -55L36 -58L39 -28Z'), part('k-shade', 'M29 -56.700L36 -58L39 -28H32Z'),
      part('k-chopstick', 'M58 -30L88 -60M64 -29L91 -58'), oval('k-broth', 50, -31, 41, 6),
      part('k-noodle', 'M37 -30C39 -41 45 -41 47 -31M42 -30C45 -43 53 -43 54 -30M49 -30C52 -41 59 -40 60 -30M55 -30C58 -37 63 -37 65 -29'),
      oval('k-white', 71, -33, 8.500, 5.500), oval('k-yolk', 71, -33, 4.200, 2.900), oval('k-white', 46, -30, 6.500, 4), part('k-swirl', 'M43 -30C43 -33 49 -33 49 -30C49 -28 45.500 -28 45.500 -30'),
      part('k-leaf', 'M55 -29L58 -31L60 -29L57 -27ZM30 -29L33 -31L35 -29L32 -27ZM82 -30L85 -31.500L86 -29.500L83 -28.500Z'),
      part('k-bowl', 'M8 -31C15 -24 85 -24 92 -31C90 -14 78 -6 66 -4L68 0H32L34 -4C22 -6 10 -14 8 -31Z'), part('k-shade', 'M92 -31C90 -14 78 -6 66 -4L68 0H57C70 -8 78 -17 80 -27.500C86 -28.500 90 -29.500 92 -31Z'),
      part('k-band-line', 'M12 -20C28 -13 72 -13 88 -20')],
  },
];
const at = (cx, w, y) => `translate(${(cx - w / 2).toFixed(1)} ${y}) scale(${(w / 100).toFixed(4)})`;
const dish = (cx, w, y, number) => group({ class: 'k-dish', transform: at(cx, w, y) }, ...DISHES[turn(number, DISHES.length)].draw());
let clips = 0;
// Plated from the bottom up as far as its ingredients reach, over an outline of the whole.
function rising(cx, w, y, count, number, fresh) {
  const h = w * 0.61;
  const id = `plated-${++clips}`;
  const level = el('rect', { x: cx - w / 2, y: y - (h * count) / UNIT, width: w, height: (h * count) / UNIT });
  if (fresh) { level.setAttribute('class', 'rise'); level.style.setProperty('--step', `${h / UNIT}px`); }
  return [group({ class: 'k-dish', transform: at(cx, w, y) }, part('plan', DISHES[turn(number, DISHES.length)].plan)), el('clipPath', { id }, level), group({ 'clip-path': `url(#${id})` }, dish(cx, w, y, number))];
}
function mini(total) {
  const now = total % UNIT || (total ? UNIT : 0);
  return el('svg', { viewBox: '0 0 80 50', class: 'mini', 'aria-hidden': 'true' }, ...rising(40, 78, 49, now, Math.max(0, Math.ceil(total / UNIT) - 1)));
}

// ---------- the pass ----------
const lamp = (x) => group({ transform: `translate(${x} 0)` }, part('k-cone', 'M-17 88H17L92 214H-92Z'), part('k-cord', 'M0 60V74'), part('k-shade-lamp', 'M-5 73H5L18 88H-18Z'), oval('k-glow', 0, 88, 15, 2.600));
const pan = (x, r) => group({ transform: `translate(${x} 70)` }, part('k-hook', `M0 0V${22 - r / 2}`), circle('k-copper', 0, 22 + r / 2, r), circle('k-copper-in', 0, 22 + r / 2, r * 0.72));
const steam = (x, i) => part('k-steam', `M${x} 176C${x - 9} 164 ${x + 9} 154 ${x} 142S${x + 7} 122 ${x} 112`, { style: `--d: ${-i * 1.3}s` });
function scene(total, fresh) {
  const done = Math.floor(total / UNIT);
  const far = standing(done).map((number, i) => ({ number, i, w: widthOf(i) })).sort((a, b) => a.w - b.w).map(({ number, i, w }) => {
    const node = group({ class: 'far' }, dish(0, w, 0, number));
    LAYOUTS.forEach((l, k) => node.style.setProperty(`--x${k}`, `${placeOf(k, i).x}px`));
    node.style.setProperty('--y', `${(206 + w / 27).toFixed(1)}px`);
    return node;
  });
  const small = (...kids) => group({ transform: 'translate(330 57.7) scale(.74)' }, ...kids);
  const tiles = Array.from({ length: 11 }, (_, r) => { const y = 62 + r * 14; return `M0 ${y}H1600${Array.from({ length: 45 }, (_, i) => `M${i * 36 + (r % 2) * 18} ${y}v14`).join('')}`; }).join('');
  return el('svg', { viewBox: '0 62 1600 198', class: 'scene k-pass', preserveAspectRatio: 'xMaxYMax slice', 'aria-hidden': 'true' },
    el('defs', {}, gradient('k-wall', {}, [0, 'k-wall-a'], [1, 'k-wall-b']), gradient('k-side', { x2: 1, y2: 0 }, [0, 'k-side-a'], [0.24, 'k-side-a'], [0.5, 'k-side-b']),
      gradient('k-light', {}, [0, 'k-light-a'], [1, 'k-light-b']), gradient('k-top', {}, [0, 'k-top-a'], [1, 'k-top-b'])),
    el('rect', { y: 62, width: 1600, height: 198, fill: 'url(#k-wall)' }), part('k-tiles', tiles),
    el('rect', { y: 62, width: 1600, height: 198, fill: 'url(#k-side)' }),
    part('k-rail', 'M620 70H1600'), ...[[670, 13], [712, 10], [905, 14], [950, 10], [1150, 11], [1192, 14], [1400, 13], [1444, 10], [1482, 12]].map((p) => pan(...p)),
    ...[800, 1040, 1300].map(lamp),
    // the stove at the end of the pass
    steam(1524, 0), steam(1580, 1), part('k-stove', 'M1496 188H1600V214H1496Z'), group({ class: 'k-fire' }, flame(1538, 184, 2.400), flame(1560, 184, 3), flame(1580, 184, 2)), part('k-iron', 'M1522 178H1600V190H1530Z'), part('k-handle', 'M1524 182L1494 174'),
    el('rect', { y: 203, width: 1600, height: 29, fill: 'url(#k-top)' }), part('k-gleam', 'M0 204H1600'),
    small(...far, ...rising(960, 270, 222, total % UNIT, done, fresh)),
    part('k-front', 'M0 231H1600V260H0Z'), part('k-gleam', 'M0 232H1600'));
}

// ---------- the ticket rail from a chef to each cook, with orders sliding along it while the cook is at work ----------
const SPEED = 34; // px a second
let runs = []; // { pts, time, tickets: [{ node, shift }] }
let running = false;
const ticket = () => group({ class: 'k-ticket' }, part('k-paper', 'M-6 -2H6V15L4 13.300L2 15L0 13.300L-2 15L-4 13.300L-6 15Z'), part('k-order', 'M-3.500 3H3.500M-3.500 6H1.500M-3.500 9H2.500'), part('k-clip', 'M-3 -2.500H3'));
/** Draws the rails of every session on the board. Needs the board to be on the page, as it measures the boxes. */
export function drawRails(live) {
  live.querySelectorAll('.k-rails').forEach((s) => s.remove());
  runs = [];
  if (!live.isConnected || document.documentElement.dataset.theme !== 'kitchen') return;
  for (const n of live.querySelectorAll('.box, .branch, .branch li')) { n.style.translate = ''; n.style.rotate = ''; } // another theme may have moved them
  for (const tree of live.querySelectorAll('.tree')) {
    const o = tree.getBoundingClientRect();
    const link = parseFloat(getComputedStyle(tree).getPropertyValue('--link-y')) || 34;
    const svg = el('svg', { class: 'k-rails', width: Math.ceil(o.width), height: Math.ceil(o.height), 'aria-hidden': 'true' });
    for (const list of tree.querySelectorAll('.branch')) { // every box that has agents of its own
      const owner = list.parentElement.querySelector(':scope > .box');
      const boxes = [...list.querySelectorAll(':scope > li > .box.agent')];
      if (owner && boxes.length) svg.append(...rails(o, owner, boxes, link));
    }
    if (svg.childElementCount) tree.append(svg);
  }
  slide(Date.now());
  if (runs.length && !running && !still()) { running = true; requestAnimationFrame(frame); }
}
function rails(o, owner, boxes, link) {
  const from = owner.getBoundingClientRect();
  const rects = boxes.map((b) => b.getBoundingClientRect());
  const stacked = rects[0].left < from.right;
  const lead = owner.classList.contains('session');
  const a = stacked ? { x: Math.max(from.left - o.left + 8, rects[0].left - o.left - 20), y: from.bottom - o.top + 4 }
    : { x: from.right - o.left + 5, y: from.top - o.top + (lead ? from.height / 2 : link) };
  const ends = rects.map((r) => ({ x: r.left - o.left - 5, y: r.top - o.top + link }));
  const reach = Math.max(1, ...ends.map((b) => Math.abs(b.y - a.y)));
  const drawn = boxes.map((box, i) => {
    const working = box.classList.contains('working');
    const pts = course(a, ends[i], 0.6 - 0.32 * (Math.abs(ends[i].y - a.y) / reach), stacked);
    const d = `M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}`;
    const length = lengthOf(pts);
    const count = working ? Math.max(1, Math.round(length / 58)) : 0;
    const tickets = Array.from({ length: count }, (_, k) => ({ node: ticket(), shift: k / count }));
    if (count) runs.push({ pts, time: (length / SPEED) * 1000, tickets });
    return { rail: group({ class: `k-run${working ? ' working' : ''}` }, part('k-bar', d), part('k-shine', d), circle('k-stop', ends[i].x, ends[i].y, 3.500)), tickets };
  });
  return [...drawn.map((x) => x.rail), circle('k-stop', a.x, a.y, 4.500), ...drawn.flatMap((x) => x.tickets.map((t) => t.node))]; // orders hang in front of every rail
}
/** Where the orders are follows from the clock, so redrawing the board changes nothing. */
function slide(now) {
  for (const run of runs) for (const { node, shift } of run.tickets) {
    const t = still() ? 0.15 + shift * 0.7 : (now / run.time + shift) % 1;
    const [x, y] = pointAt(run.pts, t);
    node.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${still() ? 0 : (6 * Math.sin(now / 420 + shift * 9)).toFixed(1)})`);
    node.setAttribute('opacity', Math.min(1, t / 0.12, (1 - t) / 0.12).toFixed(2));
  }
}
function frame() {
  if (!runs.length || !runs[0].tickets[0].node.isConnected || document.documentElement.dataset.theme !== 'kitchen') { running = false; return; }
  slide(Date.now());
  requestAnimationFrame(frame);
}

export const kitchen = {
  figure, mark, ornament, mini, scene, unit: UNIT, label: 'Dishes', counting: 'Firing up the stoves',
  count: (n) => `${n.toLocaleString('en')} ${n === 1 ? 'ingredient' : 'ingredients'} plated`, finished: (n) => `${n} ${n === 1 ? 'dish' : 'dishes'} served`,
  rule: `One ingredient for every 75k tokens, ${UNIT} ingredients for a dish.`,
};
