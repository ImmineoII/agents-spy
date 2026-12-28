// Artwork for the Corporate Inc look: an office that takes itself very seriously. The session is a middle manager, its agents are the
// interns, and the tokens a project uses build monuments to nothing in particular. Class names start with co-, as all stylesheets are loaded.
import { LAYOUTS, el, gradient, placeOf, standing, turn, widthOf } from '/egypt.js';
import { EYE, GLASSES, HEAD, MOUSTACHE, carryBubbles, f1, group, lengthOf, part, person, pick, pointAt, still } from '/orchestra.js';

const UNIT = 42; // slides for one monument
const circle = (cls, cx, cy, r) => el('circle', { class: cls, cx, cy, r });
const oval = (cls, cx, cy, rx, ry, turned = 0) => el('ellipse', { class: cls, cx, cy, rx, ry, ...(turned && { transform: `rotate(${turned} ${cx} ${cy})` }) });
const rect = (cls, x, y, width, height, rx = 0) => el('rect', { class: cls, x, y, width, height, rx });
const line = (cls, d, width) => part(`co-line ${cls}`, d, { 'stroke-width': width });
const words = (cls, x, y, size, text) => { const t = el('text', { class: `co-words ${cls}`, x, y, 'font-size': size, 'text-anchor': 'middle' }); t.textContent = text; return t; };
const since = (ms, shift = 0) => `animation-delay: -${Math.round((Date.now() + shift) % ms)}ms`; // where an animation is by now, as the banner is drawn again and again

// ---------- portraits, in profile ----------
const coat = (cls) => part(cls, 'M1 40C3 34.5 9.5 32 16 31L23.5 31C29.5 32 34.5 35 36 40Z');
// The four managers, each with a megaphone. Few shapes, as they are seen at 46 px.
const loud = () => group({ transform: 'rotate(-14 30 24)' }, group({ class: 'co-loud' }, part('co-gold', 'M31 21.5L41 13.5V34.5L31 27Z'), rect('co-white', 40, 12.5, 3.6, 23, 1.8), rect('co-dark', 28.6, 21.2, 3.6, 6.2, 1.2), line('co-l-dark', 'M34.5 29V33.5', 2.6)));
const suit = (cloth, tie) => [coat(cloth), part('co-white', 'M15.5 31.5L25 30.5L27 40H17.5Z'), part(tie, 'M19 31.5H24L23.3 34.5L25.5 40H18.5L20 34.5Z')];
const glare = () => [line('co-l-ink', 'M22.8 14L28.2 16.2', 1.9), circle('co-ink', 26, 18.6, 1.3)];
const MANAGERS = [
  () => [...suit('co-navy', 'co-red'), part('co-pale', HEAD), part('co-hair', 'M12.8 22C8 15.5 9.5 4.5 19.5 3.8C25.5 3.4 29 6.5 28.6 11C23 9.8 19.5 12 18.2 16.5L16 22Z'), ...glare(), loud()], // slick hair, red tie
  () => [ // a sharp blond bob, a plum blazer and pearls
    coat('co-plum'), part('co-white', 'M16 31.5L24.5 30.5L22 38Z'), part('co-pale', HEAD), part('hair-3', 'M28.8 13C29.5 6 24.5 3 18.5 3.5C9.5 4.3 6.5 11.500 7 19L5 28.5L16.500 27C18.3 23 18 19.5 19 14.5C21.5 14 25.500 14 28.8 13Z'), ...glare(),
    ...[17.5, 20.3, 23].map((x, i) => circle('co-white', x, 29.3 + (i === 1 ? 0.6 : 0), 1.4)), loud()],
  () => [...suit('co-grey-deep', 'co-green'), part('co-pale', HEAD), part('co-grey-pale', 'M12.3 14C9 15.5 9 22.5 12.8 25.500L15.5 24C17 21.500 17.4 18.5 17 16.5C15.3 16.5 13.5 15.8 12.3 14Z'), ...glare(), part('co-grey-pale', MOUSTACHE), loud()], // bald, grey moustache, grey suit
  () => [ // the visionary: a black polo neck and round glasses
    coat('co-ink'), part('co-deep', HEAD), part('co-ink', 'M14 27.5L24.5 28.5L25.5 33.5H13.500Z'), part('co-ink', 'M12.4 19C10.8 10 15.500 5.500 21 5.500C26 5.5 28.3 8.500 28.3 11.300C24 10.5 19.5 11.5 18.5 15L17 18.500L12.8 19.5Z'), ...glare(), line('co-l-white', GLASSES, 1.2), loud()],
];
// The twelve interns, see person(). Shirt and tool are their own too, and everybody has a lanyard.
const TOOLS = [
  () => [part('co-dark', 'M29.5 38.5L33.5 25H45L41.5 38.5Z'), circle('co-sky', 37.5, 31.5, 1.6), part('co-grey', 'M26 38.5H42V40H26Z')], // a laptop
  () => [part('co-red', 'M30.5 27L43.5 19.5C45.5 19 46 21.5 44.5 23L33 31Z'), part('co-grey', 'M31 31.5H45V34H31Z'), part('co-dark', 'M30 34H45.5V37H30Z'), circle('co-dark', 32.5, 30, 1.8)], // a stapler
  () => [part('co-pink', 'M31.5 28H42V38H31.5Z'), part('co-yellow', 'M32.5 26H43V36H32.5Z'), part('co-yellow', 'M34 14L43.5 16.5L41 25L32 22.5Z'), line('co-l-ink', 'M35.5 17L41.5 18.6M35 19.3L39.5 20.5M34.5 29H41M34.5 32H39', 1)], // sticky notes
  () => [part('co-dark', 'M34 13.5C38 11 42.5 13.5 42 18.5L39.5 32C38.5 36.5 34 37.5 31.5 34.5L33.5 31.5L36 32L38.7 18.5L36.5 17Z'), line('co-l-dark', 'M36 36.5C37 39 39 37 40 39.5', 1.2)], // a telephone
  () => [part('co-white', 'M31 24L43 22V38H31Z'), part('co-paper', 'M30 28H44V31H30Z'), part('co-white', 'M31.5 31H43.5V34H31.5Z'), part('co-paper', 'M30 34H44.5V37H30Z'), part('co-white', 'M30.5 37H44V40H30.5Z'), line('co-l-dim', 'M31 31H44M31 34H44M31 37H44M34 26L40.5 25', 0.9)], // far too much paper
  () => [...[31, 37].flatMap((x) => [part('co-white', `M${x} 22H${x + 6}L${x + 5} 32.5H${x + 1}Z`), rect('co-coffee', x + 0.6, 25, 4.8, 3.6), rect('co-dark', x - 0.3, 20.5, 6.6, 2, 0.8)]), rect('co-wood', 29, 32.5, 16, 2.5, 1)], // everybody's coffee
  () => [rect('co-dark', 31, 17, 12.5, 21, 1.8), rect('co-green-grey', 33, 19.5, 8.5, 4.5, 0.6), ...[27.5, 31, 34.5].flatMap((y, i) => [34.3, 37.3, 40.3].map((x, k) => circle(i === 2 && k === 2 ? 'co-orange' : 'co-white', x, y, 1.1)))], // a calculator
  () => [rect('co-wood', 30.5, 16, 14, 22, 1.5), rect('co-white', 32, 18.5, 11, 18), rect('co-grey', 34.5, 14.5, 6, 3.5, 1), line('co-l-red', 'M34 22.5L36.5 26L38.5 24.5L41.5 32', 1.8)], // a chart that goes down
  () => [part('co-wood', 'M34.5 14C34.5 9.5 41 9.5 41 14C41 17 39.5 18 39.5 21V25H36V21C36 18 34.500 17 34.5 14Z'), rect('co-brown', 31.5, 25, 12.5, 5, 1), rect('co-red', 32, 30, 11.500, 1.800), line('co-l-red', 'M31 37H44.500', 2)], // a rubber stamp
  () => [part('co-green', 'M37 28C31 27 30 20 30.5 16.5C35 17.5 37.5 21.500 37 28ZM37.500 28C43.5 27 45 21 44.5 17.5C40 18.5 37 22.5 37.5 28ZM37 28C34.500 22 35.5 16 38 12.5C40.5 16.500 40.5 22 37 28Z'), part('co-orange', 'M31.5 28H43.5L41.5 38.5H33.5Z')], // the office plant
  () => [rect('co-white', 29.5, 21, 15.5, 11.5, 1), line('co-l-grey', 'M30 21.8L37.2 27.500L44.5 21.8', 1.4), circle('co-red', 44, 20.500, 3.4)], // an urgent email
  () => [circle('co-wood', 37, 25.5, 8.5), circle('co-pink', 37, 25.5, 7.3), circle('co-dark', 37, 25.500, 2.5), line('co-l-yellow', 'M32.500 24L33.5 22.500M39.500 20.5L41 21.500M41.5 27.5L42 29M33 29L34.5 30', 1.4), line('co-l-blue', 'M35.5 20L37 19.500M36.500 31L38.5 31', 1.4)], // a doughnut
];
const SHIRTS = ['co-blue', 'co-green', 'co-plum', 'co-orange', 'co-red', 'co-sky'];
const intern = (state, look) => {
  const shirt = SHIRTS[look % SHIRTS.length];
  const { skin, hair, face } = person(look);
  if (state === 'done') return [ // face down on the desk, at last
    coat(shirt), group({ transform: 'rotate(47 17 34) translate(1 4)' }, part(skin, HEAD), ...hair, ...face, part('ink', 'M23.5 17.6C24.6 19.2 26.5 19.2 27.5 18M27 24C28 24.9 28.9 24.7 29.5 24')),
    part(shirt, 'M8 40C9 34.5 14 33 20 34L38 35.5C42 36 42 40 39 40Z'), part(skin, 'M36 35.3C41 34.5 43 37 42 40H36Z'), part('co-yellow', 'M11.5 24L18.5 22L20.5 29L13.5 31Z'), line('co-l-ink', 'M14 25.7L18 24.6M14.7 28L17.5 27.2', 0.9),
  ];
  return [
    coat(shirt), part(skin, HEAD), ...hair, ...face,
    ...(state === 'quiet' ? [part('ink', 'M23.7 18.2H27.5M27 24.2H29.5'), line('co-l-bags', 'M23.8 20.2C25 21.2 26.5 21.2 27.5 20.3', 0.9)]
      : [part('inkfill', EYE), part('ink', 'M23.3 14.8L27.5 14.2M26.8 24.3C27.8 23.6 28.7 23.7 29.5 24.2'), part('co-drop', 'M20.5 9.5C22.3 12 21.8 13.5 20.5 13.5S18.7 12 20.5 9.5Z')]),
    line('co-l-white', 'M15.3 31.5L20 37.5L24.5 31', 1.5), rect('co-white', 17, 36, 6, 5, 0.8), rect('co-red', 17, 36, 6, 1.6, 0.6),
    ...(state === 'working' ? TOOLS[look % TOOLS.length]() : []),
  ];
};
function figure(role, state, look = 0) {
  const bust = (cls, box, ...kids) => el('svg', { viewBox: box, class: `bust ${cls}`, 'aria-hidden': 'true' }, ...kids);
  // The best mug in the office, in two halves.
  if (state === 'failed') return bust('co-smashed', '0 0 40 40', oval('co-puddle', 20, 33, 15, 3.5), group({ transform: 'rotate(-14 13 24)' }, part('co-white', 'M8 13H19L16.5 17.5L20 21L16.5 25.5L18.5 32H11C9 32 8 31 8 29Z'), line('co-l-white', 'M8 17C2.5 16 2.5 27 8 26', 2.2)), group({ transform: 'rotate(17 27 24)' }, part('co-white', 'M22.5 14H31V30C31 32 30 33 28 33H22L20 26.5L23.5 22L20 18.5Z')), words('co-t-red', 14, 27, 7, '#'), words('co-t-red', 26.5, 28, 7, '1'), line('co-l-white', 'M20 9V6M14.5 9.5L12.5 7M25.5 9.5L27.5 7', 1.3));
  if (role === 'boss') return bust('co-manager', '-1 -8 48 48', ...MANAGERS[look % MANAGERS.length]());
  const shown = ['done', 'quiet'].includes(state) ? state : 'working';
  return bust('co-intern', '-6 -5 46 46', group({ transform: 'translate(40 1.5) scale(-1 1)' }, ...intern(shown, look)),
    ...(shown === 'done' ? [part('zed', 'M4 14H9L4 20H9M12 5.5H15.5L12 10H15.5')] : shown === 'quiet' ? [circle('co-white', -0.5, 12, 1.3), circle('co-white', 3.7, 12, 1.3), circle('co-white', 7.9, 12, 1.3)] : []));
}

