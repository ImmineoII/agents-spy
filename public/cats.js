// Artwork for the Crazy and cats look: the living room of Tissam, who runs everything from the sofa. Every session is Tissam,
// each with other skincare and another robe, its agents are the cats, and the tokens a project uses build what the cats have always wanted. New class names start
// with cc-, as all stylesheets are loaded. Everything is soft and flat, without outlines.
import { LAYOUTS, el, gradient, placeOf, standing, turn, widthOf } from '/egypt.js';
import { carryBubbles, course, f1, group, lengthOf, pick, pointAt, still } from '/orchestra.js';
import { PLANS } from '/cats-plans.js';

const UNIT = 42; // treats for one nap
const [DARK, PINK, ROSE, CREAM, MINT, TEAL, GOLD, RED, ORANGE, VIOLET, SKY, WOOD, BRICK] = ['#3a2226', '#d6457a', '#f3a6b8', '#fffaf3', '#bfe5d6', '#3f9b84', '#e9b949', '#ef5b5b', '#ef9442', '#8f6ad6', '#8fcbe8', '#a8683a', '#c96b56'];
const P = (fill, d, more) => el('path', { fill, d, ...more });
const S = (stroke, d, width = 2) => el('path', { fill: 'none', stroke, d, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
const O = (fill, cx, cy, rx, ry = rx, more) => el('ellipse', { fill, cx, cy, rx, ry, ...more });
const R = (fill, x, y, width, height, rx = 0, more) => el('rect', { fill, x, y, width, height, rx, ...more });

// ---------- things to hold ----------
// Drawn on 110 units, at the lower left of a cat.
const seeds = (x, y, k) => [0, 60, 120, 180, 240, 300].map((a) => O('#8dbf6a', x, y - 6 * k, 1.3 * k, 2.6 * k, { transform: `rotate(${a} ${x} ${y})` }));
const cucumber = (x, y, k = 1) => [O('#4c9a4a', x, y, 14 * k), O('#d3efb0', x, y, 11.5 * k), ...seeds(x, y, k)];
const cream = () => [R('#fff', 12, 86, 30, 20, 6), R(ROSE, 12, 93, 30, 6), R(PINK, 10, 78, 34, 10, 4)];
const serum = () => [R('#c9772f', 16, 86, 20, 22, 5), R('#fff3dd', 16, 93, 20, 8), R(GOLD, 21, 78, 10, 9), O(DARK, 26, 73, 4.5, 6)];
const mist = () => [R(SKY, 17, 84, 18, 24, 5), R('#fff', 21, 77, 10, 8), P('#ef8354', 'M16 70H33V78H20Z'), S(SKY, 'M12 70L7 67M12 74H6M12 78L7 81', 2)];
const THINGS = {
  roller: () => [S(GOLD, 'M22 104L30 84', 4), R('#6cc3a0', 22, 72, 22, 12, 6, { transform: 'rotate(20 33 78)' }), S('#c9f0dd', 'M27 75L38 79', 2)],
  fish: () => [P('#6fb1dd', 'M10 92C16 80 32 80 38 90L46 83V101L38 95C32 104 16 104 10 92Z'), O(DARK, 18, 90, 1.8), S('#3f83b4', 'M27 86Q30 92 27 98', 1.8)],
  remote: () => [group({ transform: 'rotate(-16 26 92)' }, R('#2f2b3a', 18, 74, 16, 34, 5), O(RED, 26, 81, 3), S('#fff', 'M22 89h2M28 89h2M22 95h2M28 95h2M22 101h2M28 101h2', 2.5))],
  cream, serum, mist,
  cucumber: () => cucumber(26, 92),
  yarn: () => [O(VIOLET, 26, 92, 14), S('#c7b0f3', 'M15 86Q26 80 38 87M13 93Q26 86 40 94M17 101Q27 92 38 100', 2), S(VIOLET, 'M38 100Q46 108 52 104', 2.4)],
  mouse: () => [O('#a7a2b5', 26, 95, 14, 9), O('#c9c4d6', 17, 87, 5), O(DARK, 14, 95, 1.6), O('#ef7d95', 11, 97, 1.8, 1.4), S('#ef7d95', 'M40 96Q50 98 48 88', 2.2)],
  bowl: () => [P(RED, 'M8 90H46L41 106H13Z'), O('#a8552f', 27, 90, 19, 5), ...[[20, 88], [29, 87.5], [35, 89]].map(([x, y]) => O('#d98a4e', x, y, 3, 2.4)), P('#fff', 'M27 95C24 92 20 96 27 102C34 96 30 92 27 95Z')],
  milk: () => [P('#eaf6ff', 'M18 88C18 82 22 82 22 76H32C32 82 36 82 36 88V108H18Z'), P('#fff', 'M18 92H36V108H18Z'), R(ROSE, 21, 72, 12, 6, 2)],
  tea: () => [P('#d7b64a', 'M14 80H38L35 106H17Z'), S(GOLD, 'M13 80H39', 2.6), P('#4fa35a', 'M22 82C16 72 24 68 27 76C28 66 38 68 33 80Z'), S('#bfae9f', 'M20 66Q17 61 20 57M32 64Q35 59 32 55', 2)],
};

// ---------- the cats ----------
// They look to the left, at whoever is on the sofa. The first three are Pepper, Leon and Micky: every session starts with them.
const CATS = [
  { name: 'Pepper', fur: '#37303f', shade: '#15111a', spot: true, eye: '#ffd23f', item: 'cream', line: '#a99db3', inner: '#7b5a70' },
  { name: 'Leon', fur: '#a3a7b3', shade: '#5d6272', stripes: true, muzzle: '#eef0f4', eye: '#8fd36a', item: 'roller', collar: PINK },
  { name: 'Micky', fur: CREAM, shade: '#cbb5a5', spots: [ORANGE, ORANGE], ear: ORANGE, tail: ORANGE, eye: '#e0a030', item: 'yarn', collar: TEAL },
  { fur: '#e8893a', shade: '#a9541a', mane: '#a9541a', muzzle: '#fff0da', eye: '#ffe27a', item: 'fish', tail: '#a9541a' }, // ginger, with a mane
  { fur: '#4a5170', shade: '#262b42', blaze: '#fff', muzzle: '#fff', chest: '#fff', eye: '#8fe0c4', item: 'remote', bow: true, line: '#69708f' }, // a tuxedo and a bow tie
  { fur: CREAM, shade: '#cdb9ae', fluff: true, eye: '#5fb4ee', item: 'cucumber', collar: '#5fb4ee' }, // white and fluffy
  { fur: '#f1dfc6', shade: '#6b4a3a', ear: '#5d4135', mask: '#6b4a3a', inner: '#a87c6b', tail: '#5d4135', eye: '#6cc5f7', item: 'mist', line: '#3a2420' }, // Siamese
  { fur: '#5a3a30', shade: '#2c1a17', spots: ['#d97f35', '#33222a'], muzzle: '#e7a566', eye: '#ffc64a', item: 'serum' }, // tortoiseshell
  { fur: '#b98a5e', shade: '#6d4627', stripes: true, muzzle: '#f3ddc0', eye: '#a6df76', patch: true, item: 'mouse' }, // one eye
  { fur: '#f7dcae', shade: '#cf9f62', round: true, muzzle: '#fff6e4', eye: '#e08a3c', item: 'bowl', tail: '#e5b878' }, // very round
  { fur: '#c9b6e4', shade: '#8c74b5', small: true, muzzle: '#f6effd', eye: '#5b8def', big: true, item: 'milk', fluff: true }, // the kitten
  { fur: '#8b8078', shade: '#4c443f', grumpy: true, glasses: true, muzzle: '#d8cfc7', eye: '#f0b64a', item: 'tea' }, // the grumpy old one
];
const HEAD = 'M18 52C18 33 34 25 55 25C76 25 92 33 92 52C92 71 76 80 55 80C34 80 18 71 18 52Z';
const CURL = 'M12 84C12 58 34 46 58 46C84 46 102 62 102 84C102 102 82 106 56 106C30 106 12 102 12 84Z';
let cuts = 0;
const cut = (d, ...kids) => { const id = `cc-cut-${++cuts}`; return [el('clipPath', { id }, el('path', { d })), group({ 'clip-path': `url(#${id})` }, ...kids)]; };
const eyeball = (c, x) => [O(c.eye, x, 52, c.big ? 9 : 6.6, c.big ? 10 : 7.4), O('#221a22', x - 0.8, 52, c.big ? 4.6 : 2.7, c.big ? 5.8 : 6), O('#fff', x + 1.4, 48.8, 2)];
/** A cat that sits: at work with something in its paw, or done and licking the other one. */
function sitting(c, state, item = true) {
  const done = state === 'done';
  const line = c.line ?? DARK;
  const paw = c.muzzle ?? c.fur;
  const art = [
    S(c.tail ?? c.fur, 'M80 104C102 102 106 80 95 68', 10), P(c.fur, 'M28 112C24 88 38 74 55 74C72 74 86 88 82 112Z'),
    ...(c.chest ? [P(c.chest, 'M42 78H68C74 92 66 104 55 112C44 104 36 92 42 78Z')] : []),
    ...(c.spot ? [P('#fff', 'M55 84C61 82 64 87 61 92C59 97 55 99 52 95C48 91 49 85 55 84Z')] : []),
    ...(c.mane ? [P(c.mane, 'M55 14L66 21L79 18L84 29L96 33L94 46L102 56L93 66L94 79L81 81L73 92L61 87L55 95L49 87L37 92L29 81L16 79L17 66L8 56L16 46L14 33L26 29L31 18L44 21Z')] : []),
    P(c.ear ?? c.fur, 'M21 46C17 30 18 16 23 11C32 14 42 22 48 32ZM89 46C93 30 92 16 87 11C78 14 68 22 62 32Z'), P(c.inner ?? '#f2a3a9', 'M25 34C23 26 24 20 26 18C31 21 36 25 39 30ZM85 34C87 26 86 20 84 18C79 21 74 25 71 30Z'),
    ...(c.fluff ? [P(c.fur, 'M20 56L6 62L18 66L10 76L26 76ZM90 56L104 62L92 66L100 76L84 76Z')] : []),
    P(c.fur, HEAD), ...cut(HEAD,
      ...(c.spots ? [P(c.spots[0], 'M14 20H46C52 36 42 50 30 52C20 54 14 44 14 20Z'), P(c.spots[1], 'M62 20H98V50C84 54 70 46 62 20Z')] : []), ...(c.mask ? [O(c.mask, 50, 60, 27, 21)] : []),
      ...(c.stripes ? [S(c.shade, 'M55 22V37M44 23L46 35M66 23L64 35M16 50L27 53M16 61L27 61M94 50L83 53M94 61L83 61', 4.6)] : []), ...(c.blaze ? [P(c.blaze, 'M55 24C50 40 47 48 34 60V84H70V60C60 48 58 40 55 24Z')] : []),
      O(c.shade, 74, 84, 34, 14, { 'fill-opacity': 0.28 })),
    ...(c.muzzle ? [O(c.muzzle, 46, 66, 9, 7.5), O(c.muzzle, 58, 66, 9, 7.5)] : []),
    ...(done ? [S(line, 'M33 53Q39 46 45 53M59 53Q65 46 71 53', 3)] : [...eyeball(c, 39), ...(c.patch ? [P('#2d2430', 'M54 44L78 41L76 57Q65 62 57 55Z'), S('#2d2430', 'M20 42Q50 38 90 48', 2.4)] : eyeball(c, 65))]),
    ...(c.grumpy && !done ? [P(c.fur, 'M30 41L48 47V41ZM74 41L56 47V41Z'), S(line, 'M31 43L47 48M73 43L57 48', 3)] : []),
    ...(c.glasses ? [S('#8c4a2f', 'M29 54a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M55 54a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M49 53h6', 2.6)] : []),
    P('#ef7d95', 'M48.500 60.500H55.500L52 64.500Z'), ...(done ? [P('#8d2f45', 'M45 67Q52 72 59 67Q58 77 52 77Q46 77 45 67Z'), O('#ff9db0', 52, 74, 3.6, 3)] : [S(line, c.grumpy ? 'M45 71Q52 65 59 71' : 'M52 64V66.500M44 66.500Q48 71 52 66.500Q56 71 60 66.500', 2.2)]),
    S(c.line ?? '#8d7a78', 'M30 63L14 60M30 67L15 69M74 63L95 60M74 67L94 69', 1.3),
    ...(c.bow ? [P(RED, 'M55 83L42 76V92ZM55 83L68 76V92Z'), O('#c23b45', 55, 84, 4)] : c.collar ? [S(c.collar, 'M37 81Q55 90 73 81', 5), O('#f5c84b', 55, 88, 4.4)] : []),
    ...(done ? [O(paw, 38, 76, 8, 9.5), S(c.shade, 'M35 70V74M39 69V73', 1.6)] : item ? [...THINGS[c.item](), O(paw, 42, 97, 8.5, 6.5), S(c.shade, 'M39 95V99M43 95V99', 1.6)] : []),
  ];
  return c.small ? [group({ transform: 'translate(11 22.400) scale(.8)' }, ...art)] : c.round ? [group({ transform: 'translate(-10 0) scale(1.18 1)' }, ...art)] : art;
}
/** A cat that sleeps, curled up. */
function asleep(c) {
  const art = [
    P(c.fur, CURL), ...cut(CURL, ...(c.mane ? [O(c.mane, 34, 78, 30, 28)] : []), ...(c.stripes ? [S(c.shade, 'M58 44V58M74 46L72 60M88 54L82 66', 6)] : []), ...(c.spots ? [O(c.spots[0], 82, 60, 16, 12), O(c.spots[1], 56, 48, 10, 8)] : []), ...(c.blaze ? [O('#fff', 66, 104, 24, 10)] : [])),
    P(c.ear ?? c.fur, 'M16 74L15 56L30 64ZM54 74L56 56L41 64Z'), O(c.fur, 35, 80, 22, 17), ...(c.mask ? [O(c.mask, 35, 85, 14, 11)] : []), ...(c.muzzle ? [O(c.muzzle, 35, 87, 11, 8)] : []),
    S(c.line ?? DARK, 'M24 80Q28 84 32 80M40 80Q44 84 48 80', 2.6), ...(c.patch ? [P('#2d2430', 'M38 74L52 73L50 85Q44 88 39 83Z')] : []), ...(c.glasses ? [S('#8c4a2f', 'M20 81a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M37 81a8 8 0 1 0 16 0a8 8 0 1 0 -16 0', 2.2)] : []),
    O('#ef7d95', 36, 87, 2.4, 1.7), S(c.tail ?? c.shade, 'M100 90C100 108 66 108 46 101', 10),
  ];
  return [c.small ? group({ transform: 'translate(12 21) scale(.8)' }, ...art) : c.round ? group({ transform: 'translate(-3 -14) scale(1.06 1.140)' }, ...art) : group({}, ...art), S('var(--accent)', 'M64 20H76L64 33H76', 3.6), S('var(--accent)', 'M82 6H91L82 16H91', 3)];
}

// ---------- the sofa ----------
const HAIR = '#2a1a1c';
const LIPS = '#b23a4c';
const eye = (x, f = 1) => [O('#fff', x, 50, 5, 4.6), O('#4a2a1c', x, 50, 3.3, 4), O('#fff', x + 1.2, 48.4, 1.2), S('#241416', `M${x - 6 * f} 48Q${x} 42 ${x + 6 * f} 47L${x + 8 * f} 45`, 2.3)];
const both = () => [...eye(45, -1), ...eye(65)];
const torso = (skin, shade, robe, lapel) => [P(shade, 'M46 66V90Q55 97 64 90V66Z'), P(robe, 'M10 112C10 96 28 90 45 86L55 98L65 86C82 90 100 96 100 112Z'), P(lapel, 'M45 86L55 98L65 86L72 90L56 112H54L38 90Z'), P(skin, 'M46 84L55 97L64 84V78H46ZM34 46C34 28 76 28 76 46C76 62 67 76 55 76C43 76 34 62 34 46Z')];
const looksOut = (mouth = 'M48 64Q55 70 62 64', open = true) => [...(open ? both() : []), S('#2b1a1a', 'M39 40Q45 36.500 51 39M59 39Q65 36.500 71 40', 2.4), S('#a8674a', 'M55 52Q53 57 56 58', 1.8), S(LIPS, mouth, 2.8), O('#ef7d7d', 40, 59, 4.5, 2.8, { 'fill-opacity': 0.45 }), O('#ef7d7d', 70, 59, 4.5, 2.8, { 'fill-opacity': 0.45 })];
// Tissam four times: as she is, with a clay mask, with slices of cucumber, and with a sheet mask. The robe and the headband change along.
const SKIN = '#dca27a';
const LOOKS = [
  { robe: '#2b2a33', lapel: '#5a5866' }, // in black
  { robe: '#f3a6b8', lapel: '#fff1f4', band: '#8fd0bb', knot: TEAL, care: 'clay' },
  { robe: '#f5c84b', lapel: '#fff6d6', band: ROSE, knot: PINK, care: 'cucumber' },
  { robe: '#a88be0', lapel: '#efe7ff', band: '#f5c84b', knot: '#c9772f', care: 'sheet' },
];
const around = (colour) => [O(colour, 45, 50, 8, 6.5), O(colour, 65, 50, 8, 6.5), O(colour, 55, 65, 9, 5)]; // the holes of a mask
function tissam({ robe, lapel, band, knot, care }) {
  return [P(HAIR, 'M55 6C28 6 20 24 20 46L16 108H94L90 46C90 24 82 6 55 6Z'), ...torso(SKIN, '#bd7f59', robe, lapel),
    ...(care === 'clay' ? [P('#86b88a', 'M36 47C36 32 74 32 74 47C74 61 66 73 55 73C44 73 36 61 36 47Z'), S('#a9d2a9', 'M42 38Q50 34 57 36M44 66L48 69', 2.2), ...around(SKIN)] : []),
    ...looksOut(care === 'cucumber' ? 'M47 63Q55 72 63 63' : undefined, !['cucumber', 'sheet'].includes(care)), ...(care === 'cucumber' ? [...cucumber(45, 50, 0.62), ...cucumber(65, 50, 0.62)] : []),
    ...(care === 'sheet' ? [P('#fbfaf6', 'M35 47C35 30 75 30 75 47C75 63 66 75 55 75C44 75 35 63 35 47Z'), ...around(SKIN), S('#d3ccc0', 'M55 53V57M40 60L36 62M70 60L74 62', 1.8), ...both(), S(LIPS, 'M50 65Q55 69 60 65', 2.8)] : []),
    P(HAIR, 'M55 10C34 10 28 26 29 46L25 100H38L37 52C38 38 45 28 55 23C65 28 72 38 73 52L72 100H85L81 46C82 26 76 10 55 10Z'), S('#5e3d3a', 'M40 20C34 27 33 38 33 48L31 94M70 20C76 27 77 38 77 48L79 94M55 11V22', 1.8),
    ...(band ? [S(band, 'M31 30Q55 16 79 30', 7), P(band, 'M55 21L42 11C40 18 42 26 55 21ZM55 21L68 11C70 18 68 26 55 21Z'), O(knot, 55, 21, 4)] : [])];
}
function figure(role, state, look = 0) {
  const c = CATS[look % CATS.length];
  const bust = (...kids) => el('svg', { viewBox: '0 0 110 112', class: 'bust cc-bust', 'aria-hidden': 'true', ...(role !== 'boss' && { 'data-look': look % CATS.length, ...(c.name && { 'data-name': c.name }) }) }, ...kids); // banter.js calls them by their name
  if (role === 'boss') return bust(...tissam(LOOKS[look % LOOKS.length]));
  return bust(...(state === 'quiet' ? asleep(c) : sitting(c, state)));
}

// ---------- status ----------
const icon = (view, cls, ...kids) => el('svg', { viewBox: view, class: `mark ${cls}`, 'aria-hidden': 'true' }, ...kids);
const solid = (d, cls = '') => el('path', { class: cls, d, fill: 'currentColor' });
const line = (d, cls = '') => el('path', { class: `cc-stroke ${cls}`, d, fill: 'none', stroke: 'currentColor', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
const mark = (state) => ({
  // A paw that bats a ball of yarn.
  working: () => icon('0 0 28 22', 'cc-batting', group({ class: 'cc-ball' }, el('circle', { cx: 8, cy: 14.5, r: 7, fill: 'currentColor' }), el('path', { class: 'cc-thread', d: 'M3 12.500Q8 8.500 13.500 12.500M2.500 16.500Q8 11.500 14 17' })), group({ class: 'cc-paw' }, el('path', { d: 'M14.500 12.500C12.500 7.500 16 3 20 4.500L27.500 1V9.500L22 13.500C19 15.500 16 15.500 14.500 12.500Z' }), el('path', { class: 'cc-toe', d: 'M14.500 9.200L17.200 10M16.600 6.300L18.800 7.800' }))),
  // A bell, as on a collar, that rings.
  needs: () => icon('0 0 24 24', 'cc-bell', line('M8.500 5Q12 -.500 15.500 5'), solid('M12 4A9 9 0 1 0 12 22A9 9 0 1 0 12 4Z'), el('path', { class: 'cc-slot', d: 'M4.500 12.500H19.500M12 16V20.500' })),
  // A glass of mint tea.
  idle: () => icon('0 0 24 25', 'cc-tea', line('M8.500 6C7 4.500 10 3.500 8.500 1.500M14 5.500C12.500 4 15.500 3 14 1', 'cc-steam'), solid('M4.500 9H19L17.500 22.500Q17.300 24 16 24H7.500Q6.200 24 6 22.500Z'), el('path', { class: 'cc-leaf', d: 'M11.500 19C7 17.500 7.500 13 11.500 12C15.500 13 16 17.500 11.500 19Z' })),
})[state]?.();

// The ornament in the header line: a paw between two ends of yarn.
const pads = (x, y, k) => [O('currentColor', x, y + 3.2 * k, 4.6 * k, 3.8 * k), ...[[-5.6, -0.8], [-2, -4], [2, -4], [5.6, -0.8]].map(([a, b]) => O('currentColor', x + a * k, y + b * k, 1.9 * k, 2.2 * k))];
const ornament = () => el('svg', { viewBox: '0 0 120 20', class: 'winged cc-flourish', 'aria-hidden': 'true' },
  el('path', { d: 'M4 10Q14 3 24 10T44 10M116 10Q106 3 96 10T76 10', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linecap': 'round' }), group({ class: 'cc-gilt' }, ...pads(60, 10, 1.35)));

// ---------- what a cat has always wanted ----------
// Each one is drawn on 100 units of width, from the floor (0) up to about -60. The outlines are in cats-plans.js.
const paws = (fill, x, y, k) => group({ color: fill }, ...pads(x, y, k));
const PICTURES = [
  // A cat tree with a tower.
  () => [R(BRICK, 8, -6, 84, 6, 3), R('#d8b48a', 22, -44, 9, 40), R('#d8b48a', 66, -30, 9, 26), S('#b98d5e', 'M22 -38L31 -35M22 -31L31 -28M22 -24L31 -21M22 -17L31 -14M22 -10L31 -7M66 -24L75 -21M66 -17L75 -14M66 -10L75 -7', 2), R(MINT, 50, -36, 42, 8, 4), R(ROSE, 10, -20, 34, 14, 5), O(DARK, 27, -12, 7, 6), R(ROSE, 8, -48, 38, 8, 4), P(PINK, 'M12 -47V-56Q12 -62 20 -62H34Q42 -62 42 -56V-47Z'), O(DARK, 27, -51, 8, 7), S(GOLD, 'M84 -28V-18', 1.6), O(RED, 84, -15, 4)],
  // A jar of cream, for the whole town.
  () => [R('#fff', 10, -42, 80, 42, 12), P('#eadfe4', 'M70 -42H78Q90 -42 90 -30V-12Q90 0 78 0H66Q74 -20 70 -42Z'), R(ROSE, 10, -30, 80, 16), P('#e58aa2', 'M71 -30H90V-14H71Z'), R(PINK, 5, -58, 90, 18, 7), S('#f08bb0', 'M14 -50H60', 3), paws('#fff', 44, -23, 0.95)],
  // A tagine.
  () => [P('#d9684a', 'M10 -14H90L82 0H18Z'), P('#b5503a', 'M66 -14H90L82 0H64Z'), R('#f0a070', 4, -19, 92, 7, 3.5), P('#d9684a', 'M12 -19C22 -24 40 -36 45 -54H55C60 -36 78 -24 88 -19Z'), P('#b5503a', 'M56 -50C60 -36 78 -24 88 -19H66C64 -30 60 -42 56 -50Z'), O('#e9b949', 50, -57, 7, 5), S('#ffe2b0', 'M22 -24L30 -29L38 -24L46 -29L54 -24L62 -29L70 -24', 2.2), S(TEAL, 'M22 -7H78', 2.4)],
  // A teapot for mint tea.
  () => [P('#c9ced8', 'M26 -36C10 -34 10 -4 34 -4H62C84 -4 84 -34 68 -36Z'), P('#9ba3b2', 'M58 -36H68C84 -34 84 -4 62 -4H50C66 -10 66 -28 58 -36Z'), P('#c9ced8', 'M24 -22C10 -22 12 -40 2 -46L7 -48C20 -42 18 -30 28 -30Z'), S('#9ba3b2', 'M72 -32C96 -40 98 -10 74 -12', 5), P('#dfe3ea', 'M30 -36C32 -50 62 -50 64 -36Z'), O(GOLD, 47, -51, 5), R('#9ba3b2', 30, -4, 34, 4, 2), S('#fff', 'M24 -26C22 -20 24 -14 28 -11', 3), S(GOLD, 'M28 -36H68', 2.6), P('#4fa35a', 'M44 -15C36 -19 38 -27 46 -28C54 -27 56 -19 44 -15Z')],
  // A castle made of cardboard boxes.
  () => [R('#d9a066', 12, -30, 76, 30), P('#b98048', 'M62 -30H88V0H62Z'), R('#e5b37c', 6, -52, 26, 52), R('#e5b37c', 68, -52, 26, 52), P('#e5b37c', 'M6 -52V-60H13V-55H16V-60H22V-55H25V-60H32V-52ZM68 -52V-60H75V-55H78V-60H84V-55H87V-60H94V-52Z'), P('#c98f56', 'M24 -52H32V0H24ZM86 -52H94V0H86Z'), P(DARK, 'M40 0V-14Q40 -23 50 -23Q60 -23 60 -14V0Z'), O('#ffd23f', 47, -12, 2), O('#ffd23f', 54, -12, 2), S('#f3e2c4', 'M34 -27H66', 3), R(DARK, 13, -42, 8, 8, 4), R(DARK, 77, -42, 8, 8, 4)],
  // The sofa.
  () => [P('#7a3b26', 'M18 -6L16 0H22L25 -6ZM82 -6L84 0H78L75 -6Z'), R(PINK, 12, -46, 76, 40, 12), S('#b52f63', 'M38 -44V-22M62 -44V-22', 2), R('#e8608f', 16, -24, 34, 13, 5), R('#e8608f', 50, -24, 34, 13, 5), P('#b52f63', 'M4 -26Q4 -34 11 -34T18 -26V-5H4ZM82 -26Q82 -34 89 -34T96 -26V-5H82Z'), R('#b52f63', 10, -12, 80, 8, 3), group({ transform: 'rotate(-10 30 -32)' }, R(GOLD, 23, -39, 15, 14, 4)), P(MINT, 'M58 -47H76V-14Q67 -10 58 -14Z')],
  // A mountain of yarn.
  () => [[22, -14, 15, VIOLET, '#c7b0f3'], [78, -14, 15, TEAL, '#a5dccd'], [50, -15, 16, PINK, '#f7a8c4'], [36, -36, 13, GOLD, '#fae3a4'], [64, -36, 13, '#4f8fd6', '#b5d4f5'], [50, -51, 10, RED, '#ffb9b0']].flatMap(([x, y, r, c, l]) => [O(c, x, y, r), S(l, `M${x - r * 0.8} ${y - r * 0.3}Q${x} ${y - r} ${x + r * 0.8} ${y - r * 0.3}M${x - r * 0.9} ${y + r * 0.25}Q${x} ${y - r * 0.4} ${x + r * 0.9} ${y + r * 0.25}M${x - r * 0.6} ${y + r * 0.7}Q${x} ${y + r * 0.1} ${x + r * 0.6} ${y + r * 0.7}`, 1.8)]).concat(S(PINK, 'M60 -3Q80 2 97 -2', 2)),
  // A cat the size of a hill.
  () => [P('#f2a24a', 'M4 0C0 -30 28 -44 56 -42C86 -40 100 -20 96 0Z'), S('#c26a1f', 'M54 -42V-30M68 -40L65 -28M81 -34L76 -23', 5), P('#f2a24a', 'M8 -22L8 -44L24 -34ZM46 -22L48 -44L32 -34Z'), P('#f2a3a9', 'M12 -32V-39L18 -34ZM43 -32L44 -39L37 -34Z'), O('#f2a24a', 28, -20, 24, 18), O('#fff0da', 28, -12, 12, 8), S(DARK, 'M15 -20Q19 -16 23 -20M33 -20Q37 -16 41 -20', 2.4), P('#ef7d95', 'M25.500 -16H30.500L28 -13Z'), S('#d9772b', 'M94 -5C80 2 60 -1 48 -4', 8)],
  // A bowl with one very calm fish.
  () => [P('#d5effa', 'M30 -52H70C94 -44 98 -10 74 0H26C2 -10 6 -44 30 -52Z'), P(SKY, 'M12 -34H88C94 -20 88 -6 74 0H26C12 -6 6 -20 12 -34Z'), P('#e9c98f', 'M18 -6Q50 -14 82 -6L74 0H26Z'), R('#f2fbff', 27, -56, 46, 6, 3), P(ORANGE, 'M34 -22C42 -34 58 -32 62 -22L74 -30V-12L62 -20C58 -10 42 -10 34 -22Z'), O('#fff', 43, -23, 3), O(DARK, 42.5, -23, 1.5), S('#4fa35a', 'M22 -5C18 -12 26 -16 21 -24M80 -5C84 -14 76 -17 80 -25', 2.6), O('#fff', 30, -28, 1.8), O('#fff', 27, -33, 1.3), S('#fff', 'M17 -30C15 -22 16 -14 20 -10', 2.4)],
  // Cushions, piled up high.
  () => [R(TEAL, 6, -16, 88, 16, 8), R(ORANGE, 12, -30, 76, 15, 7.5), R(VIOLET, 18, -43, 64, 14, 7), R(GOLD, 25, -55, 50, 13, 6.5), ...[[6, -8, TEAL], [94, -8, TEAL], [12, -22, ORANGE], [88, -22, ORANGE], [18, -36, VIOLET], [82, -36, VIOLET]].map(([x, y, c]) => O(c, x, y, 3.4)), S('#bfe5d6', 'M18 -8H82', 2), S('#ffe0b8', 'M24 -22.500L30 -26L36 -22.500L42 -26L48 -22.500L54 -26L60 -22.500L66 -26L72 -22.500L76 -25', 2), S('#d9c8f7', 'M28 -36H72', 2), O(RED, 50, -49, 3), S('#fff2cc', 'M34 -49H42M58 -49H66', 2)],
  // A bottle of serum, with a dropper.
  () => [R('#c9772f', 22, -34, 56, 34, 8), P('#a65c1f', 'M62 -34H70Q78 -34 78 -26V-8Q78 0 70 0H58Q66 -16 62 -34Z'), R('#fff3dd', 22, -26, 56, 18), S(PINK, 'M30 -20H56', 3), S('#d9b98d', 'M30 -13.500H48', 2.4), R(GOLD, 38, -44, 24, 11, 2), P('#b98f2b', 'M54 -44H62V-33H54Z'), P(DARK, 'M42 -44V-54Q42 -62 50 -62Q58 -62 58 -54V-44Z'), P('#e79a4a', 'M86 -14C82 -8 82 -2 87 -2C92 -2 92 -8 86 -14Z'), S('#f4b678', 'M28 -31H34', 2.4)],
  // A toy mouse on wheels.
  () => [S('#ef7d95', 'M82 -18C100 -20 90 -38 98 -44', 3.4), P('#a7a2b5', 'M4 -14C10 -40 40 -48 62 -42C82 -36 90 -22 88 -8H14Q2 -8 4 -14Z'), P('#8a8499', 'M58 -8C74 -14 78 -28 70 -39C84 -32 90 -20 88 -8Z'), O('#c9c4d6', 34, -44, 12), O('#f2a3a9', 34, -44, 7), O(DARK, 19, -24, 3), O('#ef7d95', 5, -15, 4), S('#6c667b', 'M14 -15L4 -5M18 -13L12 -3', 1.4), O(RED, 28, -8, 8), O(RED, 72, -8, 8), O('#fff', 28, -8, 3), O('#fff', 72, -8, 3), O(GOLD, 56, -20, 4)],
  // A bath with far too many bubbles.
  () => [P(GOLD, 'M18 -6L14 0H22L26 -6ZM82 -6L86 0H78L74 -6Z'), P('#fff', 'M6 -32H94C94 -12 86 -4 74 -4H26C14 -4 6 -12 6 -32Z'), P('#e3dbe4', 'M76 -32H94C94 -12 86 -4 74 -4H60C74 -12 78 -20 76 -32Z'), ...[[18, -36, 8], [32, -40, 10], [48, -38, 9], [62, -42, 10], [76, -36, 8], [40, -50, 6], [56, -52, 6]].map(([x, y, r], i) => O(i % 2 ? '#e9f7ff' : '#d5effa', x, y, r)), R('#fff', 3, -36, 94, 7, 3.5), S('#9ba3b2', 'M88 -36V-52Q88 -58 81 -58T74 -52', 3.4), P('#ffd23f', 'M20 -38C18 -46 26 -50 30 -46C36 -46 36 -38 30 -36H22Z'), P(ORANGE, 'M20 -45L14 -43L20 -41Z')],
  // A tin of fish, opened by somebody without thumbs.
  () => [P('#c9ced8', 'M8 -30V-8C8 2 92 2 92 -8V-30Z'), P('#9ba3b2', 'M70 -24V-2C84 -3 92 -6 92 -8V-30Z'), P('#4f8fd6', 'M8 -24V-8C8 2 92 2 92 -8V-24C92 -14 8 -14 8 -24Z'), O('#dfe3ea', 50, -30, 42, 9), O('#8c96a8', 50, -30, 36, 6.5), P('#f3a07a', 'M22 -31C34 -38 66 -38 78 -31C66 -26 34 -26 22 -31Z'), P('#dfe3ea', 'M14 -36C12 -58 60 -66 86 -52L80 -38C62 -50 30 -48 14 -36Z'), S('#9ba3b2', 'M56 -55a5 4 0 1 0 10 1a5 4 0 1 0 -10 -1', 2.4), P('#fff', 'M34 -9C40 -15 52 -14 56 -9L63 -13V-3L56 -7C52 -2 40 -2 34 -9Z')],
  // A table with a mirror, for a face like this.
  () => [R(WOOD, 8, -20, 84, 7, 3), R('#c4824d', 14, -14, 24, 14, 2), R('#c4824d', 62, -14, 24, 14, 2), O(GOLD, 26, -7, 2), O(GOLD, 74, -7, 2), O(GOLD, 50, -42, 19, 21), O('#d5effa', 50, -42, 15.5, 17.5), P('#fff', 'M42 -52L52 -57L42 -36L38 -42Z', { 'fill-opacity': 0.8 }), P('#37303f', 'M41 -26C40 -36 43 -40 43 -46L48 -41H54L59 -46C59 -40 62 -36 61 -26Z'), O('#ffd23f', 47.5, -36, 1.8, 2.2), O('#ffd23f', 55, -36, 1.8, 2.2), R(PINK, 14, -28, 9, 8, 2), R(MINT, 74, -32, 7, 12, 2), R(GOLD, 83, -26, 5, 6, 1)],
  // A city gate with green tiles.
  () => [R('#e9a77c', 6, -48, 88, 48, 2), P('#cc8259', 'M74 -48H94V0H74Z'), R('#2f8f83', 2, -54, 96, 8, 2), P('#2f8f83', 'M4 -54V-60H12V-54ZM20 -54V-60H28V-54ZM36 -54V-60H44V-54ZM56 -54V-60H64V-54ZM72 -54V-60H80V-54ZM88 -54V-60H96V-54Z'), P('#2f6f9f', 'M28 0V-20C24 -34 40 -38 50 -44C60 -38 76 -34 72 -20V0Z'), P(DARK, 'M34 0V-18C31 -29 42 -32 50 -37C58 -32 69 -29 66 -18V0Z'), ...[[16, -34], [84, -34], [16, -18], [84, -18]].flatMap(([x, y]) => [P('#fff6ee', `M${x} ${y - 6}L${x + 6} ${y}L${x} ${y + 6}L${x - 6} ${y}Z`), O('#d9684a', x, y, 2.2)]), O('#ffd23f', 46, -12, 2), O('#ffd23f', 54, -12, 2)],
  // A birthday cake with a fish on top.
  () => [R('#dfe3ea', 4, -4, 92, 4, 2), R('#f7dcae', 12, -24, 76, 20, 4), P('#e0b67c', 'M70 -24H84Q88 -24 88 -20V-8Q88 -4 84 -4H66Z'), P(ROSE, 'M12 -24H88V-17Q84 -11 80 -17Q75 -10 70 -17Q65 -11 60 -17Q55 -10 50 -17Q45 -11 40 -17Q35 -10 30 -17Q25 -11 20 -17Q16 -11 12 -17Z'), R('#fff3dd', 26, -42, 48, 18, 4), P(MINT, 'M26 -42H74V-36Q70 -31 66 -36Q62 -30 58 -36Q54 -31 50 -36Q46 -30 42 -36Q38 -31 34 -36Q30 -30 26 -36Z'), P('#6fb1dd', 'M34 -50C40 -58 54 -58 58 -50L66 -56V-44L58 -49C54 -42 40 -42 34 -50Z'), O(DARK, 41, -51, 1.5), O(RED, 22, -9, 2.4), O(GOLD, 40, -9, 2.4), O(TEAL, 58, -9, 2.4), O(RED, 76, -9, 2.4)],
  // A brass lantern.
  () => [R('#b8842c', 26, -5, 48, 5, 2), P(GOLD, 'M30 -5L20 -30L34 -48H66L80 -30L70 -5Z'), P('#c99527', 'M62 -48H66L80 -30L70 -5H58L66 -30Z'), P('#fff0b0', 'M36 -10L29 -29L39 -43H47V-10ZM53 -10V-43H60L67 -29L61 -10Z'), S('#b8842c', 'M29 -29H47M53 -29H67', 2), P('#b8842c', 'M36 -48Q50 -62 64 -48Z'), S('#b8842c', 'M46 -57a4 4 0 1 1 8 0', 2.4), ...[[33, -20], [42, -36], [57, -20], [60, -36]].map(([x, y]) => O('#e8862e', x, y, 1.8))],
  // Slippers with pointed toes.
  () => [P('#f5c84b', 'M2 -12C4 -24 14 -20 24 -22C40 -26 44 -42 60 -40C78 -38 82 -18 78 -6H14Q0 -4 2 -12Z'), P('#c9772f', 'M40 -26C46 -36 52 -37 60 -36C72 -34 76 -20 74 -14C62 -20 50 -24 40 -26Z'), P(PINK, 'M22 -8C24 -20 34 -16 44 -18C60 -22 64 -36 78 -34C94 -32 98 -14 96 0H34Q20 0 22 -8Z'), P('#8d2350', 'M59 -21C65 -31 71 -32 78 -31C88 -29 93 -16 91 -9C80 -15 69 -19 59 -21Z'), S('#ffd1e0', 'M34 -7H88', 2), O(GOLD, 44, -12, 3), O('#fff', 24, -15, 3)],
  // A house with ears.
  () => [P(BRICK, 'M12 -36L14 -60L34 -46ZM88 -36L86 -60L66 -46Z'), P('#f2a3a9', 'M17 -46L18 -54L26 -48ZM83 -46L82 -54L74 -48Z'), P('#fff3dd', 'M10 0V-32Q10 -48 30 -48H70Q90 -48 90 -32V0Z'), P('#e3cfae', 'M74 -48Q90 -46 90 -32V0H72Q80 -24 74 -48Z'), P(DARK, 'M38 0V-14Q38 -22 50 -22Q62 -22 62 -14V0Z'), O(SKY, 28, -32, 7), O(SKY, 72, -32, 7), S(DARK, 'M28 -38V-26M72 -38V-26', 2.6), P('#ef7d95', 'M46.500 -30H53.500L50 -26Z'), S('#a08a80', 'M20 -24L6 -26M20 -20L7 -18M80 -24L94 -26M80 -20L93 -18', 1.6), paws(ROSE, 50, -12, 0.8)],
];
export const pictures = PICTURES; // for the script that makes the outlines
const at = (cx, w, y) => `translate(${(cx - w / 2).toFixed(1)} ${y}) scale(${(w / 100).toFixed(4)})`;
const picture = (cx, w, y, number) => group({ transform: at(cx, w, y) }, ...PICTURES[turn(number, PICTURES.length)]());
let clips = 0;
// Filled from the floor up as far as its treats reach, over an outline of the whole.
function rising(cx, w, y, count, number, fresh) {
  const h = w * 0.62;
  const id = `treated-${++clips}`;
  const level = el('rect', { x: cx - w / 2 - 4, y: y - (h * count) / UNIT, width: w + 8, height: (h * count) / UNIT });
  if (fresh) { level.setAttribute('class', 'rise'); level.style.setProperty('--step', `${h / UNIT}px`); }
  return [group({ class: 'cc-wish', transform: at(cx, w, y) }, el('path', { class: 'plan', d: PLANS[turn(number, PICTURES.length)] })), el('clipPath', { id }, level), group({ 'clip-path': `url(#${id})` }, picture(cx, w, y, number))];
}
function mini(total) {
  const now = total % UNIT || (total ? UNIT : 0);
  return el('svg', { viewBox: '0 0 80 50', class: 'mini', 'aria-hidden': 'true' }, ...rising(40, 74, 48.5, now, Math.max(0, Math.ceil(total / UNIT) - 1)));
}

// ---------- the living room ----------
const since = (ms, shift = 0) => `animation-delay: -${Math.round((Date.now() + shift) % ms)}ms`; // where an animation is by now, as the banner is drawn again and again
const themed = (cls, d) => el('path', { class: cls, d });
const arch = (x, i) => group({ class: `cc-window-${i}`, transform: `translate(${x} 0)` },
  themed('cc-frame', 'M-42 170V112C-42 88 -20 80 0 70C20 80 42 88 42 112V170Z'), el('path', { d: 'M-36 165V113C-36 92 -17 85 0 76.500C17 85 36 92 36 113V165Z', fill: 'url(#cc-sky)' }),
  ...(i === 1 ? [el('circle', { class: 'cc-moon', cx: 14, cy: 106, r: 8 })] : []), themed('cc-town', i % 2 ? 'M-36 165V146H-26V138H-14V148H-8V120H2V148H14V140H26V146H36V165Z' : 'M-36 165V142H-22V150H-12V136H4V146H14V130H18L22 124L26 130H30V146H36V165Z'),
  ...[[-20, 144], [-3, 126], [20, 145], [-29, 151], [8, 152]].map(([wx, wy], k) => el('rect', { class: 'cc-lit', x: wx, y: wy, width: 3, height: 4, rx: 1.5, style: since(11000, (k * 5 + i * 3) * 900) })), themed('cc-bars', 'M0 77V165M-36 122H36'), themed('cc-sill', 'M-50 168H50V174H-50Z'));
/** Skincare within reach, as long as no cat gets there first. */
const shelf = (x, i) => group({ class: `cc-shelf-${i}`, transform: `translate(${x} 0)` }, ...[[cream, -56], [serum, -18], [mist, 18]].map(([thing, dx]) => group({ transform: `translate(${dx} 78) scale(.62)` }, ...thing())), themed('cc-sill', 'M-54 144H50V149H-54Z'));
const lantern = (x, i) => group({ class: `cc-lantern-${i}` }, group({ transform: `translate(${x} 60)` }, group({ class: 'cc-swing', style: since(5400, i * 1700) }, el('circle', { fill: 'url(#cc-halo)', cy: 40, r: 58 }), S('#b8842c', 'M0 0V22', 2), P(GOLD, 'M-7 22H7L16 38L0 62L-16 38Z'), P('#fff0b0', 'M-5 27L-11 38L-3 51V27ZM5 27L11 38L3 51V27Z'))));
const TILES = ['#2f8f83', '#d9684a', '#2f6f9f', GOLD];
const star = (x, y, c) => [R(c, x - 6, y - 6, 12, 12), R(c, x - 6, y - 6, 12, 12, 0, { transform: `rotate(45 ${x} ${y})` }), el('circle', { class: 'cc-tile', cx: x, cy: y, r: 2.8 })];
/** A cat on the windowsill. It sees everything. */
const guard = (x) => group({ class: 'cc-guard', transform: `translate(${x} 168) scale(.42)` }, el('path', { class: 'cc-tail', style: since(3600), d: 'M24 -6C44 -2 44 24 30 34', fill: 'none', stroke: '#37303f', 'stroke-width': 9, 'stroke-linecap': 'round' }), P('#37303f', 'M-26 0C-32 -30 -16 -42 0 -42C16 -42 32 -30 26 0ZM-34 -62L-32 -98L-10 -80ZM34 -62L32 -98L10 -80Z'), O('#37303f', 0, -60, 36, 27), P('#fff', 'M0 -32C6 -34 9 -29 6 -24C4 -19 0 -17 -3 -21C-7 -25 -6 -31 0 -32Z'),
  group({ class: 'cc-blink', style: since(5200) }, O('#ffd23f', -14, -60, 6.6, 7.4), O('#ffd23f', 14, -60, 6.6, 7.4), O('#17131c', -14, -60, 2.7, 6), O('#17131c', 14, -60, 2.7, 6)), P('#ef7d95', 'M-3.500 -51H3.500L0 -47Z'));
function scene(total, fresh) {
  const done = Math.floor(total / UNIT);
  const far = standing(done).map((number, i) => ({ number, i, w: widthOf(i) })).sort((a, b) => a.w - b.w).map(({ number, i, w }) => {
    const node = group({ class: 'far' }, picture(0, w, 0, number));
    LAYOUTS.forEach((l, k) => node.style.setProperty(`--x${k}`, `${placeOf(k, i).x}px`));
    node.style.setProperty('--y', `${(206 + w / 27).toFixed(1)}px`);
    return node;
  });
  const small = (...kids) => group({ transform: 'translate(330 57.7) scale(.74)' }, ...kids);
  return el('svg', { viewBox: '0 62 1600 198', class: 'scene cc-room', preserveAspectRatio: 'xMaxYMax slice', 'aria-hidden': 'true' },
    el('defs', {}, el('radialGradient', { id: 'cc-halo' }, el('stop', { offset: 0.2, class: 'cc-halo-a' }), el('stop', { offset: 1, class: 'cc-halo-b' })), gradient('cc-wall', {}, [0, 'cc-wall-a'], [1, 'cc-wall-b']), gradient('cc-side', { x2: 1, y2: 0 }, [0, 'cc-side-a'], [0.24, 'cc-side-a'], [0.5, 'cc-side-b']), gradient('cc-sky', {}, [0, 'cc-sky-a'], [1, 'cc-sky-b']), gradient('cc-floor', {}, [0, 'cc-floor-a'], [1, 'cc-floor-b'])),
    el('rect', { y: 62, width: 1600, height: 198, fill: 'url(#cc-wall)' }), ...[640, 965, 1290].map(arch), ...[800, 1450].map(shelf), group({ class: 'cc-window-1' }, guard(985)), guard(1306),
    themed('cc-band', 'M0 178H1600V206H0Z'), group({ class: 'cc-stars' }, ...Array.from({ length: 67 }, (_, i) => star(12 + i * 24, 192, TILES[(i * 3) % 4])).flat()),
    el('rect', { y: 62, width: 1600, height: 198, fill: 'url(#cc-side)' }), ...[720, 1128, 1375, 1545].map(lantern),
    el('rect', { y: 205, width: 1600, height: 27, fill: 'url(#cc-floor)' }), themed('cc-rug', 'M470 226Q470 212 500 212H1530Q1560 212 1560 226V232H470Z'),
    small(...far, ...rising(960, 270, 222, total % UNIT, done, fresh)), themed('cc-front', 'M0 231H1600V260H0Z'));
}

// ---------- the evening: Tissam glides from cat to cat, and the cats knead, wiggle and jump ----------
const between = ([a, b]) => a + Math.random() * (b - a);
const ease = (t) => t * t * (3 - 2 * t);
const GLIDE = [70, 105]; // px a second: a sofa is in no hurry
const VISIT = [3000, 5400]; // ms with a cat
const PAT = 1500; // ms of patting it on the head
const PLAY = 0.62; // how many visits come with something else: the fishing rod, or a cat and a jar
const WARN = 1700; // ms from her words to the feather, enough to read them
const ROD = { out: 420, jump: 1000, away: 3500, gone: 3950 }; // ms since the rod was swung
const JAR = { up: 450, push: 900, over: 2700, down: 3250, print: 3700, gone: 5600 }; // ms since a cat showed up on the back of the sofa
const rounds = new Map(); // session -> { at, from, to, start, end, rest, plan: 'rod', 'jar' or null, rod, jar: when it started, sid: the cat visited }, so a redraw finds everybody where they were
// The words around the fishing rod, see banter.js: `before` says whether she could speak (if not she waits), `after` is called when the cat jumps.
let words = { before: () => false, after: () => {} };
export const onRod = (tell) => { words = tell; };
/** Whom the session is with, for what is said: { wait, agent }, see banter.js. */
export const nextCat = (sid, after) => ({ wait: after, agent: rounds.get(sid)?.sid });
function visit(lead, now, passed) {
  const { sid, node, cats, low, high } = lead;
  if (still() || !lead.row) { rounds.delete(sid); return [0, 0]; }
  let r = rounds.get(sid);
  if (!r) rounds.set(sid, r = { at: [0, 0], from: [0, 0], to: [0, 0], start: 0, end: 0, rest: now + 900, plan: null, rod: Infinity, jar: Infinity, who: 0, sid: null, shown: [0, 0] });
  if (node.matches(':hover, :has(:focus-visible)')) { // waits, so that it can be clicked, and carries on from the same spot
    for (const k of ['start', 'end', 'rest', 'rod', 'jar']) r[k] += passed;
    return r.shown;
  }
  const go = (x, y, who) => {
    const to = [x, Math.min(high, Math.max(low, y))];
    const far = Math.hypot(to[0] - r.at[0], to[1] - r.at[1]);
    Object.assign(r, { from: r.at, to, sid: who, start: now, end: now + Math.max(700, (far / between(GLIDE)) * 1000), rod: Infinity, jar: Infinity, told: false });
    const room = to[1] - low > 26; // for a cat above the card
    r.plan = !who || Math.random() > PLAY ? null : room && Math.random() < 0.45 ? 'jar' : 'rod';
    r.rest = r.end + PAT + between(VISIT);
  };
  if (!cats.length) { if (r.to[0] || r.to[1]) go(0, 0, null); } // back to where the blanket is
  else if (now >= r.rest || (r.sid && !cats.some((d) => d.sid === r.sid))) { // time for the next one, or this one has finished
    const others = cats.filter((d) => d.sid !== r.sid);
    const next = others[Math.floor(Math.random() * others.length)] ?? cats[0];
    go(between([3, 12]), next.y + between([-8, 8]), next.sid);
  }
  if (r.plan && now > r.end + PAT && now < r.rest) {
    if (r.plan === 'jar') {
      const free = CATS.map((_, i) => i).filter((i) => !lead.here.has(i)); // a cat that is not at work here, Pepper if possible
      Object.assign(r, { plan: null, jar: now, who: free[0] ?? 0, rest: now + JAR.gone + 500 });
    } else if (words.before(sid, r.sid)) Object.assign(r, { plan: null, rod: now + WARN, rest: now + WARN + ROD.gone + 2600 }); // stays for the answer
  }
  const t = Math.min(1, Math.max(0, (now - r.start) / (r.end - r.start || 1)));
  r.at = [0, 1].map((i) => r.from[i] + (r.to[i] - r.from[i]) * ease(t));
  let [dx, dy] = [0, 0];
  if (t < 1) dx = 3 * Math.sin(t * Math.PI) * Math.sin(now / 210); // over the edge of the rug
  else if (r.sid && now - r.end < PAT) { const pat = Math.sin(((now - r.end) / PAT) * 3 * Math.PI); dx = 4 * pat * pat; } // there, there, there
  else if (r.sid) dy = 1.4 * Math.sin((now - r.end) / 900); // breathes, half asleep
  const cast = now - r.rod;
  if (cast > 0 && cast < 700) dx += 6 * Math.exp(-cast / 180) * Math.sin(cast / 60);
  r.shown = [r.at[0] + dx, r.at[1] + dy];
  return r.shown;
}
const chance = (seed, k) => { const x = Math.sin((seed + 1) * 12.9898 + (k % 9973) * 78.233) * 43758.5453; return x - Math.floor(x); };
// A cat kneads for a while, one paw and then the other. Now and then its back end wiggles, and it pounces on nothing at all. Follows from the clock.
function knead(now, sid) {
  const seed = pick(sid, 1000, 11);
  const beat = now / (3600 + seed * 1.4) + seed / 1000;
  const k = Math.floor(beat);
  const t = beat - k;
  if (chance(seed, k) > 0.4) { const soft = Math.min(1, t * 6, (1 - t) * 6); return [1.8 * soft * Math.sin(now / 260 + seed), 1.7 * soft * Math.abs(Math.sin(now / 260 + seed))]; }
  if (t < 0.45) return [3 * Math.min(1, t * 5) * Math.sin(now / 38), 2 * Math.min(1, t * 4)]; // the wiggle
  const p = (t - 0.45) / 0.2;
  if (p < 1) return [-9 * ease(p), 2 - 11 * Math.sin(p * Math.PI)];
  return [-9 * (1 - ease(Math.min(1, (t - 0.65) / 0.3))), 0];
}
/** How high a cat jumps for the feather. */
const jump = (ms) => { const p = ((ms - ROD.jump) % 820) / 820; return ms > ROD.jump && ms < ROD.away - 60 && p < 0.55 ? 13 * Math.sin((p / 0.55) * Math.PI) : 0; };
const zeal = new Map(); // cat -> how much of the movement it makes: none, some, or all of it while somebody is there
function move(now, passed) {
  for (const s of stage) {
    if (s.boss) s.own = s.at = visit(s, now, passed);
    else {
      const r = rounds.get(s.lead.sid);
      const goal = !s.moves || still() || s.node.querySelector(':scope > .box').matches(':hover, :focus-visible') ? 0 : r?.sid === s.sid ? 1 : 0.65;
      const was = zeal.get(s.sid) ?? goal;
      const share = was + Math.sign(goal - was) * Math.min(Math.abs(goal - was), passed / 500);
      zeal.set(s.sid, share);
      const cast = r?.sid === s.sid ? now - r.rod : -1;
      s.own = !share ? [0, 0] : (cast > 0 && cast < ROD.gone ? [1.500 * Math.sin(now / 45) * (cast < ROD.jump ? 1 : 0), -jump(cast)] : knead(now, s.sid)).map((v) => v * share);
      s.at = s.parent ? [s.own[0] + s.parent.at[0], s.own[1] + s.parent.at[1]] : s.own; // agents of an agent move along with it
    }
    const [x, y] = s.own;
    s.node.style.translate = x || y ? `${x.toFixed(2)}px ${y.toFixed(2)}px` : '';
  }
  carryBubbles(stage);
}

// ---------- the yarn from the sofa to each cat: twisted, and balls of it roll along to whoever is working ----------
const APART = 118; // px between balls
const PACE = 38; // px a second
let stage = []; // who moves: { node, sid, at: [x, y] }, parents first
let fans = []; // the yarn from one box: { a, from, stacked, pin, rod, jar, runs: [{ b, to, working, seed, yarn, twist, end, balls }] }
let running = false;
let before = 0;
/** Draws the yarn of every session on the board. Needs the board to be on the page, as it measures the boxes. */
export function drawYarn(live) {
  live.querySelectorAll('.cc-lines').forEach((s) => s.remove());
  stage = [];
  fans = [];
  if (!live.isConnected || document.documentElement.dataset.theme !== 'cats') return;
  for (const n of live.querySelectorAll('.box, .branch, .branch li')) { n.style.translate = ''; n.style.rotate = ''; } // measured at rest
  for (const tree of live.querySelectorAll('.tree')) {
    const session = tree.querySelector(':scope > .box.session');
    const o = tree.getBoundingClientRect();
    const r = session.getBoundingClientRect();
    const link = parseFloat(getComputedStyle(tree).getPropertyValue('--link-y')) || 34;
    const row = getComputedStyle(tree).flexDirection === 'row'; // where boxes are stacked (phones) nobody has room to move
    const here = new Set([...tree.querySelectorAll('.box.agent [data-look]')].map((n) => Number(n.dataset.look)));
    const lead = { node: session, sid: session.dataset.sid, boss: true, row, cats: [], here, low: Math.min(0, o.top - r.top) - 4, high: Math.max(0, o.bottom - r.bottom) + 4, at: [0, 0] };
    stage.push(lead);
    const known = new Map([[session, lead]]);
    const svg = el('svg', { class: 'cc-lines', width: Math.ceil(o.width), height: Math.ceil(o.height), 'aria-hidden': 'true' });
    let drawn = false;
    for (const list of tree.querySelectorAll('.branch')) { // every box that has agents of its own, parents first
      const owner = list.parentElement.querySelector(':scope > .box');
      const boxes = [...list.querySelectorAll(':scope > li > .box.agent')];
      if (!owner || !boxes.length) continue;
      for (const one of boxes) {
        const working = one.classList.contains('working');
        const who = { node: one.parentElement, sid: one.dataset.sid, lead, moves: row && working, parent: owner === session ? null : known.get(owner), at: [0, 0] };
        known.set(one, who);
        stage.push(who);
        if (owner === session && working) lead.cats.push({ sid: who.sid, y: one.getBoundingClientRect().top - r.top });
      }
      svg.append(...yarn(o, owner, boxes, link, known));
      drawn = true;
    }
    if (drawn) tree.append(svg);
  }
  before = Date.now();
  show(before, 0);
  if (stage.length && !running && !still()) { running = true; requestAnimationFrame(frame); }
}
const ballOf = () => group({ class: 'cc-roll' }, el('circle', { r: 9 }), el('path', { d: 'M-7.500 -3.500Q0 -8.500 7.500 -2.500M-8.500 1.500Q0 -4.500 8.500 2.500M-5.500 6.500Q1 1 6.500 6' }));
function yarn(o, owner, boxes, link, known) {
  const from = owner.getBoundingClientRect();
  const rects = boxes.map((b) => b.getBoundingClientRect());
  const stacked = rects[0].left < from.right;
  const lead = owner.classList.contains('session');
  const a = stacked ? { x: Math.max(from.left - o.left + 8, rects[0].left - o.left - 20), y: from.bottom - o.top + 4 } : { x: from.right - o.left + 5, y: from.top - o.top + (lead ? from.height / 2 : link) };
  const plays = lead && !stacked && boxes.some((b) => b.classList.contains('working'));
  const fan = { a, from: known.get(owner), stacked, h: from.height, pin: el('circle', { class: 'cc-knot', r: 4.5 }), rod: plays ? group({ class: 'cc-rod' }) : null, jar: plays ? group({ class: 'cc-jar' }) : null,
    runs: boxes.map((one, i) => ({ b: { x: rects[i].left - o.left - 5, y: rects[i].top - o.top + link }, to: known.get(one), working: one.classList.contains('working'), seed: pick(one.dataset.sid, 1000, 11) })) };
  for (const run of fan.runs) {
    run.yarn = el('path', { class: 'cc-yarn' });
    run.twist = el('path', { class: 'cc-twist' });
    run.end = el('circle', { class: 'cc-knot', r: 3.2 });
    run.balls = run.working ? Array.from({ length: Math.max(1, Math.ceil((Math.hypot(run.b.x - a.x, o.height) * 1.1) / APART)) }, ballOf) : [];
  }
  fans.push(fan);
  return [...fan.runs.toSorted((p, q) => p.working - q.working).map((run) => group({ class: `cc-run${run.working ? ' working' : ''}` }, run.yarn, run.twist, run.end, ...run.balls)), fan.pin, ...(plays ? [fan.jar, fan.rod] : [])];
}
/** Puts everybody and the yarn where they belong at this moment. */
function show(now, passed) {
  move(now, passed);
  const put = (node, { x, y }) => { node.setAttribute('cx', f1(x)); node.setAttribute('cy', f1(y)); };
  for (const fan of fans) {
    const start = { x: fan.a.x + fan.from.at[0], y: fan.a.y + fan.from.at[1] };
    const ends = fan.runs.map(({ b, to }) => ({ x: b.x + to.at[0], y: b.y + to.at[1] }));
    const reach = Math.max(1, ...ends.map((b) => Math.abs(b.y - start.y)));
    put(fan.pin, start);
    if (fan.jar) pushing(fan, start, now);
    if (fan.rod) fishing(fan, start, ends, now);
    fan.runs.forEach((run, i) => {
      const row = course(start, ends[i], 0.6 - 0.3 * (Math.abs(ends[i].y - start.y) / reach), fan.stacked);
      const loose = run.working && !still() ? 2.2 : 0; // hangs a little loose, and swings
      const n = 26;
      const d = `M${Array.from({ length: n + 1 }, (_, k) => { const [x, y] = pointAt(row, k / n); const free = loose * Math.sin((k / n) * Math.PI) * Math.sin(now / 520 + k * 0.7 + run.seed); return `${f1(x + free)} ${f1(y + free)}`; }).join('L')}`;
      run.yarn.setAttribute('d', d);
      run.twist.setAttribute('d', d);
      put(run.end, ends[i]);
      const length = lengthOf(row);
      run.balls.forEach((ball, k) => {
        const gone = still() ? (k + 0.6) * APART : ((now / 1000) * PACE + run.seed + k * APART) % (run.balls.length * APART);
        const room = Math.min(1, Math.max(0, gone / 16), Math.max(0, (length - gone) / 16));
        ball.style.opacity = room.toFixed(2);
        if (!room) return;
        const [x, y] = pointAt(row, gone / length);
        ball.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${((gone / 9) * 57.3).toFixed(1)}) scale(${(0.6 + 0.4 * room).toFixed(2)})`);
      });
    });
  }
}
/** The fishing rod: swung over to the cat, a feather that dangles in front of its nose, and back again. */
function fishing({ rod, from, runs }, start, ends, now) {
  const r = rounds.get(from.sid);
  const ms = r?.sid ? now - r.rod : -1;
  const i = runs.findIndex((run) => run.to.sid === r?.sid);
  const on = ms > 0 && ms < ROD.gone && i >= 0;
  rod.style.opacity = on ? 1 : 0;
  if (!on) return;
  if (ms > ROD.jump && !r.told) { r.told = true; words.after(from.sid, r.sid); }
  if (!rod.firstChild) rod.append(el('path', { class: 'cc-stick' }), el('path', { class: 'cc-grip' }), el('path', { class: 'cc-string' }), group({}, P('#4fb59b', 'M0 0C-12 10 -12 26 -4 36C2 26 4 12 0 0Z'), P('#f5c84b', 'M0 0C12 8 16 22 10 32C2 24 -2 12 0 0Z'), O(RED, 0, 0, 4.5)));
  const [stick, grip, string, lure] = rod.children;
  const out = ms < ROD.out ? ease(ms / ROD.out) : ms > ROD.away ? 1 - ease((ms - ROD.away) / (ROD.gone - ROD.away)) : 1;
  const hand = { x: start.x - 8, y: start.y - 26 };
  const goal = { x: ends[i].x + 2, y: runs[i].b.y - 50 }; // beside the cat, clear of what it says
  const turn = (1 - out) * -1.5; // from behind her shoulder
  const [vx, vy] = [goal.x - hand.x, goal.y - hand.y];
  const tip = { x: hand.x + vx * Math.cos(turn) - vy * Math.sin(turn), y: hand.y + vx * Math.sin(turn) + vy * Math.cos(turn) };
  const bend = { x: (hand.x + tip.x) / 2 - 8, y: Math.min(hand.y, tip.y) - 14 };
  stick.setAttribute('d', `M${f1(hand.x)} ${f1(hand.y)}Q${f1(bend.x)} ${f1(bend.y)} ${f1(tip.x)} ${f1(tip.y)}`);
  grip.setAttribute('d', `M${f1(hand.x - (bend.x - hand.x) * 0.12)} ${f1(hand.y - (bend.y - hand.y) * 0.12)}L${f1(hand.x + (bend.x - hand.x) * 0.2)} ${f1(hand.y + (bend.y - hand.y) * 0.2)}`);
  const swing = (ms < ROD.jump ? 0.7 * Math.exp(-ms / 900) : 0.34) * Math.sin(ms / 190);
  const long = 30 * out - 0.6 * jump(ms);
  const end = { x: tip.x + Math.sin(swing) * long, y: tip.y + Math.cos(swing) * long };
  string.setAttribute('d', `M${f1(tip.x)} ${f1(tip.y)}L${f1(end.x)} ${f1(end.y)}`);
  lure.setAttribute('transform', `translate(${f1(end.x)} ${f1(end.y)}) rotate(${f1(-swing * 80)}) scale(.62)`);
  rod.style.opacity = Math.min(1, ms / 120, (ROD.gone - ms) / 160).toFixed(2);
}
/** A cat comes up behind the sofa, and pushes a jar of cream off the edge, bit by bit. */
function pushing({ jar, from, h }, start, now) {
  const r = rounds.get(from.sid);
  const ms = r?.sid ? now - r.jar : -1;
  const on = ms > 0 && ms < JAR.gone;
  jar.style.opacity = on ? 1 : 0;
  if (!on) return;
  if (jar.dataset.who !== String(r.who) || !jar.firstChild) {
    jar.dataset.who = r.who;
    const c = CATS[r.who];
    jar.replaceChildren(...cut('M-140 -80H60V3H-140Z', group({}, group({ transform: 'scale(.4)' }, ...sitting(c, 'working', false)))), group({}, S(c.fur, 'M-34 -7H-8', 9), S(c.line ?? c.shade, 'M-8 -10V-8M-7 -6V-4', 1.4)),
      group({}, group({ transform: 'scale(.58) translate(-27 -106)' }, ...cream())), el('path', { class: 'cc-splat', d: 'M-26 0C-34 -8 -20 -10 -18 -16C-12 -10 -6 -20 0 -13C6 -20 12 -12 18 -14C24 -10 34 -8 26 0Z' }), group({ class: 'cc-print' }, ...pads(0, 0, 1.3)));
  }
  const [, cat, paw, pot, splat, print] = jar.children;
  jar.setAttribute('transform', `translate(${f1(start.x - 5)} ${f1(start.y - h / 2)})`);
  const up = ms < JAR.up ? ease(ms / JAR.up) : ms > JAR.print ? 1 - ease(Math.min(1, (ms - JAR.print) / 400)) : 1;
  cat.firstChild.setAttribute('transform', `translate(-86 ${f1(-33 + 40 * (1 - up))})`);
  // Three pushes, each a little further, with a look at you in between.
  const p = Math.max(0, Math.min(1, (ms - JAR.push) / (JAR.over - JAR.push)));
  const step = Math.min(2, Math.floor(p * 3));
  const part = Math.min(1, (p * 3 - step) / 0.45);
  const far = p >= 1 ? 22 : 7 * (step + ease(Math.max(0, part)));
  const back = ms > JAR.over ? Math.min(1, (ms - JAR.over) / 350) : 0;
  paw.setAttribute('transform', `translate(${f1(-20 + far - 26 * back)} 0)`);
  paw.style.opacity = ms < JAR.push - 200 ? 0 : 1 - back;
  const fall = Math.max(0, Math.min(1, (ms - JAR.over) / (JAR.down - JAR.over)));
  pot.setAttribute('transform', `translate(${f1(-20 + far + 20 * fall)} ${f1((h - 4) * fall * fall)}) rotate(${f1(12 * Math.max(0, far - 14) / 8 + 130 * fall)})`);
  pot.style.opacity = fall >= 1 ? 0 : Math.min(1, ms / 250).toFixed(2);
  const wet = Math.max(0, (ms - JAR.down) / 160);
  const leave = Math.min(1, (JAR.gone - ms) / 500);
  splat.setAttribute('transform', `translate(24 ${f1(h + 3)}) scale(${f1(Math.min(1.15, wet) - (wet > 1.6 ? 0.15 : 0))} ${f1(Math.min(1, wet))})`);
  splat.style.opacity = wet ? leave.toFixed(2) : 0;
  print.setAttribute('transform', `translate(58 ${f1(h - 14)}) rotate(24)`);
  print.style.opacity = ms > JAR.print ? Math.min(leave, (ms - JAR.print) / 150).toFixed(2) : 0;
}
function frame() {
  if (!stage.length || !stage[0].node.isConnected || document.documentElement.dataset.theme !== 'cats' || still()) { running = false; return; }
  const now = Date.now();
  show(now, Math.min(1000, now - before));
  before = now;
  requestAnimationFrame(frame);
}

export const cats = {
  figure, mark, ornament, mini, scene, unit: UNIT, lead: true, inOrder: true, label: 'Naps', counting: 'Shaking the box of treats',
  count: (n) => `${n.toLocaleString('en')} ${n === 1 ? 'treat' : 'treats'} earned`, finished: (n) => `${n} ${n === 1 ? 'nap' : 'naps'} completed`,
  rule: `One treat for every 50k tokens, ${UNIT} treats for a nap.`,
};
