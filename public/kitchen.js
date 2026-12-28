// Artwork for the Hell's Kitchen look: dinner service, seen from the pass. The session is the head chef, its agents are
// the line cooks, and the tokens a project uses plate dishes. New class names start with k-, as all stylesheets are loaded.
import { LAYOUTS, el, gradient, placeOf, standing, turn, widthOf } from '/egypt.js';
import { BEARD, EYE, HEAD, carryBubbles, course, f1, group, lengthOf, part, person, pick, pointAt, still } from '/orchestra.js';

const UNIT = 42; // ingredients for one dish
const circle = (cls, cx, cy, r) => el('circle', { class: cls, cx, cy, r });
const oval = (cls, cx, cy, rx, ry) => el('ellipse', { class: cls, cx, cy, rx, ry });
const rect = (cls, x, y, width, height, rx = 0) => el('rect', { class: cls, x, y, width, height, rx });

// ---------- portraits, in profile ----------
const jacket = () => part('k-white', 'M1 40C3 34.500 9.500 32 16 31L23.500 31C29.500 32 34.500 35 36 40Z');
// The four head chefs: tall hat (which comes off, see toss), eyebrows like thunder, in the middle of a shout.
const shouting = (skin, hair, toque, scarf, ...more) => [
  jacket(), part('k-seam', 'M20 32.500L24 40'), part('k-button', 'M17.500 35.500V35.500M18.800 38.500V38.500M25.500 34.800V34.800M27 38V38'),
  part(skin, HEAD), part(...hair), ...more, group({ class: 'k-toque' }, ...toque),
  part('inkfill', EYE), part('k-brow', 'M21.500 14.300L28.300 16.800'), part('k-mouth', 'M30 21.300C27 20.800 24.500 22 24.800 24C25.200 26.300 28 26.800 29.300 25.500Z'),
  part(`k-kerchief ${scarf}`, 'M15 30.500L24.500 29.500L25.500 32.500L21 34L15 33Z'), part('k-shout', 'M34.500 19L39.500 16M35.500 23.500H41M34.500 28L39 30.800'),
];
const CHEFS = [
  () => shouting('k-flushed', ['hair-0', 'M12 13H18.500L17.500 18.500L15.500 21.500L12.600 21Z'], [part('k-white', 'M10.500 7C4.500 6 4.500 -2.500 11 -2.500C12.500 -7.500 21 -8 23 -3.800C29.500 -5 32 3 27.800 6.500L28.500 13.500L11.500 14.500Z'),
    part('k-fold', 'M14.500 1L15.300 8M20 .500V7.500M25 1.500L24.300 7.500M11.300 10.800L28.200 9.800')], 'red', part('k-stubble', 'M17.500 24V24M20 25.400V25.400M22.600 25.800V25.800M19.500 22.800V22.800M22 23.500V23.500')), // stubble
  () => shouting('skin tone-1', ['hair-1', 'M12 13H18.500L17 19.500L13.500 21.500A4.800 4.800 0 1 1 8.500 15.500Z'], [part('k-white', 'M11.500 14.500L9.500 -3C9 -6.500 12.500 -7.800 14.500 -6C16.500 -8 20 -8 21.500 -6C24 -7.800 29.500 -7 29.300 -3L28.500 13.500Z'),
    part('k-fold', 'M14.800 -1.500L15.500 9M20 -1.500V8.500M25 -1.500L24.500 8M11.300 11L28.400 10')], 'blue', part('earring', 'M17.500 23V25')), // a bun and the tallest hat
  () => shouting('skin', ['hair-1', 'M12 13H18.500L17.500 18.500L15.500 21.500L12.600 21Z'], [part('k-white', 'M11.500 14.500L10.500 8.500C2 10 -2 3 3.500 -.500C3 -6 12 -8.500 16 -5C22 -8 29.500 -3 27.500 4L28.500 13.500Z'),
    part('k-fold', 'M7 3C9 5 11 6.500 12.500 7.500M14 .500L16.500 7.500M21.500 0L21.500 7M11.300 10.800L28.200 9.800')], 'blue', part('hair-1', 'M31.500 21.800C28 19.800 23.500 21 20 19.500C19.500 24 24 26.500 31.500 23.500Z')), // a moustache with ends
  () => shouting('skin tone-3', ['hair-4', 'M12 13H18.500L17.500 18.500L15.500 21.500L12.600 21Z'], [part('k-white', 'M10.500 7C4.500 6 4.500 -2.500 11 -2.500C12.500 -7.500 21 -8 23 -3.800C29.500 -5 32 3 27.800 6.500L28.500 13.500L11.500 14.500Z'),
    part('k-kerchief red', 'M11 9.500L28.200 8.500L28.500 13.500L11.500 14.500Z'), part('k-fold', 'M14.500 1L15.300 7M20 .500V6.500M25 1.500L24.300 6.500')], 'red', part('hair-4', BEARD)), // a grey beard, and a red band on the hat
];
// The twelve cooks: hat, hair, scarf and tool are their own.
const HATS = [
  ['k-white', 'M10.800 14C9.500 6.500 14 3.500 20 3.500C26 3.500 29 7 28.600 12L28.500 13.800Z'], // a skull cap
  ['k-band', 'M11 15C10 7 15 4 21 4.300C26.500 4.600 28.800 8 28.600 12.800ZM12 13L5 11.500L7.500 15L4.500 18.500L12 16.500Z'], // a bandana
  ['k-white', 'M11.500 13.500C5.500 11.500 7 4 13 4.800C15.500 .800 22.500 1 24.300 4C29.500 3.500 31 8.500 28.500 10.500L28.300 13.300Z'], // a low toque
  ['k-red', 'M11 15C10 7 15 4 21 4.300C26.500 4.600 28.800 8 28.600 12.800ZM12 13L5 11.500L7.500 15L4.500 18.500L12 16.500Z'], // a red bandana
  ['k-paper-hat', 'M9.500 14L13 4.500L30.500 3L29 12.500Z'], // a paper hat
  ['k-blue', 'M9 14.500C5 10 9 3.500 16.500 3.500C24 2 30.500 5.500 30.500 9.500C30.500 11.500 29.500 12.300 28.500 12.800Z'], // a beret
];
const TAILS = [
  'M12 13.500H18L17 18.500L15.500 21L12.500 20.500Z', // short
  'M12 13.500H18C18.500 19 17 23 16 28C14 31.500 9 32 6.500 30.500C9 26 9.500 20 12 13.500Z', // long
  'M12 13.500H18L17 18.500L13 20.500A4.200 4.200 0 1 1 9 15.500Z', // a bun
  'M12 13.500H18C18.500 18 18 23 17.500 26.500C13.500 28.500 9.500 28 8 27C7.500 22 8 17 12 13.500Z', // a bob
];
const flame = (x, y, s) => group({ transform: `translate(${x} ${y}) scale(${s})` }, part('k-flame', 'M0 0C-6 0 -8 -4.500 -6 -9C-5 -7 -4 -6.500 -3.200 -7C-4 -12 -1 -15.500 2 -18C1.500 -13.500 7 -11 7 -5.500C7 -2 4 0 0 0Z'), part('k-core', 'M.5 0C-2.800 0 -3.500 -3 -2 -5.500C-.5 -5 .5 -7 .8 -9C3.500 -6.500 4.500 0 .5 0Z'));
const TOOLS = [
  () => [flame(38, 28, 0.8), part('k-iron', 'M30 29H46L44 33.500H32Z'), part('k-handle', 'M31.500 31L23.500 36.500')], // a flaming pan
  () => [part('k-handle', 'M29 39L32.500 31.500'), part('k-wire', 'M32.500 31.500C30 24 34 16 38.500 15.500C43 18 41 27 32.500 31.500C33 26 35 20 38.500 15.500M32.500 31.500C37 27 39 21 38.500 15.500')], // a whisk
  () => [part('k-steel', 'M33 31L33.500 12C38.500 15 40 23 39 31Z'), part('k-handle', 'M35.500 32.500V39.500')], // a knife
  () => [part('k-wire', 'M31 39L36 19'), part('k-steel', 'M32 14.500H43.500C43.500 21.500 33 22 32 14.500Z')], // a ladle
  () => [part('k-wood', 'M32.500 39L34 28.500L32.800 23H41.200L40 28.500L41.500 39Z'), part('k-wood', 'M33.500 21.500C33.500 16 40.500 16 40.500 21.500Z'), circle('k-steel', 37, 15.700, 1.500)], // a pepper mill
  () => [flame(37.500, 19.500, 0.75), part('k-steel', 'M35.700 20H39.300V25H35.700Z'), part('k-tomato', 'M33.500 27C33.500 24.500 41.500 24.500 41.500 27V39H33.500Z')], // a blowtorch
  () => [group({ transform: 'rotate(24 37 26)' }, part('k-handle', 'M37 11V40'), rect('k-wood', 33.300, 15.500, 7.400, 19, 2.500))], // a rolling pin
  () => [part('k-steel', 'M31.500 13H44.500V26.500H31.500Z'), circle('k-iron', 42, 15.500, 1.200), part('k-handle', 'M34 27V38.500')], // a cleaver
  () => [part('k-handle', 'M33 39.500L36 25'), part('k-steel', 'M32 12L42.500 14L40 26L32.500 24.500Z'), part('k-slot', 'M35 15.500L34.500 22M37.500 16L36.800 22.500M40 16.500L39 23')], // a spatula
  () => [part('k-smoke', 'M34 20C32 17.500 36 16 34 13M39.500 20C37.500 17.500 41.500 16 39.500 13'), rect('k-iron', 28.500, 26, 17, 2.500, 1), rect('k-steel', 30, 23, 14, 15, 1.500), rect('k-iron', 29, 22, 16, 2.200, 1)], // a stockpot
  () => [part('k-claw', 'M34 25L31 18.500M40 25L43 18.500'), part('k-tomato', 'M31.500 19C27.500 17 28 11.500 31 10L31.500 14L34 11.500C36 15 34.500 18.500 31.500 19ZM42.500 19C46.500 17 46 11.500 43 10L42.500 14L40 11.500C38 15 39.500 18.500 42.500 19ZM33 25C33 21.500 41 21.500 41 25L39.500 34L42 38.500H32L34.500 34Z'), part('k-slot', 'M34 28.500H40M34.500 31.500H39.500')], // a lobster
  () => [part('k-wood', 'M35.500 31H38.500V40H35.500Z'), circle('k-wood', 37, 22.500, 9.500), circle('k-crust', 37, 22.500, 7.800), circle('k-core', 37, 22.500, 6.300), ...[[34.500, 20], [39.500, 21], [36.500, 25.800]].map(([x, y]) => circle('k-tomato', x, y, 1.500))], // a pizza on its peel
];
const OUTFITS = [[0, 2], [1, 0], [2, 0], [3, 1], [4, 0], [5, 1], [0, 0], [4, 3], [1, 0], [2, 0], [3, 2], [5, 0]]; // hat and hair of each, see person()
const cook = (state, look, { skin, tint, face } = person(look), [hat, tail] = OUTFITS[look % OUTFITS.length]) => [
  jacket(), part(skin, HEAD), part(tint, TAILS[tail]), part(...HATS[hat]), ...face,
  ...(state === 'done' ? [part('ink', 'M23.500 18.300C24.600 16.800 26.500 16.800 27.500 18.200M25.500 23C26.500 24.600 28 24.500 29.200 23.500'),
    part('k-steel', 'M29.500 28.500H46.500L43 31.500H33Z'), part('k-tomato', 'M34 28.500C34 22.500 42 22.500 42 28.500Z'), part('k-leaf', 'M38 24C37.500 20.500 40 19 42.500 19.300C42.500 22 41 24 38 24Z'), part(skin, 'M35 31.500H41L39 40H34Z')]
    : state === 'quiet' ? [part('ink', 'M23.500 17.700C24.600 19.200 26.500 19.200 27.500 18M27.500 23.900L29.200 24')]
      : [part('inkfill', EYE), part('ink', 'M23.300 15.400L27.500 15.200M27 24.200L29.300 24'), ...TOOLS[look % TOOLS.length]()]),
  part(`k-kerchief ${look % 2 ? 'red' : 'blue'}`, 'M14.500 30L24 29L25 32L20.500 35L15 33Z'),
];
function figure(role, state, look = 0) {
  const bust = (cls, box, ...kids) => el('svg', { viewBox: box, class: `bust ${cls}`, 'aria-hidden': 'true' }, ...kids);
  if (state === 'failed') return bust('k-burnt', '0 0 40 40', part('k-smoke', 'M13 20C9.500 16 16.500 13 13 8.500M20 19C16.500 14.500 23.500 11 20 6M27 20C23.500 16 30.500 13 27 8.500'), part('k-iron', 'M6.500 23H31.500L29 31H9Z'), part('k-handle', 'M31 25.500L37.500 23'));
  if (role === 'boss') return bust('k-chef', '-2 -8 44 48', ...CHEFS[look % CHEFS.length]());
  const shown = ['done', 'quiet'].includes(state) ? state : 'working';
  return bust('k-cook', '-6 0 44 44', group({ transform: 'translate(40 2.5) scale(-1 1)' }, ...cook(shown, look)), ...(shown === 'quiet' ? [part('zed', 'M1 12H6.500L1 18.500H6.500')] : []));
}