// ---------- status ----------
const icon = (box, cls, ...kids) => el('svg', { viewBox: box, class: `mark ${cls}`, 'aria-hidden': 'true' }, ...kids);
const mark = (state) => ({
  // The printer is on fire.
  failed: () => icon('0 0 24 24', 'co-burning', part('co-flame', 'M7 11C5 7 9 5.5 8.5 1.5C12 3 12 5.5 12.5 6.5C13.5 5.5 13.5 4 13.3 3C17 5.5 18.5 8.5 16.5 11Z'), part('co-body', 'M2 11.5H22V19H18.5V16H5.5V19H2Z'), part('co-body', 'M7.5 18H16.5V23H7.5Z')),
  // Loading. Please do not close this window.
  working: () => icon('0 0 22 22', 'co-loading', group({ class: 'co-spin' }, ...Array.from({ length: 8 }, (_, i) => el('path', { class: 'co-line', d: 'M11 1.8V6', 'stroke-width': 2.6, transform: `rotate(${i * 45} 11 11)`, 'stroke-opacity': f1(0.2 + i * 0.115) })))),
  // An email marked urgent. They are all marked urgent.
  needs: () => icon('0 0 28 22', 'co-urgent', part('co-mail', 'M2 6.5H22V20.5H2Z'), part('co-fold', 'M3 7.5L12 14.5L21 7.5'), circle('co-alert', 21.5, 6.5, 6), part('co-bang', 'M21.5 3.2V7M21.5 9.5V9.6')),
  // A hand up in the meeting: over to you.
  idle: () => icon('0 0 22 24', 'co-hand', part('co-palm', 'M6 13.5V5.2C6 3.2 8.7 3.2 8.7 5.2V3.2C8.7 1.2 11.5 1.2 11.5 3.2V4C11.5 2.2 14.3 2.2 14.3 4V6.5C14.3 4.8 17 4.8 17 6.5V15.5C17 20 14.5 22.5 11 22.5C7.5 22.5 6 20.5 4.7 18L2 13.3C1.3 11.5 3.5 10.5 4.7 12Z'), part('co-lines', 'M8.7 5.5V11M11.5 4V11M14.3 6.5V11.5')),
})[state]?.();

// The ornament in the header line: paper clips on either side of a tie.
const CLIP = 'M4 -3H15A3 3 0 0 1 15 3H3A2.2 2.2 0 0 1 3 -1.4H13';
const ornament = () => el('svg', { viewBox: '0 0 120 20', class: 'winged co-clips', 'aria-hidden': 'true' },
  ...[4, 21, 82, 99].map((x, i) => part('co-clip', CLIP, { transform: `translate(${x} 10) rotate(${i % 2 ? 5 : -5} 9 0)` })), part('co-knot', 'M55.5 1.5H64.5L62.7 6.5H57.3Z'), part('co-knot', 'M57.5 7.5H62.5L65.5 15.5L60 19.5L54.5 15.5Z'));

// ---------- monuments ----------
// Each one is drawn on 100 units of width, from the table (0) up to about -60.
const caster = (x) => circle('co-ink', x, -2.5, 2.5);
const cup = (x, y, s = 1) => group({ transform: `translate(${x} ${y}) scale(${s})` }, part('co-white', 'M-6 -15H6L4.5 0H-4.5Z'), part('co-coffee', 'M-5.4 -10.5H5.4L4.9 -5H-4.9Z'), rect('co-dark', -6.7, -17, 13.4, 2.8, 1));
const drawer = (x, y, w, h) => [rect('co-l-box', x + 1.5, y + 1.5, w - 3, h - 3, 0.8), rect('co-dark', x + w / 2 - 4, y + h * 0.55, 8, 1.6, 0.8), rect('co-white', x + w / 2 - 3.5, y + h * 0.25, 7, 2.6)];
const lit = (x, y, cols, rows, gx, gy, w = 3, h = 3.5) => Array.from({ length: cols * rows }, (_, i) => rect((i * 7 + rows) % 5 < 3 ? 'co-lit' : 'co-unlit', x + (i % cols) * gx, y + Math.floor(i / cols) * gy, w, h));
const SHEETS = [[13, 72], [17, 68], [11, 70], [19, 66], [14, 70], [21, 62], [16, 66]]; // where each slide deck of the tower lies, from the bottom
const MONUMENTS = [
  { // a tower of slide decks
    plan: `M13 0${SHEETS.map(([x], i) => `L${x} ${-i * 7.5}V${-(i + 1) * 7.5}`).join('')}L34 -61L64 -63${SHEETS.toReversed().map(([x, w], i) => `L${x + w} ${-(7 - i) * 7.5}V${-(6 - i) * 7.5}`).join('')}Z`,
    draw: () => [...SHEETS.flatMap(([x, w], i) => { const y = -(i + 1) * 7.5; return [rect('co-white', x, y, w, 7.5), line('co-l-dim', `M${x} ${y + 2.5}H${x + w}M${x} ${y + 4.3}H${x + w}M${x} ${y + 6}H${x + w}`, 0.5), rect(['co-blue', 'co-red', 'co-gold', 'co-green', 'co-plum', 'co-orange', 'co-blue'][i], x, y, w, 1.7), rect('co-dark', x + 4, y - 0.3, 5, 7.8, 0.8), rect('co-shade', x + w * 0.8, y, w * 0.2, 7.5)]; }),
      part('co-white', 'M34 -61L64 -63.5L66 -53H36Z'), part('co-blue', 'M43 -57.5A4 3.2 0 1 1 47 -54.5V-57.5Z'), part('co-red', 'M45 -58.5V-61.5A4 3.2 0 0 0 42 -59Z'), line('co-l-grey', 'M53 -59.5L61 -60M53.5 -57L61.5 -57.5M54 -54.8L59 -55', 1)],
  },
  { // an org chart, with more boxes than people
    plan: 'M4 0V-6H2V-22H8V-42H36V-62H64V-42H92V-22H98V-6H96V0Z',
    draw: () => [rect('co-dark', 4, -5, 92, 5, 1), line('co-l-grey', 'M50 -5V-50M20 -34V-44H80V-34M10 -12V-26H90V-12M30 -26V-12M70 -26V-12M20 -26V-34M80 -26V-34', 1.8), rect('co-red', 36, -62, 28, 13, 1.5), circle('co-white', 42.5, -57.5, 2.2), part('co-white', 'M38.7 -51.5C39 -56 46 -56 46.3 -51.5Z'), line('co-l-white', 'M50 -58H60M50 -54H57', 1.3),
      ...[8, 38, 68].flatMap((x, i) => [rect(['co-blue', 'co-gold', 'co-blue'][i], x, -41, 24, 11, 1.3), circle('co-white', x + 5.5, -37.3, 1.9), part('co-white', `M${x + 2.5} -32C${x + 2.8} -36 ${x + 8.2} -36 ${x + 8.5} -32Z`), line('co-l-white', `M${x + 11.5} -37.5H${x + 21}M${x + 11.5} -34H${x + 18}`, 1.2)]),
      ...[2, 21.5, 41, 60.5, 80].flatMap((x, i) => [rect(i === 3 ? 'co-paper' : 'co-green', x, -21, 18, 11, 1.2), ...(i === 3 ? [words('co-t-red', x + 9, -13.3, 5.5, 'YOU?')] : [circle('co-white', x + 4.5, -17.3, 1.7), part('co-white', `M${x + 1.8} -12.5C${x + 2} -16 ${x + 7} -16 ${x + 7.2} -12.5Z`), line('co-l-white', `M${x + 9.5} -17H${x + 15.5}M${x + 9.5} -14H${x + 13.5}`, 1)])])],
  },
  { // the golden stapler
    plan: 'M16 0V-12H8V-20H56L14 -30C9 -33 10 -39 16 -40L76 -59C89 -63 96 -52 90 -42L86 -20H92V-12H84V0Z',
    draw: () => [rect('co-dark', 16, -12, 68, 12, 1), rect('co-gold', 33, -9.5, 34, 7, 0.8), words('co-t-dark', 50, -4.2, 5, 'Q3 HERO'), part('co-gold-deep', 'M8 -12V-16C8 -18 9 -19 11 -19H86L92 -12Z'), rect('co-gold-pale', 12, -19, 14, 2.2), part('co-grey', 'M18 -30L78 -44L80 -36L62 -30L22 -26Z'), part('co-gold', 'M14 -30C9 -33 10 -39 16 -40L76 -59C89 -63 96 -52 90 -42L84 -18H70L74 -40Z'), part('co-shade', 'M14 -30L74 -40L70 -18H84L90 -42C84 -46 78 -46 72 -44Z'), line('co-l-glint', 'M18 -36.5L74 -54.5', 2.4), circle('co-gold-deep', 78, -28, 3.5), circle('co-gold-pale', 78, -28, 1.5)],
  },
  { // a mug with a donut
    plan: 'M34 0C31 0 29 -3 29 -7V-51C38 -56 66 -56 75 -51V-43C95 -46 97 -12 75 -14V-7C75 -3 73 0 70 0ZM3 -9C3 -23 25 -23 25 -9C25 3 3 3 3 -9Z',
    draw: () => [line('co-l-steam', 'M43 -54C39 -57 46 -59 43 -63M53 -54C49 -57 56 -59 53 -63M63 -54C59 -57 66 -59 63 -63', 1.8), line('co-l-white', 'M75 -38C90 -40 91 -18 75 -20', 5), part('co-white', 'M29 -51H75V-7C75 -3 73 0 69 0H35C31 0 29 -3 29 -7Z'), oval('co-paper', 52, -51, 23, 3.5), oval('co-coffee', 52, -50.7, 20.5, 2.6), part('co-shade', 'M66 -48C70 -48.5 75 -49 75 -51V-7C75 -3 73 0 69 0H62C66 -2 67 -5 67 -9Z'), words('co-t-dark', 50, -33, 7, 'WORLD\'S'), words('co-t-red', 50, -23, 9, 'OKAYEST'), words('co-t-dark', 50, -14, 7, 'BOSS'),
      circle('co-dough', 14, -9, 9), circle('co-pink', 14, -9.8, 7.8), circle('co-dough', 14, -9.3, 3.2), circle('co-hole', 14, -9, 2.3), line('co-l-white', 'M9 -13L10.5 -14M17 -15L18.5 -14M19 -8L20 -9.5M8.5 -7L9.5 -5.5', 1.2), line('co-l-blue', 'M13 -15.5H14.5M19.5 -11.5L18.5 -12.5M13.5 -4.2L15 -4', 1.2)],
  },
  { // a trophy for taking part
    plan: 'M24 0V-11H38V-16H46V-26C40 -28 36 -32 33 -38C17 -38 14 -57 30 -57V-62H70V-57C86 -57 83 -38 67 -38C64 -32 60 -28 54 -26V-16H62V-11H76V0Z',
    draw: () => [line('co-l-gold-deep', 'M31 -54C18 -55 19 -41 34 -41M69 -54C82 -55 81 -41 66 -41', 3), part('co-gold', 'M30 -62H70C71 -42 64 -28 54 -26V-17H46V-26C36 -28 29 -42 30 -62Z'), part('co-shade', 'M61 -62H70C71 -42 64 -28 54 -26V-17H50V-26C58 -32 62 -46 61 -62Z'), oval('co-gold-pale', 50, -62, 20, 1.8), line('co-l-glint', 'M35 -57C35 -47 38 -39 42 -34', 2.2), rect('co-gold-deep', 38, -17, 24, 6, 1), rect('co-dark', 24, -11, 52, 11, 1), rect('co-gold', 28, -8.5, 44, 6, 0.6), words('co-t-dark', 50, -3.9, 4.7, 'WAS PRESENT'), words('co-t-dark', 49, -43, 11, '27th')],
  },
  { // the printer
    plan: 'M12 0V-35H18V-46H30V-62H68V-46H82V-35H88V0Z',
    draw: () => [part('co-white', 'M30 -44V-62H68V-44Z'), line('co-l-grey', 'M35 -57H62M35 -53H58M35 -49H60', 1.2), rect('co-grey', 18, -46, 64, 12, 2), rect('co-dark', 24, -44, 52, 2.2, 1), rect('co-grey-pale', 12, -35, 76, 35, 3), rect('co-shade', 74, -35, 14, 35, 3), rect('co-ink', 18, -30, 34, 11, 1.2), words('co-t-alert', 35, -25.3, 4.2, 'PAPER JAM'), words('co-t-alert', 35, -20.8, 3.4, 'IN TRAY 9 OF 2'), circle('co-green', 59, -27, 2), circle('co-red', 66, -27, 2.6), rect('co-grey', 57, -22.5, 11, 3, 1), rect('co-dark', 20, -15, 60, 5, 1), part('co-white', 'M28 -12L33 -14L38 -11L44 -14L50 -11L56 -14L62 -11L66 -13L72 -3L64 -5L58 -2L51 -5L44 -2L37 -5L30 -2L24 -4Z'), line('co-l-dim', 'M33 -14L37 -5M44 -14V-2M56 -14L58 -2M66 -13L64 -5', 0.8)],
  },
  { // the good chair
    plan: 'M20 0V-6L46 -13V-19H28C23 -19 23 -29 28 -29H31V-33H18V-42H31V-53C31 -59 35 -62 41 -62H59C65 -62 69 -59 69 -53V-42H82V-33H69V-29H72C77 -29 77 -19 72 -19H54V-13L80 -6V0Z',
    draw: () => [line('co-l-dark', 'M50 -12L24 -5M50 -12L76 -5M50 -12L38 -4M50 -12L62 -4', 3), ...[24, 38, 62, 76].map(caster), rect('co-grey', 47, -20, 6, 10), line('co-l-dark', 'M24 -39V-26H34M76 -39V-26H66', 2.6), rect('co-ink', 18, -42, 14, 4, 2), rect('co-ink', 68, -42, 14, 4, 2), rect('co-leather', 31, -62, 38, 38, 9), line('co-l-dim', 'M31.5 -50H68.5M31.5 -39H68.5', 1.2), ...[[42, -55], [58, -55], [42, -44.5], [58, -44.5], [50, -50], [50, -39]].map(([x, y]) => circle('co-shade', x, y, 1.3)), part('co-shade', 'M60 -62C66 -62 69 -58 69 -53V-24H58C63 -36 64 -50 60 -62Z'), rect('co-leather-pale', 25, -29, 50, 10, 5), rect('co-white', 40, -36, 20, 9, 1), words('co-t-red', 50, -29.7, 5.5, 'MINE')],
  },
  { // the water cooler, where the decisions are made
    plan: 'M9 0V-26H25V0H34V-38H39V-57C40 -63 60 -63 61 -57V-38H66V0H76L74 -10H70C66 -20 72 -34 81 -37C90 -34 96 -20 92 -10H90L88 0Z',
    draw: () => [part('co-water', 'M39 -38V-55C39 -60 43 -62 50 -62S61 -60 61 -55V-38Z'), line('co-l-glint', 'M43 -56V-42', 2), ...[[48, -46, 1.8], [54, -51, 1.3], [51, -55, 1], [56, -43, 1.5]].map(([x, y, r]) => circle('co-bubble', x, y, r)), rect('co-white', 34, -38, 32, 38, 2), rect('co-shade', 58, -38, 8, 38, 2), rect('co-grey', 40, -31, 20, 12, 1), rect('co-blue', 43, -31, 4, 5, 0.8), rect('co-red', 53, -31, 4, 5, 0.8), rect('co-dark', 40, -20.5, 20, 2), line('co-l-grey', 'M39 -11H61M39 -7H61', 1),
      rect('co-dark', 9, -24, 16, 24, 1.5), line('co-l-dim', 'M13 -21V-3M17 -21V-3M21 -21V-3', 1), part('co-white', 'M10 -24L12 -30L16 -26L20 -31L24 -24Z'), part('co-orange', 'M75 -10H89L87.5 0H76.5Z'), part('co-leaf', 'M82 -10C70 -14 68 -22 72 -28C78 -26 82 -20 82 -10C82 -22 78 -32 82 -37C87 -32 86 -20 82 -10C84 -20 88 -26 93 -26C96 -20 92 -12 82 -10Z')],
  },
  { // the filing cabinets, all of them full
    plan: 'M6 0V-44H12L14 -52L30 -49V-44H34V-57H42L44 -62L60 -60V-57H64V-38H94V0Z',
    draw: () => [part('co-paper', 'M12 -43L14 -52L30 -49L28 -43Z'), part('co-white', 'M16 -43V-49H26V-43Z'), rect('co-green-grey', 6, -44, 27, 44, 1), ...[0, 1, 2].flatMap((i) => drawer(6, -44 + i * 14.5, 27, 14.5)), part('co-white', 'M42 -56L44 -62L60 -60L58 -56Z'), rect('co-grey', 35, -57, 28, 57, 1), ...[0, 1, 2, 3].flatMap((i) => drawer(35, -57 + i * 14.2, 28, 14.2)), rect('co-green-grey', 65, -38, 29, 38, 1), ...drawer(65, -13, 29, 13), ...drawer(65, -38, 29, 12), part('co-white', 'M67 -27L69 -35L75 -31L79 -36L83 -30L90 -34L92 -26Z'), line('co-l-dim', 'M70 -33L73 -27M80 -34V-27M88 -32L86 -27', 0.9), rect('co-grey-pale', 63, -27, 33, 14, 1), rect('co-dark', 75, -20, 9, 1.8, 0.9), rect('co-white', 74, -25, 11, 3), words('co-t-red', 79.5, -22.6, 2.6, 'MISC'), rect('co-shade', 56, -57, 7, 57), rect('co-shade', 27, -44, 6, 44)],
  },
  { // a whiteboard that nobody may wipe
    plan: 'M7 -62H93V-15H84L89 0H81L76 -15H24L19 0H11L16 -15H7Z',
    draw: () => [line('co-l-grey', 'M20 -16L15 -3M80 -16L85 -3', 3), caster(15), caster(85), rect('co-grey', 7, -62, 86, 47, 2), rect('co-white', 10, -59, 80, 41, 1), circle('co-ring-blue', 25, -45, 9), circle('co-ring-red', 36, -45, 9), words('co-t-dark', 30.5, -43.7, 4.5, 'US'), line('co-l-red', 'M49 -45H61M57.5 -48.5L61.5 -45L57.5 -41.5', 1.6), part('co-ring-blue', 'M66 -53H84V-38H66Z'), words('co-t-blue', 75, -43.3, 5.5, '???'), line('co-l-green', 'M75 -36C75 -28 62 -26 54 -28M57.5 -31L53.5 -28L57 -25', 1.5), words('co-t-red', 32, -24.5, 8, 'SYNERGY'), line('co-l-red', 'M15 -22.3C25 -23.5 38 -21 49 -22.5', 1.2), rect('co-yellow', 77, -32, 9, 9), rect('co-pink', 66, -26, 7, 7), rect('co-dark', 34, -17, 32, 2.5, 1), rect('co-red', 38, -18.5, 7, 1.8, 0.9), rect('co-blue', 48, -18.5, 7, 1.8, 0.9)],
  },
  { // the telephone that must not ring
    plan: 'M14 0C14 -18 22 -28 30 -35H24C24 -31 8 -31 7 -38C4 -56 26 -61 50 -61S96 -56 93 -38C92 -31 76 -31 76 -35H70C78 -28 86 -18 86 0Z',
    draw: () => [part('co-red', 'M14 0C14 -20 26 -30 34 -40H66C74 -30 86 -20 86 0Z'), part('co-shade', 'M66 -40C74 -30 86 -20 86 0H72C73 -16 68 -30 60 -40Z'), rect('co-dark', 36, -44, 6, 8, 1.5), rect('co-dark', 58, -44, 6, 8, 1.5), part('co-red-deep', 'M7 -38C4 -56 26 -61 50 -61S96 -56 93 -38C92 -31 76 -31 75 -37C75 -45 66 -47 50 -47S25 -45 25 -37C24 -31 8 -31 7 -38Z'), line('co-l-glint', 'M13 -44C16 -53 32 -56.5 48 -57', 2.2), circle('co-paper', 50, -19, 15.5), circle('co-red-deep', 50, -19, 5.5), ...Array.from({ length: 10 }, (_, i) => { const q = (i * 32 - 60) * Math.PI / 180; return circle('co-dark', f1(50 + 10.7 * Math.cos(q)), f1(-19 + 10.7 * Math.sin(q)), 2.2); }), words('co-t-white', 50, -17.4, 4.6, 'HR'), line('co-l-dark', 'M14 -2C6 -2 10 -8 5 -9C0 -10 3 -16 7 -14', 1.5)],
  },
  { // the office plant, watered with coffee
    plan: 'M35 0L28 -18V-23H46V-28C34 -27 24 -25 14 -29C10 -36 18 -39 25 -40C14 -41 13 -52 20 -56C28 -56 34 -58 38 -62C44 -60 56 -60 62 -62C66 -58 72 -56 80 -56C87 -52 86 -41 75 -40C82 -39 90 -36 86 -29C76 -25 66 -27 54 -28V-23H72V-18L65 0Z',
    draw: () => [line('co-l-wood', 'M50 -18C49 -30 51 -38 50 -48M50 -32C42 -36 38 -40 32 -42M50 -28C58 -32 64 -36 70 -40', 2.6), ...[[30, -48, 15, 7, -28, 0], [70, -48, 15, 7, 28, 0], [50, -54, 9, 8, 0, 1], [40, -56, 9, 5.5, -50, 0], [61, -56, 9, 5.5, 50, 1], [24, -34, 11, 5, 24, 2], [76, -33, 11, 5, -28, 1], [38, -34, 9, 4.5, 38, 1], [63, -33, 9, 4.5, -38, 0], [50, -42, 8, 6, 12, 0]].map(([x, y, rx, ry, a, c]) => oval(['co-leaf', 'co-leaf-pale', 'co-leaf-dead'][c], x, y, rx, ry, a)), line('co-l-dim', 'M18 -42L42 -54M82 -42L58 -54M15 -38L33 -30M85 -37L67 -28', 0.9), part('co-orange', 'M30 -21H70L65 0H35Z'), rect('co-orange', 28, -23, 44, 5, 1), part('co-shade', 'M60 -18H69.3L65 0H57Z'), rect('co-white', 40, -14, 20, 9, 0.8), words('co-t-dark', 50, -10.3, 3.6, 'DAVE'), words('co-t-dark', 50, -6.7, 3, 'SENIOR VP'), oval('co-leaf-dead', 82, -1.5, 6, 1.8, -6), oval('co-leaf-dead', 19, -1.5, 5, 1.6, 8)],
  },
  { // a briefcase, with only a sandwich in it
    plan: 'M9 0V-46H34V-54C34 -60 37 -62 42 -62H58C63 -62 66 -60 66 -54V-46H91V0Z',
    draw: () => [line('co-l-brown', 'M37 -44V-54C37 -57.5 39 -59 42 -59H58C61 -59 63 -57.5 63 -54V-44', 5), part('co-white', 'M70 -44L73 -51L87 -48L85 -44Z'), rect('co-brown', 9, -46, 82, 46, 5), part('co-brown-deep', 'M9 -30V-41C9 -44 11 -46 14 -46H86C89 -46 91 -44 91 -41V-30C70 -24 30 -24 9 -30Z'), rect('co-shade', 78, -46, 13, 46, 5), line('co-l-gold', 'M12 -4.5H88', 1), ...[26, 66].flatMap((x) => [rect('co-gold', x, -33, 8, 11, 1), circle('co-dark', x + 4, -26, 1.3)]), rect('co-gold', 43, -21, 14, 8, 0.8), words('co-t-dark', 50, -15.2, 5, 'VIP'), part('co-red', 'M40 -46H48L47 -31L43.5 -26L40 -31Z'), part('co-shade', 'M40 -41L47.7 -38V-35L40 -38Z')],
  },
  { // the shredder, on the day before the audit
    plan: 'M20 0V-31H14V-43H31V-62H69V-43H86V-31H80V0Z',
    draw: () => [rect('co-white', 31, -62, 38, 24), words('co-t-dark', 50, -52, 7, 'PLAN B'), line('co-l-grey', 'M36 -48.5H64M36 -45.5H58', 1.2), rect('co-glass', 20, -31, 60, 31, 2), ...Array.from({ length: 15 }, (_, i) => line(['co-l-white', 'co-l-paper', 'co-l-yellow'][i % 3], `M${24 + i * 3.7} -30C${21 + i * 3.7} -24 ${27 + i * 3.7} -18 ${23.5 + i * 3.7} -${10 - (i * 5) % 9}`, 1.8)), part('co-paper', 'M21 -1C20 -10 28 -8 32 -12C38 -8 42 -14 49 -10C54 -14 60 -7 66 -11C74 -8 80 -9 79 -1Z'), line('co-l-dim', 'M26 -2C28 -8 32 -4 36 -9M42 -2C45 -9 49 -4 54 -8M60 -2C62 -8 68 -4 72 -8', 0.9), rect('co-dark', 14, -43, 72, 13, 3), rect('co-ink', 28, -41.5, 44, 2, 1), circle('co-green', 78, -36.5, 1.9), rect('co-red', 19, -38, 7, 3, 1.5), line('co-l-glint', 'M22 -27V-6', 1.5)],
  },
  { // the video call that will not end
    plan: 'M3 0V-3L17 -17V-59C17 -61 18 -62 20 -62H80C82 -62 83 -61 83 -59V-17L97 -3V0Z',
    draw: () => [rect('co-dark', 17, -62, 66, 46, 2.5), rect('co-ink', 20, -59, 60, 40, 1), ...[['co-sky', 0, 0], ['co-yellow', 1, 0], ['co-plum', 2, 0], ['co-green', 0, 1], ['co-ink-pale', 1, 1], ['co-pink', 2, 1]].flatMap(([c, i, j]) => { const [x, y] = [22 + i * 19, -57 + j * 17]; return [rect(c, x, y, 18, 16, 1), ...(i === 1 && j === 1 ? [words('co-t-white', x + 9, y + 10, 4.5, 'MUTED')] : [part('co-dark', `M${x + 3} ${y + 16}C${x + 3} ${y + 9} ${x + 15} ${y + 9} ${x + 15} ${y + 16}Z`), circle(['co-pale', 'co-tan', 'co-deep'][(i + j) % 3], x + 9, y + 6.5, 3.8)])]; }), rect('co-ink', 20, -23, 60, 4), circle('co-red', 50, -21, 1.5), circle('co-grey', 44, -21, 1.3), circle('co-grey', 56, -21, 1.3),
      part('co-grey', 'M17 -16H83L97 -2.5H3Z'), part('co-grey-pale', 'M22 -14.5H78L84 -8H16Z'), line('co-l-dark', 'M20.5 -12.8H79.5M18.5 -10.6H81.5M27 -14.5L22 -8M37 -14.5L34 -8M46 -14.5L45 -8M55 -14.5L56 -8M64 -14.5L67 -8M73 -14.5L78 -8', 0.5), part('co-grey-deep', 'M42 -6.5H58L60 -3.5H40Z'), rect('co-dark', 3, -3, 94, 3, 1.5)],
  },
  { // growth, whatever it is that grows
    plan: 'M4 0V-5H8V-21L5 -26L28 -34L44 -42L56 -46L75 -54L71 -61L95 -62L86 -42L83 -46V-5H96V0Z',
    draw: () => [rect('co-dark', 4, -5, 92, 5, 1), ...[[8, 11, 'co-sky'], [26, 17, 'co-blue'], [44, 25, 'co-sky'], [62, 34, 'co-blue']].flatMap(([x, h, c]) => [rect(c, x, -5 - h, 14, h), part('co-glare', `M${x} ${-5 - h}L${x + 3.5} ${-8 - h}H${x + 17.5}L${x + 14} ${-5 - h}Z`), part('co-shade', `M${x + 14} ${-5 - h}L${x + 17.5} ${-8 - h}V-5H${x + 14}Z`)]), line('co-l-red', 'M8 -25L28 -31L44 -39L56 -43L80 -54', 4.5), part('co-red', 'M72 -61L95 -62L86 -42Z'), words('co-t-dark', 15, -8.5, 5, 'Q1'), words('co-t-white', 33, -8.5, 5, 'Q2'), words('co-t-dark', 51, -8.5, 5, 'Q3'), words('co-t-white', 69, -8.5, 5, 'Q9')],
  },
  { // the coffee machine: the only critical system
    plan: 'M21 0V-51H31L28 -62H72L69 -51H79V0ZM4 0V-31H16V0ZM83 0V-22L86 -28H93L96 -22V0Z',
    draw: () => [part('co-glass', 'M28 -62H72L68.5 -50H31.5Z'), part('co-coffee', 'M30 -56H70L68.5 -50H31.5Z'), ...[[35, -57], [42, -58], [49, -57], [56, -58], [63, -57], [39, -55], [52, -55.5]].map(([x, y]) => oval('co-coffee', x, y, 3, 1.9, 25)), rect('co-red', 21, -51, 58, 51, 4), rect('co-shade', 67, -51, 12, 51, 4), rect('co-ink', 29, -36, 38, 28, 2), rect('co-grey', 40, -36, 16, 6, 1), line('co-l-coffee', 'M45 -30V-22M51 -30V-22', 1.6), part('co-white', 'M40 -23H56V-15C56 -11 53 -9.5 50 -9.5H46C43 -9.5 40 -11 40 -15Z'), line('co-l-white', 'M56 -20C61 -20 60 -14 55.5 -14', 1.6), rect('co-grey', 27, -10, 42, 3, 1), rect('co-ink', 28, -47, 22, 7, 1), words('co-t-alert', 39, -42, 4, 'DESCALE'), circle('co-gold', 56, -43.5, 2), circle('co-white', 63, -43.5, 2),
      ...[0, 1, 2, 3].map((i) => part(i % 2 ? 'co-paper' : 'co-white', `M4 ${-31 + i * 7}H16L14.5 ${-17 + i * 5.5}H5.5Z`)), part('co-white', 'M83 0V-22H96V0Z'), part('co-sky', 'M83 -22L86 -28H93L96 -22Z'), rect('co-sky', 83, -13, 13, 6), words('co-t-dark', 89.5, -8.7, 4, 'KIM\'S')],
  },
  { // the table tennis table, also known as the culture
    plan: 'M12 0L15 -26H3V-31L20 -45H44V-51H58C56 -58 62 -62 68 -62S82 -57 80 -45L97 -31V-26H85L88 0H80L77 -26H23L20 0Z',
    draw: () => [rect('co-wood', 66, -45, 5, 9), circle('co-red', 68.5, -51, 11), part('co-shade', 'M75 -60C81 -56 82 -46 74 -42C77 -48 78 -54 75 -60Z'), line('co-l-dark', 'M19 -27L16 -1M81 -27L84 -1', 3.5), line('co-l-grey', 'M32 -27L31 -5M68 -27L69 -5M17 -9H83', 1.8), part('co-green', 'M3 -30L20 -45H80L97 -30Z'), rect('co-green-deep', 3, -30, 94, 4), line('co-l-white', 'M5 -30.3L20.8 -44.3H79.2L95 -30.3ZM50 -44.5V-30.5', 1), part('co-net', 'M47 -51H53V-30H47Z'), line('co-l-white', 'M47 -51H53', 1.5), circle('co-white', 31, -48, 2.7), rect('co-white', 32, -22, 36, 12, 1), words('co-t-red', 50, -16.8, 5, 'FUN'), words('co-t-dark', 50, -12, 3.5, 'BY APPOINTMENT')],
  },
  { // headquarters
    plan: 'M6 0V-33H34V-52H40V-57H48V-63H52V-57H60V-52H66V-42H94V0Z',
    draw: () => [line('co-l-grey', 'M50 -57V-62', 1.5), circle('co-red', 50, -62, 1.5), rect('co-tower-side', 6, -33, 29, 33), rect('co-tower-side', 65, -42, 29, 42), rect('co-tower', 34, -52, 32, 52), rect('co-dark', 40, -57, 20, 5), words('co-t-white', 50, -53, 4.2, 'INC'), ...lit(9, -29.5, 5, 4, 5, 6.8), ...lit(68.5, -38.5, 5, 5, 5, 6.8), ...lit(37.5, -48.5, 6, 6, 4.6, 6.2, 3), rect('co-shade', 58, -52, 8, 52), rect('co-shade', 86, -42, 8, 42), rect('co-lit', 43, -10, 14, 10), line('co-l-dark', 'M50 -10V0M43 -10H57', 1), rect('co-red', 40, -12.5, 20, 3, 0.8), ...[14, 26, 74, 86].map((x) => circle('co-leaf', x, -2.5, 3.5))],
  },
  { // a desk toy, for thinking
    plan: 'M8 0V-9H14V-56C14 -60 16 -62 20 -62H80C84 -62 86 -60 86 -56V-9H92V0Z',
    draw: () => [line('co-l-grey', 'M17 -9V-55C17 -58 19 -59.5 21.5 -59.5H78.5C81 -59.5 83 -58 83 -55V-9', 3), line('co-l-thread', 'M40 -58V-24M49 -58V-24M58 -58V-24M67 -58V-24M31 -58L21 -29', 0.9), ...[[40, -20], [49, -20], [58, -20], [67, -20], [20, -25.5]].flatMap(([x, y]) => [circle('co-steel', x, y, 4.5), circle('co-glare', x - 1.4, y - 1.5, 1.3)]), line('co-l-dim', 'M26 -16C28 -13.5 30 -13 32 -13M14 -19C15 -17 16 -15.5 18 -14', 1), rect('co-wood', 8, -9, 84, 9, 1.5), rect('co-gold', 34, -7, 32, 5, 0.6), words('co-t-dark', 50, -3.2, 3.7, 'KPI SIMULATOR')],
  },
];
const at = (cx, w, y) => `translate(${(cx - w / 2).toFixed(1)} ${y}) scale(${(w / 100).toFixed(4)})`;
const monument = (cx, w, y, number) => group({ class: 'co-monument', transform: at(cx, w, y) }, ...MONUMENTS[turn(number, MONUMENTS.length)].draw());
let clips = 0;
// Goes up from the bottom as far as its slides reach, over an outline of the whole.
function rising(cx, w, y, count, number, fresh) {
  const h = w * 0.64;
  const id = `raised-${++clips}`;
  const level = el('rect', { x: cx - w / 2, y: y - (h * count) / UNIT, width: w, height: (h * count) / UNIT });
  if (fresh) { level.setAttribute('class', 'rise'); level.style.setProperty('--step', `${h / UNIT}px`); }
  return [group({ class: 'co-monument', transform: at(cx, w, y) }, part('plan', MONUMENTS[turn(number, MONUMENTS.length)].plan)), el('clipPath', { id }, level), group({ 'clip-path': `url(#${id})` }, monument(cx, w, y, number))];
}
function mini(total) {
  const now = total % UNIT || (total ? UNIT : 0);
  return el('svg', { viewBox: '0 0 80 52', class: 'mini', 'aria-hidden': 'true' }, ...rising(40, 78, 51, now, Math.max(0, Math.ceil(total / UNIT) - 1)));
}