// ---------- status ----------
const icon = (box, cls, ...kids) => el('svg', { viewBox: box, class: `mark ${cls}`, 'aria-hidden': 'true' }, ...kids);
const mark = (state) => ({
  // A plate in pieces.
  failed: () => icon('0 0 26 22', 'k-broken', part('k-shard', 'M11.500 1.700A9.300 9.300 0 0 0 9.500 20L12 15.500L8.800 12L12.300 7.500Z'), part('k-shard', 'M15 2.200A9.300 9.300 0 0 1 20.500 17.500L15.500 13.800L12.700 11.800L16 7.300Z'), part('k-shard', 'M14.300 16L18.500 19.200L13 21Z')),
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
const both = (cls, d) => [part(cls, d), group({ transform: 'translate(100 0) scale(-1 1)' }, part(cls, d))];
const shrimp = (x, y, s = 1, turned = 0) => group({ transform: `translate(${x} ${y}) rotate(${turned}) scale(${s})` }, part('k-shrimp', 'M-5 3C-7 -4 0 -8 5 -5C8 -3 8 2 5 4C6 0 3 -2 0 -1C-2 0 -2 3 0 4L-3 6Z'), part('k-cream-line', 'M-4 -1.500L-1.500 0M-1 -5L0 -1.500M4 -5.300L2.500 -1.500'));
const lemon = (x, y, s = 1, turned = 0) => group({ transform: `translate(${x} ${y}) rotate(${turned}) scale(${s})` }, part('k-lemon', 'M-6 0A6 6 0 0 1 6 0Z'), part('k-cream-line', 'M0 0V-4.500M0 0L-3.500 -3M0 0L3.500 -3'));
const sprig = (x, y, s = 1) => group({ transform: `translate(${x} ${y}) scale(${s})` }, part('k-leaf', 'M0 0C-5 -1 -7 -4 -6 -8C-2 -7 0 -4 0 0C0 -5 2 -8 6 -9C7 -4 4 -1 0 0Z'));
const taco = (x, y, r) => [...Array.from({ length: 9 }, (_, i) => { const q = Math.PI * (0.08 + i * 0.105); return circle(['k-lettuce', 'k-tomato', 'k-cheese'][i % 3], f1(x - Math.cos(q) * r), f1(y - Math.sin(q) * r), f1(r * 0.17)); }), part('k-shell', `M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}Z`), part('k-toast', `M${x - r * 0.5} ${y - r * 0.35}h2M${x} ${y - r * 0.65}h2M${x + r * 0.4} ${y - r * 0.3}h2M${x - r * 0.1} ${y - r * 0.2}h2`)];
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
  { // beef Wellington, cut open
    plan: 'M3 -5H15C2 -18 6 -51 26 -51H57L55 -59L63 -53L70 -60L69 -51H76C88 -51 94 -41 94 -28C94 -17 92 -9 88 -5H97L84 0H16Z',
    draw: () => [...plate(), sprig(63, -48, 1.200), part('k-crust', 'M26 -51H76C88 -51 94 -41 94 -28C94 -15 91 -5 84 -5H26Z'), part('k-shade', 'M26 -16H93C91 -9 88 -5 84 -5H26Z'),
      part('k-crust-line', 'M46 -51L64 -5M60 -51L78 -5M74 -51L90 -11M62 -51L45 -12M76 -51L58 -5M89 -45L73 -5'), oval('k-crust-deep', 26, -28, 19.500, 23), oval('k-choc', 26, -28, 16.800, 20), oval('k-meat', 26, -28, 14.500, 17.500), oval('k-rare', 26, -28, 10, 12.500)],
  },
  { // a wedding cake
    plan: 'M3 -5H15V-22H27V-37H38V-49H46C40 -54 45 -61 50 -57C55 -61 60 -54 54 -49H62V-37H73V-22H85V-5H97L84 0H16Z',
    draw: () => [...plate(), rect('k-cream', 15, -22, 70, 17, 1.500), rect('k-cream', 27, -37, 46, 15, 1.500), rect('k-cream', 38, -49, 24, 12, 1.500), part('k-shade', 'M70 -22H85V-5H70ZM63 -37H73V-22H63ZM55 -49H62V-37H55Z'),
      rect('k-pink', 15, -9.500, 70, 3.500), rect('k-pink', 27, -26, 46, 3), rect('k-pink', 38, -40, 24, 2.500), part('k-pink-line', `${wavy(15, 85, -20, 7, 6)}${wavy(27.500, 72.500, -35, 7.500, 6)}${wavy(38, 62, -47.500, 6, 5)}`),
      ...[[20, -22.500], [26, -23], [76, -22.500], [67, -37.500], [32, -37.500], [42, -49]].map(([x, y]) => circle('k-tomato', x, y, 2.600)), ...[[23, -24.500], [79.500, -23], [35.500, -38.500]].map(([x, y]) => circle('k-petal', x, y, 2)), part('k-tomato', 'M50 -49C43 -54 45 -60.500 50 -57C55 -60.500 57 -54 50 -49Z')],
  },
  { // a tower of seafood
    plan: 'M6 -8H11C14 -17 22 -20 30 -20H45V-27H20V-30H25C28 -37 36 -40 45 -40V-45H31V-48H36C39 -54 44 -57 49 -57V-61H51V-57C56 -57 61 -54 64 -48H69V-45H55V-40C64 -40 72 -37 75 -30H80V-27H55V-20H70C78 -20 86 -17 89 -8H94L86 0H14Z',
    draw: () => [rect('k-steel', 48.500, -60, 3, 58, 1), ...[[42, -8, 13], [28, -28, 11], [17, -46, 10]].flatMap(([r, y, h]) => [part('k-ice', `M${50 - r} ${y}C${50 - r * 0.7} ${y - h} ${50 + r * 0.7} ${y - h} ${50 + r} ${y}Z`), part('k-china-edge', `M${50 - r - 2} ${y}H${52 + r}L${48 + r} ${y + 3}H${52 - r}Z`)]), part('k-steel', 'M14 -5H86L82 0H18Z'),
      shrimp(22, -16, 1), shrimp(38, -20, 1.050, 10), shrimp(79, -15, 0.950, 20), lemon(62, -18, 1.050, -12), lemon(29, -11, 0.800, 10), oval('k-oyster', 50, -13, 7, 3.200), circle('k-cream', 51, -13.500, 1.700), oval('k-oyster', 70, -11, 6, 2.800), circle('k-cream', 71, -11.500, 1.500),
      shrimp(33, -36, 0.950), shrimp(66, -36, 0.950, 25), oval('k-oyster', 45, -34, 6, 2.800), circle('k-cream', 46, -34.500, 1.500), lemon(56, -36, 0.850, 12), shrimp(43, -53, 0.900), shrimp(57, -53, 0.900, 30), sprig(50, -52, 0.700)],
  },
  { // a lobster
    plan: 'M3 -5H27L31 -20L38 -27C24 -30 20 -35 21 -42C11 -45 11 -57 21 -61L25 -53L32 -59C38 -50 34 -43 28 -41C29 -36 35 -34 42 -34C44 -44 56 -44 58 -34C65 -34 71 -36 72 -41C66 -43 62 -50 68 -59L75 -53L79 -61C89 -57 89 -45 79 -42C80 -35 76 -30 62 -27L69 -20L73 -5H97L84 0H16Z',
    draw: () => [...plate(), sprig(15, -5, 1.200), sprig(85, -5, 1.200), lemon(24, -5, 1), lemon(76, -5, 1), ...both('k-claw-line', 'M42 -26L32 -20L29 -9M43 -21L36 -15L34 -7M46 -38C42 -48 44 -54 40 -60'),
      ...both('k-claw', 'M43 -28C29 -28 20 -34 21 -42C11 -45 11 -57 21 -61C20 -56 22 -53 25 -53C26 -57 29 -59 32 -59C38 -50 34 -43 28 -41C29 -36 35 -34 43 -34Z'), part('k-claw', 'M41 -30C41 -44 59 -44 59 -30C59 -18 57 -12 55 -9H45C43 -12 41 -18 41 -30Z'),
      part('k-claw', 'M50 -10C44 -12 37 -10 36 -4H64C63 -10 56 -12 50 -10Z'), part('k-shade', 'M52 -40.500C58 -39 59 -34 59 -30C59 -18 57 -12 55 -9H52Z'), part('k-crust-line', 'M42 -25H58M43 -20H57M44 -15H56M45 -10H55'), circle('k-ink', 46, -37, 1.400), circle('k-ink', 54, -37, 1.400)],
  },
  { // a stack of pancakes
    plan: 'M3 -5H20V-50C22 -54 32 -55 41 -55V-60H60V-55C70 -55 78 -54 80 -50V-5H97L84 0H16Z',
    draw: () => [...plate(), ...Array.from({ length: 7 }, (_, i) => [rect('k-crust', 20 + [0, 1.500, -1, 1, 0, -1.500, 0.500][i], -11.300 - i * 6.300, 60, 6.300, 3.100), rect('k-batter', 22 + [0, 1.500, -1, 1, 0, -1.500, 0.500][i], -9.300 - i * 6.300, 56, 1.900, 0.900)]).flat(),
      oval('k-crust', 50, -49, 29.500, 4.500), part('k-syrup', 'M23 -49C28 -55 72 -55 77 -49C77 -45 73 -45 73 -40C73 -35 68 -35 68 -40C68 -45 62 -46 61 -42C61 -30 55 -30 55 -41C55 -46 44 -46 43 -42C43 -35 38 -35 38 -41C38 -46 33 -46 32 -42C32 -22 26 -22 26 -40C26 -45 23 -46 23 -49Z'),
      part('k-lemon', 'M42 -52V-57L51 -60L59 -57V-52L51 -49.500Z'), part('k-batter', 'M42 -57L51 -60L59 -57L51 -54.500Z'), circle('k-berry', 66, -52, 2.600), circle('k-berry', 70.500, -50.500, 2.400), circle('k-tomato', 34, -52, 2.800)],
  },
  { // a soufflé, risen
    plan: 'M3 -5H22V-29H25V-46C21 -56 34 -60 50 -60C66 -60 79 -56 75 -46V-29H78V-5H97L84 0H16Z',
    draw: () => [...plate(), part('k-batter', 'M25 -27V-46H75V-27Z'), part('k-toast', 'M30 -33h4M41 -36h4M55 -33h4M66 -37h4M35 -40h3M61 -41h3M48 -31h3'), part('k-crust', 'M25 -43C20 -56 34 -60 50 -60C66 -60 80 -56 75 -43C70 -40 67 -45 62 -43S53 -40 48 -43S38 -41 34 -43S28 -40 25 -43Z'), part('k-batter', 'M32 -51C37 -56 52 -57 60 -54C52 -54 42 -53 35 -49Z'),
      part('k-sugar-dust', 'M40 -50h.1M47 -52h.1M55 -49h.1M62 -51h.1M50 -47h.1M67 -48h.1M35 -46h.1M58 -57h.1'), part('k-china', 'M22 -29H78V-8C78 -6 76 -5 74 -5H26C24 -5 22 -6 22 -8Z'), part('k-china-edge', 'M21 -30H79V-27H21Z'), part('k-flute', 'M28 -26V-6M34 -26V-6M40 -26V-6M46 -26V-6M52 -26V-6M58 -26V-6M64 -26V-6M70 -26V-6'), part('k-shade', 'M66 -59C75 -57 78 -52 75 -43V-29H78V-5H66Z')],
  },
  { // paella in its pan
    plan: 'M1 -19H12C15 -32 22 -41 32 -46L38 -58L46 -50H54L62 -58L68 -46C78 -41 85 -32 88 -19H99V-13H93L86 -1H14L7 -13H1Z',
    draw: () => [part('k-rice', 'M10 -17C16 -58 84 -58 90 -17Z'), part('k-toast', 'M30 -32h2M42 -40h2M56 -36h2M64 -28h2M47 -28h2M36 -24h2M72 -34h2M24 -22h2M58 -44h2M78 -24h2'), shrimp(37, -48, 1.500, -8), shrimp(63, -47, 1.500, 28), shrimp(26, -31, 1.300, -20), shrimp(76, -29, 1.300, 30),
      ...[[50, -33], [38, -24], [64, -22]].flatMap(([x, y]) => [part('k-ink', `M${x - 7} ${y}C${x - 5} ${y - 8} ${x + 5} ${y - 8} ${x + 7} ${y}C${x + 3} ${y + 3} ${x - 3} ${y + 3} ${x - 7} ${y}Z`), oval('k-shrimp', x, y - 1.500, 3.800, 1.900)]), lemon(50, -45, 1.250), lemon(20, -20, 1), lemon(82, -19, 1), ...[[44, -37], [57, -39], [32, -39], [70, -40], [52, -23]].map(([x, y]) => circle('k-leaf', x, y, 1.500)), part('k-pepper', 'M28 -26L34 -29M66 -33L72 -31M45 -20L52 -18'),
      part('k-pan-line', 'M9 -16H2.500V-19.500H11M91 -16H97.500V-19.500H89'), part('k-pan', 'M6 -19H94L86 -1H14Z'), part('k-gleam', 'M8 -17.500H92')],
  },
  { // a roast turkey
    plan: 'M3 -5H13C4 -24 14 -44 34 -48C50 -52 62 -46 69 -38L83 -53C81 -60 89 -62 91 -57C97 -57 96 -49 89 -49L80 -29C86 -20 86 -12 82 -5H97L84 0H16Z',
    draw: () => [...plate(), part('k-crust', 'M16 -5C4 -24 14 -44 34 -48C62 -54 84 -34 82 -12L80 -5Z'), part('k-shade', 'M26 -5C40 -10 64 -12 82 -14L80 -5Z'), part('k-batter', 'M22 -34C26 -42 36 -45 46 -44C38 -41 30 -38 26 -31Z'),
      part('k-cream', 'M80 -47L84 -53C81 -60 89 -62 91 -57C97 -57 96 -49 89 -49L85 -43Z'), part('k-crust-deep', 'M44 -20C42 -34 58 -40 68 -37L80 -48L86 -43L79 -29C78 -14 50 -6 44 -20Z'), part('k-crust', 'M48 -21C46 -32 60 -36 68 -34L79 -44L82 -41L75 -29C73 -17 53 -11 48 -21Z'), part('k-crust-line', 'M24 -24C30 -20 34 -14 35 -8M18 -22C22 -18 24 -12 24 -7'),
      sprig(14, -5, 1.300), sprig(88, -5, 1.200), sprig(50, -4, 0.900), circle('k-tomato', 21, -7, 2.800), circle('k-tomato', 27, -6.500, 2.300), circle('k-shrimp', 77, -7.500, 3.300), circle('k-lemon', 77, -7.500, 2.300)],
  },
  { // a boat of sushi
    plan: 'M1 -33L13 -4H87L99 -39L84 -26H78V-34H52V-60H49V-56L26 -34H18L16 -26Z',
    draw: () => [rect('k-wood', 49, -60, 2.500, 40), part('k-cream', 'M48 -57C46 -46 38 -38 26 -34H48Z'), circle('k-tomato', 41.500, -41.500, 3.800), ...[17, 34].flatMap((x) => [rect('k-rice', x, -30, 15, 7, 3), part('k-salmon', `M${x - 1} -28C${x} -34 ${x + 15} -34 ${x + 16} -28L${x + 14} -26.500H${x + 1}Z`), part('k-cream-line', `M${x + 4} -31.500L${x + 6} -27M${x + 8} -32L${x + 10} -27M${x + 12} -31L${x + 13.500} -27`)]),
      ...[[60, -28], [71, -28], [65.500, -36.500]].flatMap(([x, y], i) => [circle('k-nori', x, y, 5.500), circle('k-rice', x, y, 4.200), circle(i % 2 ? 'k-leaf' : 'k-salmon', x, y, 1.900)]), shrimp(82, -30, 1, 10),
      part('k-wood', 'M1 -33L16 -24H84L99 -39L87 -4H13Z'), part('k-shade', 'M8 -15H91L87 -4H13Z'), part('k-plank', 'M5 -22L16 -18H85L94 -24M9 -12H90')],
  },
  { // a pile of tacos
    plan: 'M3 -5H5C4 -18 14 -29 27 -31C26 -47 36 -58 50 -58C64 -58 74 -47 73 -31C86 -29 96 -18 95 -5H97L84 0H16Z',
    draw: () => [...plate(), ...taco(50, -29, 23), ...taco(28, -5, 21), ...taco(72, -5, 21), lemon(50, -5, 0.900)],
  },
  { // an ice cream sundae
    plan: 'M32 0L33 -4L46 -7V-13C32 -16 26 -24 24 -35H22C20 -46 28 -50 35 -49C37 -57 44 -58 47 -57C48 -62 54 -62 54 -57L62 -56L70 -61L74 -59L68 -48C78 -48 80 -42 77 -35H76C74 -24 68 -16 54 -13V-7L67 -4L68 0Z',
    draw: () => [part('k-shell', 'M58 -44L70 -61L74.500 -58.500L66 -42Z'), part('k-toast', 'M63 -48L69 -44M66 -53L72 -50'), circle('k-pink', 35, -38, 12), circle('k-choc', 65, -37, 11.500), circle('k-cream', 50, -43, 13), part('k-syrup', 'M37 -44C38 -58 62 -58 63 -44C63 -39 59 -39 58 -44C57 -47 54 -46 54 -42C54 -36 49 -36 49 -42C49 -46 45 -47 44 -43C43 -39 37 -39 37 -44Z'),
      part('k-white', 'M42 -51C40 -55 46 -57 50 -57C54 -57 60 -55 58 -51C56 -48 44 -48 42 -51Z'), circle('k-tomato', 50, -57.500, 3), part('k-ink-line', 'M50.500 -60C51 -61 52 -61.500 53 -61.500'),
      part('k-glass', 'M23 -35H77C75 -22 68 -15 54 -13V-6L67 -3V0H33V-3L46 -6V-13C32 -15 25 -22 23 -35Z'), part('k-glass-line', 'M23 -35H77M30 -30C32 -23 36 -19 42 -17'), rect('k-china-edge', 32, -2.500, 36, 2.500, 1.200)],
  },
  { // a Christmas pudding, set alight
    plan: 'M3 -5H18C14 -22 20 -36 32 -42C29 -50 34 -55 38 -61C40 -54 44 -53 46 -50H54C56 -53 60 -54 62 -61C66 -55 71 -50 68 -42C80 -36 86 -22 82 -5H97L84 0H16Z',
    draw: () => [...plate(), group({ class: 'k-blue' }, flame(38, -39, 1.200), flame(62, -39, 1.200), flame(20, -5, 0.900), flame(80, -5, 0.900)), part('k-pudding', 'M18 -5C8 -56 92 -56 82 -5Z'), part('k-shade', 'M64 -39C80 -34 86 -20 82 -5H66C72 -16 71 -30 64 -39Z'), ...[[28, -16], [40, -12], [54, -18], [66, -11], [74, -20], [34, -25], [48, -9]].map(([x, y]) => circle('k-tomato', x, y, 1.600)), ...[[60, -26], [24, -9], [45, -20]].map(([x, y]) => circle('k-lemon', x, y, 1.300)),
      part('k-cream', 'M27 -34C34 -45 66 -45 73 -34C74 -29 69 -28 68 -32C66 -35 61 -34 61 -29C61 -22 55 -22 55 -28C55 -33 48 -33 47 -28C46 -20 40 -21 40 -28C40 -33 34 -34 33 -30C31 -26 26 -29 27 -34Z'), ...both('k-leaf', 'M50 -43C45 -51 39 -49 35 -48C37 -43 43 -41 50 -43Z'), circle('k-tomato', 48, -44.500, 2.200), circle('k-tomato', 52.500, -44.500, 2.200), circle('k-tomato', 50, -48, 2.200)],
  },
  { // a pizza, one slice on its way
    plan: 'M2 -14C6 -26 28 -30 42 -29L27 -50C36 -58 62 -62 72 -58C74 -56 73 -53 71 -51L56 -29C76 -29 94 -25 98 -14C98 -4 78 0 50 0S2 -4 2 -14Z',
    draw: () => [oval('k-wood', 50, -10, 48, 10), oval('k-crust', 50, -15, 45, 11.500), oval('k-sauce', 50, -15.500, 40.500, 9.300), oval('k-cheese', 50, -15.500, 38.500, 8.300), ...[[24, -15], [36, -20], [38, -11], [54, -9.500], [68, -12], [66, -20], [80, -16]].map(([x, y]) => oval('k-tomato', x, y, 4, 1.900)), ...[[30, -18.500], [47, -14], [60, -15.500], [74, -19]].map(([x, y]) => oval('k-leaf', x, y, 2, 1)),
      part('k-strings', 'M47 -26L44 -17M50 -25V-14M53 -28L57 -17M41 -34L34 -18'), part('k-cheese', 'M29 -49L71 -55L50 -23Z'), part('k-crust', 'M26 -49C34 -58 62 -62 72 -59C75 -57 74 -53 71 -52C60 -54 42 -52 31 -47C28 -46 26 -47 26 -49Z'), circle('k-tomato', 42, -44, 3.800), circle('k-tomato', 57, -47, 3.800), circle('k-tomato', 50, -35, 3.300), oval('k-leaf', 50, -45, 2, 1.200)],
  },
  { // spaghetti with meatballs
    plan: 'M4 -22H14C18 -34 26 -42 36 -46C40 -52 50 -55 58 -51L76 -61L79 -58L66 -46C76 -42 82 -34 86 -22H96C92 -10 80 -5 70 -4L68 0H32L30 -4C20 -5 8 -10 4 -22Z',
    draw: () => [part('k-pasta', 'M12 -20C18 -52 82 -52 88 -20Z'), part('k-noodle-line', 'M18 -24C24 -40 44 -42 48 -28S66 -20 72 -34M26 -36C36 -46 54 -44 58 -34S74 -26 80 -30M16 -21C28 -32 34 -22 42 -22S56 -34 66 -24S78 -20 84 -23M34 -42C44 -34 58 -46 68 -40M24 -29C32 -26 36 -36 44 -36'),
      part('k-steel-line', 'M58 -44L78 -60M54 -39L60 -45M56.500 -37L62 -42.500M52 -41.500L58 -47'), part('k-sauce', 'M28 -37C34 -50 66 -50 72 -36C70 -31 66 -35 63 -31C59 -27 55 -34 51 -31C46 -27 43 -34 38 -32C33 -30 30 -33 28 -37Z'), ...[[39, -42], [59, -42], [49, -47]].flatMap(([x, y]) => [circle('k-patty', x, y, 6.500), circle('k-glint', x - 2, y - 2.500, 1.500)]), sprig(50, -50, 0.900), part('k-cream-line', 'M34 -35h2M46 -37h2M55 -36h2M65 -36h2'),
      part('k-china', 'M4 -22H96C92 -10 80 -5 70 -4L68 0H32L30 -4C20 -5 8 -10 4 -22Z'), part('k-china-edge', 'M4 -22H96L95 -19.500H5Z'), part('k-shade', 'M96 -22C92 -10 80 -5 70 -4L68 0H58C76 -5 84 -12 86 -22Z')],
  },
  { // steamed buns in their baskets
    plan: 'M14 0V-43H20C20 -52 28 -56 35 -55C40 -62 60 -62 65 -55C72 -56 80 -52 80 -43H86V0Z',
    draw: () => [...[[32, -43], [68, -43], [50, -46]].flatMap(([x, y]) => [part('k-rice', `M${x - 13} ${y + 3}C${x - 15} ${y - 9} ${x - 5} ${y - 11} ${x} ${y - 14}C${x + 5} ${y - 11} ${x + 15} ${y - 9} ${x + 13} ${y + 3}Z`), part('k-fold-line', `M${x} ${y - 13}C${x - 3} ${y - 9} ${x - 6} ${y - 6} ${x - 8} ${y - 2}M${x} ${y - 13}V${y - 3}M${x} ${y - 13}C${x + 3} ${y - 9} ${x + 6} ${y - 6} ${x + 8} ${y - 2}`)]),
      ...[-14, -28, -42].flatMap((y) => [rect('k-bamboo', 14, y, 72, 14, 1.500), rect('k-bamboo-dark', 14, y + 10.500, 72, 3.500, 1.200), part('k-plank', `M14 ${y + 4}H86`), part('k-slats', Array.from({ length: 11 }, (_, i) => `M${20 + i * 6} ${y + 4}v6.500`).join('')), rect('k-bamboo-dark', 46, y, 5, 14)]), part('k-shade', 'M70 -42H86V0H70Z')],
  },
  { // a board of cheese
    plan: 'M3 -7H9V-31L51 -59L73 -43V-24C78 -30 88 -30 92 -22C97 -18 96 -11 94 -7H97V0H3Z',
    draw: () => [rect('k-wood', 3, -7, 94, 7, 2), part('k-plank', 'M6 -3.500H94'), part('k-cheese-top', 'M9 -31L51 -59L73 -43Z'), part('k-cheese', 'M9 -31L73 -43V-7H9Z'), ...[[24, -20, 5.500], [44, -29, 4.500], [40, -14, 3.600], [60, -20, 6.500], [66, -35, 2.800], [16, -27, 2]].map(([x, y, r]) => circle('k-hole', x, y, r)), oval('k-hole', 47, -47, 4, 2),
      ...[[77, -21], [83, -24], [89, -20.500], [78, -14.500], [84.500, -17], [91, -13.500], [81, -9.500], [87.500, -10]].flatMap(([x, y]) => [circle('k-grape', x, y, 3.700), circle('k-glint', x - 1.200, y - 1.200, 0.900)]), sprig(84, -26, 0.600), part('k-crust', 'M52 -7C52 -14 70 -14 72 -7Z')],
  },
  { // a jelly
    plan: 'M3 -5H18C15 -20 20 -31 27 -34C28 -43 32 -47 38 -48C39 -53 45 -55 47 -56C47 -62 54 -62 53 -56C55 -55 61 -53 62 -48C68 -47 72 -43 73 -34C80 -31 85 -20 82 -5H97L84 0H16Z',
    draw: () => [...plate(), part('k-jelly', 'M18 -5C15 -22 21 -32 29 -34H71C79 -32 85 -22 82 -5Z'), part('k-jelly-top', 'M27 -33C27 -44 32 -48 40 -48H60C68 -48 73 -44 73 -33C68 -30 64 -34 58 -32S46 -30 41 -32S31 -30 27 -33Z'), part('k-gloss', 'M28 -8C26 -17 28 -25 32 -28M41 -7V-27M55 -7V-27M68 -8C70 -17 69 -25 66 -28M37 -36C37 -41 39 -44 42 -45'), part('k-shade', 'M66 -48C71 -46 73 -41 73 -34C80 -31 85 -20 82 -5H72C75 -20 72 -38 66 -48Z'),
      part('k-white', 'M37 -47C37 -52 43 -51 44 -54C46 -57 54 -57 56 -54C57 -51 63 -52 63 -47C58 -44 42 -44 37 -47Z'), circle('k-tomato', 50, -57.500, 3), ...[14, 24, 76, 86].map((x) => circle('k-white', x, -6.500, 2.500))],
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
    part('k-rail', 'M430 70H1600'), ...[[478, 12], [612, 10], [670, 13], [712, 10], [905, 14], [950, 10], [1150, 11], [1192, 14], [1400, 13], [1444, 10], [1482, 12]].map((p) => pan(...p)),
    ...[560, 800, 1040, 1300].map(lamp),
    // the stove at the end of the pass
    steam(1524, 0), steam(1580, 1), part('k-stove', 'M1496 188H1600V214H1496Z'), group({ class: 'k-fire' }, flame(1538, 184, 2.400), flame(1560, 184, 3), flame(1580, 184, 2)), part('k-iron', 'M1522 178H1600V190H1530Z'), part('k-handle', 'M1524 182L1494 174'),
    el('rect', { y: 203, width: 1600, height: 29, fill: 'url(#k-top)' }), part('k-gleam', 'M0 204H1600'),
    small(...far, ...rising(960, 270, 222, total % UNIT, done, fresh)),
    part('k-front', 'M0 231H1600V260H0Z'), part('k-gleam', 'M0 232H1600'));
}

// ---------- the rush: the chef darts from cook to cook to look at the food, and the cooks hurry ----------
const between = ([a, b]) => a + Math.random() * (b - a);
const ease = (t) => t * t * (3 - 2 * t);
const DASH = [90, 135]; // px a second on average: brisk, but the text can still be followed
const LOOK = [500, 1500]; // ms he stays with a cook
const chefs = new Map(); // session -> { at, from, to, start, end, rest, sid: the cook he goes to }, so a redraw finds him where he was
function inspect(chef, now, passed) {
  const { sid, node, cooks, low, high } = chef;
  let c = chefs.get(sid);
  if (!c) chefs.set(sid, c = { at: [0, 0], from: [0, 0], to: [0, 0], start: 0, end: 0, rest: now + 600, sid: null });
  if (still() || !chef.row) { chefs.delete(sid); return [0, 0]; }
  if (node.matches(':hover, :has(:focus-visible)')) { // waits, so that it can be clicked, and carries on from the same spot
    c.start += passed; c.end += passed; c.rest += passed;
    return c.at;
  }
  const go = (x, y, who) => {
    const to = [x, Math.min(high, Math.max(low, y))];
    const far = Math.hypot(to[0] - c.at[0], to[1] - c.at[1]);
    Object.assign(c, { from: c.at, to, sid: who, start: now, end: now + Math.max(420, (far / between(DASH)) * 1000) });
    c.rest = c.end + between(LOOK);
  };
  const lost = c.sid && !cooks.some((k) => k.sid === c.sid); // that cook has finished
  if (!cooks.length) { if (c.to[0] || c.to[1]) go(0, 0, null); } // back to his place
  else if (now >= c.rest || lost) {
    const others = cooks.filter((k) => k.sid !== c.sid);
    const any = () => others[Math.floor(Math.random() * others.length)] ?? cooks[0];
    const near = (k) => Math.abs(k.y - c.at[1]);
    const [one, two] = [any(), any()];
    const next = near(one) < near(two) ? one : two; // more often one close by
    go(between([5, 13]), next.y + between([-9, 9]), next.sid);
  }
  const t = ease(Math.min(1, Math.max(0, (now - c.start) / (c.end - c.start || 1))));
  c.at = [0, 1].map((i) => c.from[i] + (c.to[i] - c.from[i]) * t);
  if (now <= c.end || now >= c.rest || !cooks.length) return c.at;
  const calm = Math.min(1, (now - c.end) / 200, (c.rest - now) / 200);
  return [c.at[0] + 2.4 * calm * Math.sin((now - c.end) / 95), c.at[1]]; // leaning in, impatiently
}
// After a shout the hat comes off: up at the top right corner of the box, and down on the floor with all his might.
const LIFT = 300; // ms
const LAND = LIFT + 150;
const GONE = 2900; // by then he has it on again
const hats = new Map(); // session -> when the hat comes off
const READ = 3000; // ms to read what he shouted
/** Has the chef throw his hat in a moment. Returns how long until it lands, or null where there is none (phones, reduced motion). */
export function throwHat(sid) {
  if (still() || !stage.some((s) => s.sid === sid && s.hat)) return null;
  hats.set(sid, Date.now() + READ);
  return READ + LAND;
}
const DUST = [[-30, -5, 5], [-22, -11, 4], [-36, -1, 3], [30, -5, 5], [22, -12, 4], [37, -1, 3]]; // where the dust goes, and how big it gets
const hat = () => {
  const dust = DUST.map(() => circle('k-dust', 0, 0, 0));
  const bang = part('k-bang', 'M-25 -9L-35 -16M-19 -19L-26 -29M25 -9L35 -16M19 -19L26 -29');
  const cap = group({ class: 'k-cap' }, part('k-white', 'M-13 0V-9C-22 -10 -22 -24 -12 -24C-9 -32 8 -32 11 -25C21 -26 22 -11 13 -9V0Z'), part('k-pleat', 'M-13 -6.500H13M-6 -11L-7 -20M0 -11V-22M6 -11L7 -20'));
  return { dust, bang, cap, all: group({ class: 'k-thrown', opacity: 0 }, ...dust, bang, cap) };
};
const landed = (sid, now) => now - (hats.get(sid) ?? Infinity) - LAND; // ms since it hit the floor
/** Puts the hat where it is at this moment: on his head, in the air or on the floor. */
function toss({ sid, node, at, corner, hat: h }, now) {
  if (!h) return;
  const t = now - (hats.get(sid) ?? Infinity);
  const off = t >= 0 && t < GONE && !still();
  const worn = node.querySelector('.k-toque');
  if (worn) worn.style.opacity = off ? 0 : 1;
  h.all.setAttribute('opacity', off ? Math.min(1, t / 80, (GONE - t) / 350).toFixed(2) : 0);
  if (!off) return;
  const { x, top, floor } = corner;
  let [y, lean, wide, tall] = [floor, 0, 1, 1];
  if (t < LIFT) { const q = 1 - (1 - t / LIFT) ** 3; y = top + 14 - 34 * q; lean = 24 * q; }
  else if (t < LAND) { const q = ((t - LIFT) / (LAND - LIFT)) ** 2; y = top - 20 + (floor - top + 20) * q; lean = 24 * (1 - q); tall = 1 + 0.35 * q; wide = 1 - 0.18 * q; }
  else { // flat for a moment, up again, one small hop, and it lies still
    const s = t - LAND;
    const squash = 0.6 * Math.exp(-s / 130) * Math.cos(s / 75);
    tall = 1 - squash; wide = 1 + squash * 0.7;
    if (s > 110 && s < 390) { const q = (s - 110) / 280; y -= 40 * q * (1 - q); lean = -9 * q; } else if (s >= 390) lean = -9;
  }
  h.all.setAttribute('transform', `translate(${f1(x + at[0])} ${f1(at[1])})`);
  h.cap.setAttribute('transform', `translate(0 ${f1(y)}) rotate(${f1(lean)}) scale(${wide.toFixed(3)} ${tall.toFixed(3)})`);
  const s = Math.max(0, (t - LAND) / 650);
  const spread = 1 - (1 - Math.min(1, s)) ** 3;
  h.dust.forEach((d, i) => {
    const [dx, dy, r] = DUST[i];
    for (const [k, v] of [['cx', dx * (0.4 + 0.8 * spread)], ['cy', floor + dy * spread - 2], ['r', r * (0.5 + spread)]]) d.setAttribute(k, f1(v));
    d.setAttribute('opacity', s > 0 && s < 1 ? (0.8 * (1 - s)).toFixed(2) : 0);
  });
  h.bang.setAttribute('transform', `translate(0 ${f1(floor)})`);
  h.bang.setAttribute('opacity', s > 0 && s < 0.4 ? 1 : 0);
}
// A cook takes a few quick steps to another spot, works there for a moment, and hurries on. Follows from the clock.
const chance = (seed, k) => { const x = Math.sin((seed + 1) * 12.9898 + (k % 9973) * 78.233) * 43758.5453; return x - Math.floor(x); };
function hurry(now, sid) {
  const seed = pick(sid, 1000, 11);
  const beat = now / (850 + seed * 0.45) + seed / 1000;
  const k = Math.floor(beat);
  const t = Math.min(1, (beat - k) / 0.42);
  const spot = (i) => [(chance(seed, i) - 0.5) * 11, (chance(seed + 0.37, i) - 0.5) * 7];
  const [a, b] = [spot(k - 1), spot(k)];
  return [a[0] + (b[0] - a[0]) * ease(t), a[1] + (b[1] - a[1]) * ease(t) - 1.3 * Math.sin(t * Math.PI * 2) ** 2]; // two small steps
}
const pace = new Map(); // cook -> how much of its movement it makes: none, some, or all of it while the chef is watching
function move(now, passed) {
  for (const s of stage) {
    if (s.boss) {
      s.at = inspect(s, now, passed);
      const hit = landed(s.sid, now); // the floor shakes
      if (hit >= 0 && hit < 500 && s.hat && !still() && !s.node.matches(':hover, :has(:focus-visible)')) s.at = [s.at[0], s.at[1] + 6 * Math.exp(-hit / 110) * Math.cos(hit / 26)];
      toss(s, now);
    }
    else {
      const goal = !s.moves || still() || s.node.querySelector(':scope > .box').matches(':hover, :focus-visible') ? 0 : chefs.get(s.lead.sid)?.sid === s.sid ? 1 : 0.7;
      const was = pace.get(s.sid) ?? goal;
      const part = was + Math.sign(goal - was) * Math.min(Math.abs(goal - was), passed / 500);
      pace.set(s.sid, part);
      const mine = part ? hurry(now, s.sid).map((v) => v * part) : [0, 0];
      s.own = mine;
      s.at = s.parent ? [mine[0] + s.parent.at[0], mine[1] + s.parent.at[1]] : mine; // agents of an agent move along with it
    }
    const [x, y] = s.boss ? s.at : s.own;
    s.node.style.translate = x || y ? `${x.toFixed(2)}px ${y.toFixed(2)}px` : '';
  }
  carryBubbles(stage);
}

// ---------- the ticket rail from a chef to each cook, with orders sliding along it while the cook is at work ----------
const SPEED = 34; // px a second
let stage = []; // who moves: { node, sid, at: [x, y] }, parents first
let fans = []; // the rails from one box: { a, from, stacked, pin, runs: [{ b, to, paths, stop, time, tickets: [{ node, shift }] }] }
let running = false;
let before = 0;
const ticket = () => group({ class: 'k-ticket' }, part('k-paper', 'M-6 -2H6V15L4 13.300L2 15L0 13.300L-2 15L-4 13.300L-6 15Z'), part('k-order', 'M-3.500 3H3.500M-3.500 6H1.500M-3.500 9H2.500'), part('k-clip', 'M-3 -2.500H3'));
/** Draws the rails of every session on the board. Needs the board to be on the page, as it measures the boxes. */
export function drawRails(live) {
  live.querySelectorAll('.k-rails').forEach((s) => s.remove());
  stage = [];
  fans = [];
  if (!live.isConnected || document.documentElement.dataset.theme !== 'kitchen') return;
  for (const n of live.querySelectorAll('.box, .branch, .branch li')) { n.style.translate = ''; n.style.rotate = ''; } // measured at rest
  for (const tree of live.querySelectorAll('.tree')) {
    const session = tree.querySelector(':scope > .box.session');
    const o = tree.getBoundingClientRect();
    const r = session.getBoundingClientRect();
    const link = parseFloat(getComputedStyle(tree).getPropertyValue('--link-y')) || 34;
    const row = getComputedStyle(tree).flexDirection === 'row'; // where boxes are stacked (phones) nobody has room to move
    // He stays beside his cooks, give or take a few px.
    const chef = { node: session, sid: session.dataset.sid, boss: true, row, cooks: [], low: Math.min(0, o.top - r.top) - 4, high: Math.max(0, o.bottom - r.bottom) + 4, at: [0, 0] };
    stage.push(chef);
    const known = new Map([[session, chef]]);
    const svg = el('svg', { class: 'k-rails', width: Math.ceil(o.width), height: Math.ceil(o.height), 'aria-hidden': 'true' });
    for (const list of tree.querySelectorAll('.branch')) { // every box that has agents of its own, parents first
      const owner = list.parentElement.querySelector(':scope > .box');
      const boxes = [...list.querySelectorAll(':scope > li > .box.agent')];
      if (!owner || !boxes.length) continue;
      for (const box of boxes) {
        const working = box.classList.contains('working');
        const cook = { node: box.parentElement, sid: box.dataset.sid, lead: chef, moves: row && working, parent: owner === session ? null : known.get(owner), at: [0, 0] };
        known.set(box, cook);
        stage.push(cook);
        if (owner === session && working) chef.cooks.push({ sid: cook.sid, y: box.getBoundingClientRect().top - r.top });
      }
      svg.append(...rails(o, owner, boxes, link, known));
    }
    if (svg.childElementCount && row) {
      chef.hat = hat();
      chef.corner = { x: r.right - o.left - 22, top: r.top - o.top, floor: r.bottom - o.top - 1 };
      svg.append(chef.hat.all);
    }
    if (svg.childElementCount) tree.append(svg);
  }
  before = Date.now();
  slide(before, 0);
  if (fans.length && !running && !still()) { running = true; requestAnimationFrame(frame); }
}
/** The course of every rail of a fan, with its ends where the boxes are now. */
function courses({ a, from, stacked, runs }) {
  const start = { x: a.x + from.at[0], y: a.y + from.at[1] };
  const ends = runs.map(({ b, to }) => ({ x: b.x + to.at[0], y: b.y + to.at[1] }));
  const reach = Math.max(1, ...ends.map((b) => Math.abs(b.y - start.y)));
  return { start, ends, rows: ends.map((b) => course(start, b, 0.6 - 0.32 * (Math.abs(b.y - start.y) / reach), stacked)) };
}
function rails(o, owner, boxes, link, known) {
  const from = owner.getBoundingClientRect();
  const rects = boxes.map((b) => b.getBoundingClientRect());
  const stacked = rects[0].left < from.right;
  const lead = owner.classList.contains('session');
  const a = stacked ? { x: Math.max(from.left - o.left + 8, rects[0].left - o.left - 20), y: from.bottom - o.top + 4 }
    : { x: from.right - o.left + 5, y: from.top - o.top + (lead ? from.height / 2 : link) };
  const fan = { a, from: known.get(owner), stacked, pin: circle('k-stop', a.x, a.y, 4.500),
    runs: boxes.map((box, i) => ({ b: { x: rects[i].left - o.left - 5, y: rects[i].top - o.top + link }, to: known.get(box), working: box.classList.contains('working') })) };
  const { rows } = courses(fan); // nobody has moved yet, so the number of orders does not change with the chef
  fan.runs.forEach((run, i) => {
    const length = lengthOf(rows[i]);
    const count = run.working ? Math.max(1, Math.round(length / 58)) : 0;
    run.time = (length / SPEED) * 1000;
    run.tickets = Array.from({ length: count }, (_, k) => ({ node: ticket(), shift: k / count }));
    run.paths = [part('k-bar', 'M0 0'), part('k-shine', 'M0 0')];
    run.stop = circle('k-stop', 0, 0, 3.500);
  });
  fans.push(fan);
  return [...fan.runs.map((run) => group({ class: `k-run${run.working ? ' working' : ''}` }, ...run.paths, run.stop)), fan.pin,
    ...fan.runs.flatMap((run) => run.tickets.map((t) => t.node))]; // orders hang in front of every rail
}
/** Puts everybody, the rails and the orders where they belong at this moment. */
function slide(now, passed) {
  move(now, passed);
  const put = (dot, { x, y }) => { dot.setAttribute('cx', f1(x)); dot.setAttribute('cy', f1(y)); };
  for (const fan of fans) {
    const { start, ends, rows } = courses(fan);
    put(fan.pin, start);
    fan.runs.forEach((run, i) => {
      const d = `M${rows[i].map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}`;
      for (const path of run.paths) path.setAttribute('d', d);
      put(run.stop, ends[i]);
      for (const { node, shift } of run.tickets) {
        const t = still() ? 0.15 + shift * 0.7 : (now / run.time + shift) % 1;
        const [x, y] = pointAt(rows[i], t);
        node.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${still() ? 0 : (6 * Math.sin(now / 420 + shift * 9)).toFixed(1)})`);
        node.setAttribute('opacity', Math.min(1, t / 0.12, (1 - t) / 0.12).toFixed(2));
      }
    });
  }
}
function frame() {
  if (!fans.length || !stage[0].node.isConnected || document.documentElement.dataset.theme !== 'kitchen') { running = false; return; }
  const now = Date.now();
  slide(now, Math.min(1000, now - before));
  before = now;
  requestAnimationFrame(frame);
}

export const kitchen = {
  figure, mark, ornament, mini, scene, unit: UNIT, label: 'Dishes', counting: 'Firing up the stoves',
  count: (n) => `${n.toLocaleString('en')} ${n === 1 ? 'ingredient' : 'ingredients'} plated`, finished: (n) => `${n} ${n === 1 ? 'dish' : 'dishes'} served`,
  rule: `One ingredient for every 50k tokens, ${UNIT} ingredients for a dish.`,
};