// ---------- the office, long after hours ----------
const SKYLINE = [[-70, 34, 22], [-46, 52, 18], [-26, 28, 20], [-4, 62, 16], [14, 40, 22], [38, 55, 17], [57, 30, 16]]; // left, height and width of the towers across the street
const pane = (x, i) => group({ class: `co-pane-${i}`, transform: `translate(${x} 98)` },
  part('co-night', 'M-72 0H72V84H-72Z', { fill: 'url(#co-outside)' }), group({ 'clip-path': 'url(#co-pane)' }, ...(i === 1 ? [circle('co-moon', 30, 16, 8)] : []),
    ...SKYLINE.flatMap(([left, tall, wide], k) => { const h = tall + ((k * 13 + i * 17) % 15); return [rect('co-block', left, 84 - h, wide, h), ...Array.from({ length: Math.floor(h / 9) * 3 }, (_, n) => ((n * 7 + k * 3 + i * 5) % 11 < 5 ? el('rect', { class: `co-window${(n + k) % 6 ? '' : ' late'}`, style: (n + k) % 6 ? '' : since(9000, n * 1700 + k * 900), x: left + 3 + (n % 3) * (wide / 3.2), y: 84 - h + 4 + Math.floor(n / 3) * 9, width: 2.6, height: 3.6 }) : null)).filter(Boolean)]; })),
  part('co-frame', 'M-72 0H72V84H-72ZM-24 0V84M24 0V84'), part('co-blinds', 'M-72 3H72M-72 7H72M-72 11H72M-72 15H72'), rect('co-sill', -76, 83, 152, 5));
const lamp = (x, i) => group({ class: `co-lamp co-lamp-${i}${i === 2 ? ' tired' : ''}`, transform: `translate(${x} 0)`, style: i === 2 ? since(7000) : '' }, part('co-beam', 'M-42 84H42L88 204H-88Z', { fill: 'url(#co-beam)' }), line('co-l-cord', 'M-30 62V80M30 62V80', 1), rect('co-tube', -46, 79, 92, 5.5, 1));
// It has said 4:59 for years. Only the second hand still believes.
const clock = () => group({ class: 'co-clock', transform: 'translate(772 122)' }, circle('co-rim', 0, 0, 17), circle('co-dial', 0, 0, 14.5), line('co-l-ink', Array.from({ length: 12 }, (_, i) => `M${f1(12.5 * Math.sin(i * Math.PI / 6))} ${f1(-12.5 * Math.cos(i * Math.PI / 6))}L${f1(10.7 * Math.sin(i * Math.PI / 6))} ${f1(-10.7 * Math.cos(i * Math.PI / 6))}`).join(''), 1), line('co-l-ink', 'M0 0L3.7 6.5M0 0L-1 -10', 1.8), group({ class: 'co-second', style: since(2000) }, line('co-l-red', 'M0 2.5L-1.7 -10.8', 1)));
const sign = () => group({ class: 'co-sign', transform: 'translate(1322 106)' }, line('co-l-cord', 'M-40 0L0 -16L40 0', 1), rect('co-board', -58, 0, 116, 58, 3), rect('co-green', -58, 0, 116, 15, 3), words('co-t-white', 0, 10.8, 8, 'THIS OFFICE HAS GONE'), rect('co-ink', -14, 19, 28, 23, 2), words('co-t-alert', 0, 37.5, 20, '0'), words('co-t-dark', 0, 52.5, 7.4, 'DAYS WITHOUT A MEETING'));
const cooler = () => group({ transform: 'translate(1542 0)' }, part('co-water', 'M-17 150V116C-17 107 17 107 17 116V150Z'), ...[[-6, 0], [4, 900], [9, 1700]].map(([x, late]) => el('circle', { class: 'co-blub', style: since(2600, late), cx: x, cy: 146, r: 2.2 })), line('co-l-glint', 'M-11 118V142', 2.5), rect('co-cabinet', -22, 150, 44, 56, 2), rect('co-dark', -13, 158, 26, 15, 1.5), rect('co-blue', -9, 158, 5, 7, 1), rect('co-red', 4, 158, 5, 7, 1), rect('co-paper', 28, 156, 8, 26, 1.5), line('co-l-dim', 'M28 162H36M28 168H36M28 174H36', 0.8));
function scene(total, fresh) {
  const done = Math.floor(total / UNIT);
  const far = standing(done).map((number, i) => ({ number, i, w: widthOf(i) })).sort((a, b) => a.w - b.w).map(({ number, i, w }) => {
    const node = group({ class: 'far' }, monument(0, w, 0, number));
    LAYOUTS.forEach((l, k) => node.style.setProperty(`--x${k}`, `${placeOf(k, i).x}px`));
    node.style.setProperty('--y', `${(206 + w / 27).toFixed(1)}px`);
    return node;
  });
  const small = (...kids) => group({ transform: 'translate(330 57.7) scale(.74)' }, ...kids);
  return el('svg', { viewBox: '0 62 1600 198', class: 'scene co-office', preserveAspectRatio: 'xMaxYMax slice', 'aria-hidden': 'true' },
    el('defs', {}, gradient('co-wall', {}, [0, 'co-wall-a'], [1, 'co-wall-b']), gradient('co-side', { x2: 1, y2: 0 }, [0, 'co-side-a'], [0.24, 'co-side-a'], [0.5, 'co-side-b']), gradient('co-outside', {}, [0, 'co-out-a'], [1, 'co-out-b']), gradient('co-beam', {}, [0, 'co-beam-a'], [1, 'co-beam-b']), gradient('co-top', {}, [0, 'co-top-a'], [1, 'co-top-b']),
      el('clipPath', { id: 'co-pane' }, el('rect', { x: -72, y: 0, width: 144, height: 84 }))),
    el('rect', { y: 62, width: 1600, height: 198, fill: 'url(#co-wall)' }), ...[650, 905, 1180].map(pane), clock(), sign(),
    el('rect', { y: 62, width: 1600, height: 198, fill: 'url(#co-side)' }), cooler(), ...[780, 1042, 1436].map(lamp),
    el('rect', { y: 203, width: 1600, height: 29, fill: 'url(#co-top)' }), part('co-edge', 'M0 204H1600'),
    small(...far, ...rising(960, 270, 222, total % UNIT, done, fresh)),
    part('co-front', 'M0 231H1600V260H0Z'), part('co-edge', 'M0 232H1600'));
}

// ---------- checking in: the manager rolls from desk to desk on an office chair and shouts through a megaphone, and the interns type like mad while watched ----------
const between = ([a, b]) => a + Math.random() * (b - a);
const ROLL = [62, 88]; // px a second on average
const HOVER = [2600, 5200]; // ms of looking over a shoulder
const YELL = 1600; // ms of shouting into the megaphone
const HOLD = 450; // ms it is in sight before and after
const KICKS = 3; // pushes with the feet for one trip
const rounds = new Map(); // session -> { at, from, to, start, end, rest, sid: the intern being watched }, so a redraw finds the chair where it was
const rolling = (t) => { const k = Math.min(KICKS - 1, Math.floor(t * KICKS)); const q = t * KICKS - k; return (k + 1 - (1 - q) ** 2.4) / KICKS; }; // off with a push, slower, another push
function visit(boss, now, passed) {
  const { sid, node, desks, low, high } = boss;
  if (still() || !boss.row) { rounds.delete(sid); return [0, 0]; }
  let r = rounds.get(sid);
  if (!r) rounds.set(sid, r = { at: [0, 0], from: [0, 0], to: [0, 0], start: 0, end: 0, rest: now + 900, yell: 0, sid: null, shown: [0, 0] });
  if (node.matches(':hover, :has(:focus-visible)')) { // waits, so that the box can be clicked, and carries on from the same spot
    r.start += passed; r.end += passed; r.rest += passed; r.yell += passed;
    return r.shown;
  }
  const go = (x, y, who) => {
    const to = [x, Math.min(high, Math.max(low, y))];
    const far = Math.hypot(to[0] - r.at[0], to[1] - r.at[1]);
    Object.assign(r, { from: r.at, to, sid: who, start: now, end: now + Math.max(900, (far / between(ROLL)) * 1000) });
    r.yell = r.end + 300;
    r.rest = r.end + between(HOVER);
  };
  if (!desks.length) { if (r.to[0] || r.to[1]) go(0, 0, null); } // back to the corner office
  else if (now >= r.rest || (r.sid && !desks.some((d) => d.sid === r.sid))) { // time for the next one, or this one has finished
    const others = desks.filter((d) => d.sid !== r.sid);
    const next = others[Math.floor(Math.random() * others.length)] ?? desks[0];
    go(between([4, 14]), next.y + between([-6, 6]), next.sid);
  }
  const t = Math.min(1, Math.max(0, (now - r.start) / (r.end - r.start || 1)));
  r.at = [0, 1].map((i) => r.from[i] + (r.to[i] - r.from[i]) * rolling(t));
  let [dx, dy] = [0, 0];
  if (t < 1) dx = -4 * Math.sin(rolling(t) * Math.PI); // the chair never goes quite straight
  else if (r.sid) { // the chair rocks to a stop, and then leans in a little closer
    const into = (now - r.end) / 1000;
    dy = 3.5 * Math.exp(-into * 3.5) * Math.sin(into * 11);
    dx = 2.5 * (1 - Math.exp(-into)) * (1 + Math.sin(into * 1.3)) * 0.5;
  }
  r.shown = [r.at[0] + dx, r.at[1] + dy];
  return r.shown;
}
/** How far the manager is into shouting at somebody, from 0 to 1, or null. */
function yelling(sid, now) {
  const r = rounds.get(sid);
  const into = r?.sid ? (now - r.yell) / YELL : -1;
  return into >= 0 && into < 1 ? into : null;
}
let heard = () => {}; // told whenever a manager starts to shout
export const onShout = (tell) => { heard = tell; };
const loudNow = new Set(); // sessions whose manager is shouting
/** How much of the megaphone there is: it comes out just before the shouting, and is put away just after. */
function raised(sid, now) {
  const r = rounds.get(sid);
  return r?.sid ? Math.max(0, Math.min(1, (now - r.yell + HOLD) / 200, (r.yell + YELL + HOLD - now) / 200)) : 0;
}
/** Has the manager shout at the intern being watched, at least `after` ms from the words: { wait, agent }, see banter.js. */
export function nextShout(sid, after) {
  const now = Date.now();
  const r = rounds.get(sid);
  if (!r?.sid) return { wait: after }; // nobody moves: words only
  if (now >= r.end) { r.yell = now + HOLD; r.rest = Math.max(r.rest, now + YELL + 3 * HOLD); }
  return { wait: Math.max(0, r.end - now) + after, agent: r.sid };
}
// Typing: a rattle of keys, a pause for thought, and now and then the return key, with feeling. Follows from the clock.
const chance = (seed, k) => { const x = Math.sin((seed + 1) * 12.9898 + (k % 9973) * 78.233) * 43758.5453; return x - Math.floor(x); };
function type(now, sid) {
  const seed = pick(sid, 1000, 11);
  const beat = now / (1500 + seed * 0.6) + seed / 1000;
  const k = Math.floor(beat);
  const t = beat - k;
  const spot = (i) => [(chance(seed, i) - 0.5) * 9, (chance(seed + 0.37, i) - 0.5) * 5];
  const slide = Math.min(1, t / 0.3) ** 0.5;
  const [a, b] = [spot(k - 1), spot(k)];
  const busy = t < 0.78 ? Math.sin((t / 0.78) * Math.PI) ** 0.5 : 0;
  const enter = t > 0.88 ? Math.sin(((t - 0.88) / 0.12) * Math.PI) : 0;
  return [a[0] + (b[0] - a[0]) * slide + 0.7 * busy * Math.sin(now / 41 + seed), a[1] + (b[1] - a[1]) * slide - 1.5 * busy * Math.abs(Math.sin(now / 62 + seed)) + 3.5 * enter];
}
const zeal = new Map(); // intern -> how hard it works: not, a bit, or for all to see while the manager is there
function move(now, passed) {
  for (const s of stage) {
    if (s.boss) s.own = s.at = visit(s, now, passed);
    else {
      const goal = !s.moves || still() || s.node.querySelector(':scope > .box').matches(':hover, :focus-visible') ? 0 : rounds.get(s.lead.sid)?.sid === s.sid ? 1 : 0.6;
      const was = zeal.get(s.sid) ?? goal;
      const share = was + Math.sign(goal - was) * Math.min(Math.abs(goal - was), passed / 400);
      zeal.set(s.sid, share);
      s.own = share ? type(now, s.sid).map((v) => v * share) : [0, 0];
      const blast = rounds.get(s.lead.sid)?.sid === s.sid ? yelling(s.lead.sid, now) : null;
      if (blast != null && share) { // blown back a little, and rattled
        const force = Math.sin(blast * Math.PI) * share;
        s.own = [s.own[0] + force * (5 + 2 * Math.sin(now / 24)), s.own[1] + force * 1.5 * Math.sin(now / 19)];
      }
      s.at = s.parent ? [s.own[0] + s.parent.at[0], s.own[1] + s.parent.at[1]] : s.own; // agents of an agent move along with it
    }
    const [x, y] = s.own;
    s.node.style.translate = x || y ? `${x.toFixed(2)}px ${y.toFixed(2)}px` : '';
  }
  carryBubbles(stage);
}

// ---------- the org chart: a line from the manager to each intern, with emails and meetings in turn on their way to whoever is at work ----------
const APART = 74; // px between an email and a meeting
const SPEED = 52; // px a second
let stage = []; // who moves: { node, sid, at: [x, y] }, parents first
let fans = []; // the lines from one box: { a, from, stacked, knot, runs: [{ b, to, line, title, pin, working, mails }] }
const aims = new Map(); // session -> where the megaphone points, in degrees
let running = false;
let before = 0;
const mail = () => group({ class: 'co-email' }, rect('co-letter', -9, -6.5, 18, 13, 1.5), part('co-crease', 'M-8.5 -5.5L0 1L8.5 -5.5'), circle('co-dot', 8.5, -6, 3.2));
// A video meeting that could have been an email.
const meeting = () => group({ class: 'co-meeting' }, group({ transform: 'scale(1.15)' }, // two people behind a tile with a T
  circle('co-guest', 8.4, -4.4, 2), part('co-guest', 'M5 -1.6H10.4Q11.4 -1.6 11.4 -.6V2.6A3.6 3.6 0 0 1 5 4.6Z'),
  circle('co-host', 2.6, -6, 2.9), part('co-host', 'M-2.5 -2.2H6.4Q7.6 -2.2 7.6 -1V3.4A5 5 0 0 1 -2.5 3.4Z'),
  rect('co-tile', -10.5, -4.6, 11, 11, 1.6), part('co-tee', 'M-8 -2.2H-2V-.5H-4.1V4.2H-5.9V-.5H-8Z')));
const megaphone = () => group({ class: 'co-megaphone' }, line('co-l-dark', 'M9 5L7 13', 4), part('co-gold', 'M4 -4.5L23 -13V13L4 4.5Z'), part('co-shade', 'M4 0L23 0V13L4 4.5Z'), rect('co-white', 21.5, -14.5, 5, 29, 2.5), rect('co-dark', -2, -5.5, 8, 11, 2));
const WAVES = 4;
/** Draws the org chart of every session on the board. Needs the board to be on the page, as it measures the boxes. */
export function drawChart(live) {
  live.querySelectorAll('.co-links').forEach((s) => s.remove());
  stage = [];
  fans = [];
  if (!live.isConnected || document.documentElement.dataset.theme !== 'corporate') return;
  for (const n of live.querySelectorAll('.box, .branch, .branch li')) { n.style.translate = ''; n.style.rotate = ''; } // measured at rest
  for (const tree of live.querySelectorAll('.tree')) {
    const session = tree.querySelector(':scope > .box.session');
    const o = tree.getBoundingClientRect();
    const r = session.getBoundingClientRect();
    const link = parseFloat(getComputedStyle(tree).getPropertyValue('--link-y')) || 34;
    const row = getComputedStyle(tree).flexDirection === 'row'; // where boxes are stacked (phones) nobody has room to move
    const boss = { node: session, sid: session.dataset.sid, boss: true, row, desks: [], low: Math.min(0, o.top - r.top) - 4, high: Math.max(0, o.bottom - r.bottom) + 4, at: [0, 0] };
    stage.push(boss);
    const known = new Map([[session, boss]]);
    const svg = el('svg', { class: 'co-links', width: Math.ceil(o.width), height: Math.ceil(o.height), 'aria-hidden': 'true' });
    for (const list of tree.querySelectorAll('.branch')) { // every box that has agents of its own, parents first
      const owner = list.parentElement.querySelector(':scope > .box');
      const boxes = [...list.querySelectorAll(':scope > li > .box.agent')];
      if (!owner || !boxes.length) continue;
      for (const box of boxes) {
        const working = box.classList.contains('working');
        const one = { node: box.parentElement, sid: box.dataset.sid, lead: boss, moves: row && working, parent: owner === session ? null : known.get(owner), at: [0, 0] };
        known.set(box, one);
        stage.push(one);
        if (owner === session && working) boss.desks.push({ sid: one.sid, y: box.getBoundingClientRect().top - r.top });
      }
      svg.append(...reports(o, owner, boxes, link, known));
    }
    if (svg.childElementCount) tree.append(svg);
  }
  before = Date.now();
  send(before, 0);
  if (stage.length && !running && !still()) { running = true; requestAnimationFrame(frame); }
}
function reports(o, owner, boxes, link, known) {
  const from = owner.getBoundingClientRect();
  const rects = boxes.map((b) => b.getBoundingClientRect());
  const stacked = rects[0].left < from.right;
  const lead = owner.classList.contains('session');
  const a = stacked ? { x: Math.max(from.left - o.left + 8, rects[0].left - o.left - 20), y: from.bottom - o.top + 4 }
    : { x: from.right - o.left + 7, y: from.top - o.top + (lead ? from.height / 2 : link) };
  const loud = lead && !stacked && boxes.some((b) => b.classList.contains('working')) ? { x: from.right - o.left + 3, y: from.top - o.top + 24, horn: megaphone(), waves: Array.from({ length: WAVES }, () => part('co-wave', 'M0 0')) } : null;
  const fan = { a, from: known.get(owner), stacked, loud, knot: rect('co-knot', -5, -5, 10, 10, 2),
    runs: boxes.map((box, i) => ({ b: { x: rects[i].left - o.left - 5, y: rects[i].top - o.top + link }, to: known.get(box), working: box.classList.contains('working') })) };
  for (const run of fan.runs) {
    const longest = run.b.x - a.x + o.height + 40; // round the corners, with some room to move
    run.line = part('co-report', 'M0 0');
    run.title = words('co-role', 0, 0, 7, run.working ? 'REPORTS TO' : 'DOTTED LINE');
    run.pin = circle('co-pin', 0, 0, 4);
    run.mails = Array.from({ length: run.working ? Math.ceil(longest / APART) + 2 : 0 }, (_, k) => (k % 2 ? meeting() : mail()));
  }
  fans.push(fan);
  return [...fan.runs.toSorted((p, q) => p.working - q.working).map((run) => group({ class: `co-run${run.working ? ' working' : ''}` }, run.line, run.title, ...run.mails, run.pin)), fan.knot, ...(loud ? [...loud.waves, loud.horn] : [])]; // the busy ones in front
}
/** Holds up the megaphone at the top of the box, clear of the lines, turns it to whoever is being watched, and sends the sound over. */
function shout({ horn, waves }, sid, start, target, now, passed) {
  const goal = target ? Math.max(-60, Math.min(60, Math.atan2(target.y - start.y, target.x - start.x) * 180 / Math.PI)) : 0;
  const was = aims.get(sid) ?? goal;
  const aim = was + (goal - was) * Math.min(1, passed / 220);
  aims.set(sid, aim);
  const into = target ? yelling(sid, now) : null;
  if (into == null) loudNow.delete(sid);
  else if (!loudNow.has(sid) && !still()) { loudNow.add(sid); heard(sid); }
  const out = raised(sid, now);
  horn.style.opacity = out.toFixed(2);
  const force = into == null ? 0 : Math.min(1, into * 8, (1 - into) * 8);
  horn.setAttribute('transform', `translate(${f1(start.x)} ${f1(start.y)}) rotate(${f1(aim + force * 3 * Math.sin(now / 21))}) scale(${((0.4 + 0.6 * out) * (1 + force * 0.12)).toFixed(3)})`);
  const reach = target ? Math.max(20, Math.hypot(target.x - start.x, target.y - start.y) - 34) : 0;
  waves.forEach((w, k) => {
    const q = into == null ? 0 : (into * 2.5 + k / WAVES) % 1;
    const size = 9 + 13 * q;
    w.style.opacity = (force * Math.sin(q * Math.PI)).toFixed(2);
    w.setAttribute('d', `M0 ${f1(-size)}Q${f1(size * 0.8)} 0 0 ${f1(size)}`);
    w.setAttribute('transform', `translate(${f1(start.x)} ${f1(start.y)}) rotate(${f1(aim)}) translate(${f1(30 + reach * q)} 0)`);
  });
}
/** Puts everybody, the lines and what they carry where they belong at this moment. */
function send(now, passed) {
  move(now, passed);
  for (const { a, from, stacked, loud, knot, runs } of fans) {
    const start = { x: a.x + from.at[0], y: a.y + from.at[1] };
    const ends = runs.map(({ b, to }) => ({ x: b.x + to.at[0], y: b.y + to.at[1] }));
    const trunk = stacked ? start.x : start.x + (Math.min(...ends.map((b) => b.x)) - start.x) * 0.3; // everybody hangs on the same one
    knot.setAttribute('transform', `translate(${f1(start.x)} ${f1(start.y)})`);
    if (loud) shout(loud, from.sid, { x: loud.x + from.at[0], y: loud.y + from.at[1] }, ends[runs.findIndex((run) => run.to.sid === rounds.get(from.sid)?.sid)], now, passed);
    runs.forEach((run, i) => {
      const lively = run.working && !still();
      const end = ends[i];
      const slant = stacked ? 0 : Math.max(0, 12 - Math.abs(end.y - start.y)); // boxes almost level: a gentle slope, not a kink
      const pts = [[start.x, start.y], [trunk - slant, start.y], [trunk + slant, end.y], [end.x, end.y]];
      run.line.setAttribute('d', `M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}`);
      run.pin.setAttribute('cx', f1(end.x)); run.pin.setAttribute('cy', f1(end.y));
      run.title.setAttribute('visibility', stacked ? 'hidden' : 'visible'); // no room for words there
      run.title.setAttribute('x', f1((trunk + end.x) / 2 + 1)); run.title.setAttribute('y', f1(end.y - 11));
      const length = lengthOf(pts);
      // All lines keep the same time, so that on the trunk they share nothing piles up.
      // Everything moves up two places before it starts over, as emails and meetings take turns.
      const phase = still() ? 0.5 : (((now / 1000) * SPEED) / APART) % 2 - 1;
      run.mails.forEach((m, k) => {
        const gone = (k + phase) * APART;
        const seen = Math.max(0, Math.min(1, (gone - 8) / 14, (length - gone - 6) / 14));
        m.style.opacity = seen.toFixed(2);
        if (!seen) return;
        const [x, y] = pointAt(pts, gone / length);
        m.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(lively ? 7 * Math.sin(gone / 13) : -6).toFixed(1)})`);
      });
    });
  }
}
function frame() {
  if (!stage.length || !stage[0].node.isConnected || document.documentElement.dataset.theme !== 'corporate' || still()) { running = false; return; }
  const now = Date.now();
  send(now, Math.min(1000, now - before));
  before = now;
  requestAnimationFrame(frame);
}

export const corporate = {
  figure, mark, ornament, mini, scene, unit: UNIT, label: 'Monuments', counting: 'Circling back',
  count: (n) => `${n.toLocaleString('en')} ${n === 1 ? 'slide' : 'slides'} shown`, finished: (n) => `${n} pointless ${n === 1 ? 'monument' : 'monuments'} approved`,
  rule: `One slide for every 50k tokens, ${UNIT} slides for a monument.`,
};
