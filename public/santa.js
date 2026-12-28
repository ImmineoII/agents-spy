// Artwork for the Santa's Workshop look: the last weeks before Christmas. The session is Santa, its agents are the elves,
// and the tokens a project uses build toys. New class names start with sw-, as all stylesheets are loaded.
import { LAYOUTS, el, gradient, placeOf, standing, turn, widthOf } from '/egypt.js';
import { EYE, HEAD, carryBubbles, course, f1, group, lengthOf, part, person, pick, pointAt, still } from '/orchestra.js';

const UNIT = 42; // parts for one toy
const circle = (cls, cx, cy, r) => el('circle', { class: cls, cx, cy, r });
const oval = (cls, cx, cy, rx, ry, turned = 0) => el('ellipse', { class: cls, cx, cy, rx, ry, ...(turned && { transform: `rotate(${turned} ${cx} ${cy})` }) });
const rect = (cls, x, y, width, height, rx = 0) => el('rect', { class: cls, x, y, width, height, rx });
const line = (cls, d, width) => part(`sw-line ${cls}`, d, { 'stroke-width': width });
const BOW = 'M0 0C-3 -6 -9 -6.500 -8.500 -2.500C-8 .5 -3 .5 0 0C3 .5 8 .5 8.500 -2.500C9 -6.500 3 -6 0 0Z';
const bow = (x, y, s, cls = 'sw-gold') => part(cls, BOW, { transform: `translate(${x} ${y}) scale(${s})` });

// ---------- portraits, in profile ----------
const coat = (cls) => part(cls, 'M1 40C3 34.500 9.500 32 16 31L23.500 31C29.500 32 34.500 35 36 40Z');
const list = () => group({ class: 'sw-list' }, part('sw-paper', 'M33.500 14.500H41.500V30.500C40 32.500 36.500 29.500 33.500 31.500Z'), line('sw-l-ink', 'M37.500 18.500H40M37.500 22.500H40M37.500 26.500H40', 1), line('sw-l-green sw-ticks', 'M34.600 18.500L35.300 19.300L36.500 17.600M34.600 22.500L35.300 23.300L36.500 21.600M34.600 26.500L35.300 27.300L36.500 25.600', 1));
const spectacles = () => line('sw-l-gold', 'M22.400 17.900L14.500 16.600M28.700 17.900A3.100 3.100 0 1 1 22.500 17.900A3.100 3.100 0 1 1 28.700 17.900', 1);
const claus = (cloth, skin) => [ // hat, spectacles and a great white beard
  coat(cloth), part(skin, HEAD), circle('sw-cheek', 22.500, 21, 2.300),
  part('sw-beard', 'M12.500 15.500L17.500 17C17.500 20.500 20 22.800 24 23C27 22.800 30.500 22.800 31.500 25C32.500 29.500 30.500 34.500 26.500 37C22 39.500 15.500 38 12.500 33.500C9.500 29 11 21 12.500 15.500Z'),
  line('sw-l-fold', 'M16.500 24C16 28 17.500 32 20 34.500M22 27.500C22 30.500 23 33 24.500 34.500', 1),
  part('sw-snow', 'M32.800 21.500C29.500 20 25.500 21 22 25.200C25.500 26.500 30.500 26 33.300 23.600Z'), line('sw-l-fold', 'M32.800 23.900C30 26.200 25.500 26.500 22.200 25.300', 0.9),
  circle('sw-nose', 30.700, 19.200, 1.900), part('inkfill', EYE), line('sw-l-gold', 'M22.400 17.900L14.500 16.600M28.700 17.900A3.100 3.100 0 1 1 22.500 17.900A3.100 3.100 0 1 1 28.700 17.900', 1), line('sw-l-snow', 'M23.500 13.800L28 13.900', 2),
  part(cloth, 'M29 11.500C29.500 2 23.500 -5 15 -5C7 -5 1.500 .500 1.500 8.500C4 5.500 7.500 5.500 10.800 7L11 13.500Z'), line('sw-l-dim', 'M11.500 7.500C14 3.500 17.500 1.500 21 1.500', 1),
  line('sw-l-snow', 'M11.200 12.700L28.800 10.800', 4.600), circle('sw-snow', 1.800, 10, 3.300),
];
const holly = (x, y) => [part('sw-green', `M${x} ${y}C${x - 3} ${y - 4} ${x - 6} ${y - 3} ${x - 7.5} ${y - 1}C${x - 5} ${y + 1.5} ${x - 2} ${y + 1.5} ${x} ${y}C${x + 3} ${y - 4} ${x + 6} ${y - 3} ${x + 7.5} ${y - 1}C${x + 5} ${y + 1.5} ${x + 2} ${y + 1.5} ${x} ${y}Z`), circle('sw-red', x - 1.3, y, 1.5), circle('sw-red', x + 1.4, y - 0.4, 1.5)];
// The four who go through the list.
const BOSSES = [
  () => [...claus('sw-red', 'sw-rosy'), list()], // Santa
  () => [ // Mrs Claus: a white bun with holly
    coat('sw-red'), part('sw-snow', 'M12 31.500C14 29.500 25 28.500 28 31C29 34 26 36 23.500 34.500C21.500 37 18 37 16.500 34.800C13.500 36 11 34.500 12 31.500Z'), part('sw-rosy', HEAD), circle('sw-cheek', 22.800, 21.500, 2.300),
    circle('sw-beard', 13, 1.500, 6), line('sw-l-fold', 'M9.500 1.500C10.500 -1.500 14.500 -2 16 .500', 1), part('sw-beard', 'M12.500 21.500C8 13 11 4.500 20.500 4.500C26.500 4.500 29.500 8.500 28.500 12.500C24 11.500 20.500 13 18.800 17L16 21.500Z'), line('sw-l-fold', 'M12.500 13.500C14.500 9.500 18.500 7.500 23.500 8', 1),
    ...holly(16.500, 6), part('inkfill', EYE), line('sw-l-snow', 'M23.500 13.800L28 13.900', 1.500), spectacles(), part('sw-red', 'M26.300 24.200C27.300 22.800 28.800 22.600 30 23.300C29.300 25.200 27.500 25.600 26.300 24.200Z'), list()],
  () => [...claus('sw-red', 'skin tone-3'), ...holly(20.500, 11), list()], // Father Christmas, with holly on the hat
  () => [ // the snowman: top hat, carrot and scarf
    circle('sw-snow', 18, 43, 17), circle('sw-snow', 18, 18, 11.500), part('sw-frost', 'M18 29.500A11.500 11.500 0 0 1 9 10.800C8.500 18 12 24.500 22 28.700Z'), circle('sw-ink', 22, 15, 1.500), circle('sw-ink', 27, 15.300, 1.300),
    part('sw-orange', 'M25 17.500L36 20.500L25 21.500C23.800 20.500 23.800 18.500 25 17.500Z'), line('sw-l-ink', 'M18.500 22.500C20.500 25 23.500 25.700 26 24.800', 1.400), part('sw-red', 'M8.500 26.500C14 30 22 30 28 26.500L29 30.500C23 34 13.500 34 8 30.500ZM11 31H17L16 39.500H10.500Z'),
    part('sw-ink', 'M9 -5.500H26V5.500H31V9H4.500V5.500H9Z'), rect('sw-red', 9, 1.500, 17, 4), list()],
];
// An elf: hat, hair, coat and tool depend on who it is.
const CAPS = [
  (c) => [part(c, 'M11 13.500C11.500 7 13.500 2 12.500 -2.500C20 -2 27 4 28.700 12Z'), circle('sw-gold', 12, -2.500, 2.200)], // tall and pointed
  (c) => [part(c, 'M28.700 12C28 3.500 22 -.5 15 -.5C8 -.5 3.300 4.500 3 12C5.500 9.500 8.500 9 11 10L11.200 14Z'), circle('sw-gold', 3, 13, 2.200)], // the tip hangs down
  (c) => [part(c, 'M11 14C10 5 15 2 20.500 2C26 2 29 7 28.700 12.300Z'), circle('sw-snow', 19, 0.800, 3)], // knitted, with a bobble
];
const LOCKS = [
  'M12 13.500H18L17 17L14.500 20.500L12.500 20Z', // short
  'M12 13.500H18C18.500 19 17 23 16 28C14 31.500 9 32 6.500 30.500C9 26 9.500 20 12 13.500Z', // long
  'M12 13.500H18L17 18.500L13.500 20C12.500 22 13.500 24 12 26C13 28 11.500 30 9.500 31.500C8.500 29.500 8.300 28 9.300 26C8.300 24 9.300 21.500 10 19.500Z', // a plait
];
const TOOLS = [
  () => [line('sw-l-wood', 'M31 39.500L37 19', 2.800), part('sw-steel', 'M32 13.500L43 17L41.700 21L30.700 17.500Z')], // a hammer
  () => [line('sw-l-wood', 'M31 39.500L35.800 26', 2.400), part('sw-steel', 'M34 26.500L36 21.500L40 23L38 28Z'), part('sw-red', 'M36 21.500C36 17 38.500 15.500 39.500 11.500C42.500 15 42.500 19.500 40 23Z')], // a paintbrush
  () => [line('sw-l-snow', 'M33.500 39.500V20.500C33.500 13.500 42 13.500 42 20.500', 3.600), line('sw-l-red', 'M32 35L35 32.500M32 29.500L35 27M32 24L35 21.500M34.500 17.300L37 18.300M39.500 14.800L38.800 17.500', 1.800)], // a candy cane
  () => [part('sw-steel', 'M32.500 31L33.500 10.500L42 13.500L39.500 31Z'), line('sw-l-dim', 'M42 14.500L40.500 16.500L41.500 18.500L40.200 20.500L41 22.500L39.900 24.500L40.500 26.500L39.500 28.500', 1), rect('sw-wood', 31.500, 30.500, 9, 7, 2.500)], // a saw
  () => [line('sw-l-steel', 'M32 39.500L36.500 23', 3.200), line('sw-l-steel', 'M34 13.500C32 17 33.500 22 37.500 22.500C41.500 22.500 43.500 18.500 42 15', 3)], // a spanner
  () => [line('sw-l-wood', 'M37 39.500V20', 1.800), ...['sw-red', 'sw-gold', 'sw-sky', 'sw-snow'].map((c, i) => part(c, 'M0 0V-8.500C4 -8.500 5.500 -4 0 0Z', { transform: `translate(37 20) rotate(${i * 90})` })), circle('sw-gold', 37, 20, 1.300)], // a windmill on a stick
  () => [circle('sw-wood', 33.500, 17, 2.300), circle('sw-wood', 41, 17, 2.300), circle('sw-wood', 37.300, 33, 6.300), circle('sw-wood', 37.300, 21.500, 5.300), circle('sw-cream', 37.300, 23.500, 2.400), circle('sw-ink', 35.300, 20.300, 0.800), circle('sw-ink', 39.300, 20.300, 0.800), circle('sw-ink', 37.300, 22.700, 0.900), circle('sw-cream', 37.300, 33.500, 3.500)], // a teddy bear
  () => [line('sw-l-steel', 'M34 30L41.500 13M40.500 30L33 13', 2.600), line('sw-l-red', 'M35.500 34.500A2.800 2.800 0 1 1 29.900 34.500A2.800 2.800 0 1 1 35.500 34.500M44.600 34.500A2.800 2.800 0 1 1 39 34.500A2.800 2.800 0 1 1 44.600 34.500', 2)], // scissors
  () => [line('sw-l-gold', 'M33.500 17C33.500 12.500 41 12.500 41 17', 1.600), rect('sw-green-deep', 31.500, 17, 11.500, 3, 1), rect('sw-glow', 32.500, 20, 9.500, 13), part('sw-orange', 'M37.300 31.500C33.500 31 34.500 27 37.300 23.500C40 27 41 31 37.300 31.500Z'), line('sw-l-green', 'M32.500 20V33M42 20V33', 1.300), rect('sw-green-deep', 31, 33, 12.500, 3, 1)], // a lantern
  () => [part('sw-gold', 'M29.500 33C33 30 31 19 37.300 18.500C43.500 19 41.500 30 45 33Z'), circle('sw-orange', 37.300, 34.500, 2.200), bow(37.300, 18.500, 0.800, 'sw-red')], // a bell
  () => [line('sw-l-snow', 'M37 40V27', 2), circle('sw-pink', 37, 20, 8), line('sw-l-red', 'M37 20C38.500 18 41 20 39.500 22.500C37 25.500 32.500 23 33 19C34 14.500 40.500 13.500 43 17.500', 1.800)], // a lollipop
  () => [part('sw-gold', 'M28.500 27.500C31 30 34 28.500 35 26C33 23 34 17.500 38.500 17.500C43.500 17.500 44.500 23 42.500 26C45.500 30 43 36.500 37 36.500C31 36.500 28 33 28.500 27.500Z'), part('sw-orange', 'M43 21L47 22.500L43 24.300Z'), circle('sw-ink', 40.300, 21.300, 1)], // a rubber duck
];
const SUITS = ['sw-green', 'sw-plum', 'sw-sky', 'sw-orange'];
const elf = (state, look) => { // three caps in four colours: twelve elves
  const suit = SUITS[look % 4];
  const { skin, tint, face } = person(look);
  return [
    coat(suit), part(skin, HEAD), part(tint, LOCKS[(look + Math.floor(look / 3)) % 3]),
    part(skin, 'M20 21.500C16 22 12.500 19.500 7 13.500C12.500 12.500 18 13.800 20 17Z'), line('sw-l-ear', 'M18 19C15 18.500 13 17 11 15', 1), circle('sw-cheek', 23.500, 22, 1.700),
    ...CAPS[look % 3](look % 5 === 4 ? 'sw-red' : suit), line('sw-l-snow', 'M11.300 13.600L28.600 12', 3.200), ...face,
    ...(state === 'done' ? [part('ink', 'M23.500 18.300C24.600 16.800 26.500 16.800 27.500 18.200M25.500 23C26.500 24.600 28 24.500 29.200 23.500'),
      rect('sw-red', 31, 25.500, 13, 11, 1), rect('sw-gold', 36.300, 25.500, 2.400, 11), rect('sw-gold', 31, 29.500, 13, 2), bow(37.500, 25.500, 0.650), part(skin, 'M30 35.500H37L35 40H29Z')]
      : state === 'quiet' ? [part('ink', 'M23.500 17.700C24.600 19.200 26.500 19.200 27.500 18M27.500 23.900L29.200 24')]
        : [part('inkfill', EYE), part('ink', 'M23.300 15.600L27.500 15.700M26.500 23.800C27.500 24.500 28.500 24.400 29.300 23.800'), ...TOOLS[look % TOOLS.length]()]),
    part('sw-gold', 'M13.500 30.500L25.500 29.500L27.500 33L24.500 32.500L23 36L20 33L17 36L15.800 33L12 34Z'),
  ];
};
function figure(role, state, look = 0) {
  const bust = (cls, box, ...kids) => el('svg', { viewBox: box, class: `bust ${cls}`, 'aria-hidden': 'true' }, ...kids);
  // A candy cane, snapped in two.
  if (state === 'failed') return bust('sw-snapped', '0 0 40 40', line('sw-l-snow', 'M13 35L17 23.500', 5), line('sw-l-red', 'M12 32.500L16.800 31.500M14 27.500L18.500 26.500', 2), line('sw-l-snow', 'M20.500 18.500L22 13.500C24.500 6 34 9.500 31.500 17', 5), line('sw-l-red', 'M19.500 16.500L23.700 16M22.500 9.500L25.500 12.500M29.500 7.500L28.500 11.500', 2), line('sw-l-gold', 'M12 18L15 19.500M23.500 23L26 25M15.500 14.500L16.800 16.800', 1.400));
  if (role === 'boss') return bust('sw-santa', '-2 -8 45 48', ...BOSSES[look % BOSSES.length]());
  const shown = ['done', 'quiet'].includes(state) ? state : 'working';
  return bust('sw-elf', '-5 -6 46 46', group({ transform: 'translate(40 1.5) scale(-1 1)' }, ...elf(shown, look)), ...(shown === 'quiet' ? [part('zed', 'M0 12H6L0 19H6')] : []));
}

// ---------- status ----------
const icon = (box, cls, ...kids) => el('svg', { viewBox: box, class: `mark ${cls}`, 'aria-hidden': 'true' }, ...kids);
const mark = (state) => ({
  // A bauble that was dropped.
  failed: () => icon('0 0 24 24', 'sw-broken', part('sw-out', 'M14.500 6.300A8.300 8.300 0 1 1 9.500 6.300L10.500 10.500L8.300 13L12.200 15L11 18.500'), part('sw-out', 'M9.700 3.500H14.300V6H9.700Z'), part('sw-out', 'M16.500 11L13.800 12.800')),
  // A hammer, tapping a nail in.
  working: () => icon('0 0 26 22', 'sw-tapping', line('sw-l-nail', 'M7 20.500V14.500M4.300 14.500H9.700', 2), group({ class: 'sw-hammer' }, line('sw-l-grip', 'M10 9H24', 2.600), part('sw-head', 'M4.500 4.500H9.500L10.500 6.500V11.500L9.500 13.500H4.500Z'))),
  // A letter for you, and it wants an answer.
  needs: () => icon('0 0 28 22', 'sw-letter', rect('sw-envelope', 2, 5, 24, 15.500, 2), part('sw-flap', 'M3 6.500L14 14.500L25 6.500'), circle('sw-seal', 14, 14.300, 2.800)),
  // Wrapped and ready: yours to open.
  idle: () => icon('0 0 24 23', 'sw-present', part('sw-out', 'M3.500 11.500H20.500V21.500H3.500Z'), part('sw-out', 'M2 7.500H22V11.500H2Z'), part('sw-out', 'M12 7.500V21.500M12 7.500C9 1 4.500 2 6 5C7 7 10 7.300 12 7.500C14 7.300 17 7 18 5C19.500 2 15 1 12 7.500Z')),
})[state]?.();

// The ornament in the header line: a sprig of holly on a string of lights.
const LEAF = 'M0 0C2.500 -1 3 -4 6 -3C7.500 -5.500 10 -5.500 11.500 -3.500C14 -4.500 16 -3 18.500 -2.500C16.500 -.5 16 1.500 13 1.500C11.500 4 9 4 7.500 2C5 3.500 2.500 2.500 0 0Z';
const ornament = () => el('svg', { viewBox: '0 0 120 20', class: 'winged sw-holly', 'aria-hidden': 'true' },
  part('sw-cord', 'M2 10C10 14 16 14 22 10S36 6 41 10M79 10C84 6 92 6 98 10S110 14 118 10'), ...[[12, 13], [31, 8], [89, 7], [108, 13]].map(([x, y], i) => part(['sw-red', 'sw-gold'][i % 2], `M${x - 1.700} ${y}C${x - 3} ${y + 4} ${x} ${y + 6} ${x} ${y + 6}S${x + 3} ${y + 4} ${x + 1.700} ${y}Z`)),
  part('sw-green', LEAF, { transform: 'translate(61 11) rotate(-10)' }), part('sw-green', LEAF, { transform: 'translate(59 11) scale(-1 1) rotate(-10)' }), circle('sw-red', 57.500, 12, 2.400), circle('sw-red', 62.500, 12, 2.400), circle('sw-red', 60, 8.300, 2.400));

// ---------- toys ----------
// Each one is drawn on 100 units of width, from the bench (0) up to about -60.
const eyes = (x1, x2, y, r = 1.500) => [circle('sw-ink', x1, y, r), circle('sw-ink', x2, y, r)];
const wheel = (x, y, r, cls = 'sw-red') => [circle('sw-ink', x, y, r), circle(cls, x, y, r * 0.72), line('sw-l-dim', `M${x - r * 0.6} ${y}H${x + r * 0.6}M${x} ${y - r * 0.6}V${y + r * 0.6}`, 1), circle('sw-gold', x, y, r * 0.24)];
const gift = (x, y, w, h, cls, tie = 'sw-gold') => [rect(cls, x, y - h, w, h, 1), rect('sw-shade', x + w * 0.72, y - h, w * 0.28, h), rect(tie, x + w * 0.42, y - h, w * 0.16, h), rect(tie, x, y - h * 0.62, w, h * 0.14), bow(x + w / 2, y - h, w / 34, tie)];
const star = (cls, x, y, r) => part(cls, `M${Array.from({ length: 10 }, (_, i) => { const q = -Math.PI / 2 + (i * Math.PI) / 5; const d = i % 2 ? r * 0.45 : r; return `${f1(x + d * Math.cos(q))} ${f1(y + d * Math.sin(q))}`; }).join('L')}Z`);
const both = (cls, d) => [part(cls, d), part(cls, d, { transform: 'translate(100 0) scale(-1 1)' })];
const cone = (cls, x, y, w, h) => [part(cls, `M${x} ${y}L${x + w / 2} ${y - h}L${x + w} ${y}Z`), part('sw-shade', `M${x + w / 2} ${y - h}L${x + w} ${y}H${x + w * 0.62}Z`)];
const HORSE = 'M26 -38C34 -33 52 -33 62 -37L66 -54L74 -61L76 -55L88 -46C90 -42 87 -39 83 -40L76 -43C76 -33 74 -26 68 -23C58 -20 40 -20 32 -23C25 -26 23 -32 26 -38Z';
const pony = (x, y, s, saddle) => group({ transform: `translate(${x} ${y}) scale(${s})` }, part('sw-cream', 'M30 -26L20 -8H27L40 -24ZM62 -26L76 -8H83L72 -28Z'), part('sw-cream', HORSE), part('sw-brown', 'M61 -36C57 -44 59 -57 72 -60L69 -50L65 -37ZM27 -37C16 -40 9 -30 12 -18C17 -20 20 -28 27 -31Z'), part(saddle, 'M38 -36C45 -34 53 -34 59 -36L56 -23H42Z'), circle('sw-ink', 78, -50, 1.500));
const nested = (x, s, shawl, dress) => group({ transform: `translate(${x} 0) scale(${s})` }, part(shawl, 'M-15 0C-21 -10 -20 -26 -12 -34C-15 -48 -9 -60 0 -60S15 -48 12 -34C20 -26 21 -10 15 0Z'), part(dress, 'M-18.400 -12C-18.500 -22 -15 -30 -9 -34H9C15 -30 18.500 -22 18.400 -12C18 -7 16.500 -3 15 0H-15C-16.500 -3 -18 -7 -18.400 -12Z'), oval('sw-cream', 0, -14, 11, 12), circle('sw-red', 0, -17, 3.600), circle('sw-gold', 0, -17, 1.400), line('sw-l-green', 'M0 -13V-5M0 -8C-3 -8 -5 -10 -6 -12M0 -8C3 -8 5 -10 6 -12', 1.300),
  circle('sw-face', 0, -46, 8.500), part('sw-brown', 'M-8.500 -46C-8.500 -56 8.500 -56 8.500 -46C5 -48 1.500 -50 0 -53C-1.500 -50 -5 -48 -8.500 -46Z'), ...eyes(-3, 3, -45, 1), circle('sw-cheek', -5, -42.500, 1.400), circle('sw-cheek', 5, -42.500, 1.400), line('sw-l-red', 'M-1.800 -41.500Q0 -40 1.800 -41.500', 1), bow(0, -34.500, 0.700, 'sw-gold'), part('sw-shade', 'M9 -57C15 -52 14 -42 12 -34C20 -26 21 -10 15 0H8C14 -14 14 -40 9 -57Z'));
const TOYS = [
  { // a teddy bear
    plan: 'M16 -10C16 -15 19 -18 21 -20C20 -28 25 -34 32 -34C28 -39 28 -43 30 -47C24 -52 27 -61 35 -61C39 -61 41 -59 43 -57H57C59 -59 61 -61 65 -61C73 -61 76 -52 70 -47C72 -43 72 -39 68 -34C75 -34 80 -28 79 -20C81 -18 84 -15 84 -10C84 -4 79 0 73 0H27C21 0 16 -4 16 -10Z',
    draw: () => [circle('sw-fur', 35, -53, 7.800), circle('sw-fur', 65, -53, 7.800), circle('sw-cream', 35, -53, 4), circle('sw-cream', 65, -53, 4), oval('sw-fur-deep', 28, -23, 7, 11.500, 28), oval('sw-fur-deep', 72, -23, 7, 11.500, -28), oval('sw-fur', 50, -17, 23, 17), oval('sw-cream', 50, -14, 13, 11),
      circle('sw-fur', 27, -10.500, 10.500), circle('sw-fur', 73, -10.500, 10.500), circle('sw-cream', 27, -10, 5.500), circle('sw-cream', 73, -10, 5.500), oval('sw-fur', 50, -43, 21.500, 16.500), oval('sw-cream', 50, -38, 9.500, 7), oval('sw-ink', 50, -41.500, 3.300, 2.200), ...eyes(41, 59, -46, 1.900), line('sw-l-ink', 'M50 -40V-37M46 -36.500Q50 -33.500 54 -36.500', 1.100), bow(50, -25, 1.250, 'sw-red'), circle('sw-gold', 50, -26, 2)],
  },
  { // a rocking horse
    plan: 'M4 -10L20 -5L26 -24C23 -27 23 -29 24 -31C20 -28 17 -20 12 -18C9 -30 16 -40 27 -37C36 -33 52 -33 60 -37C57 -46 60 -58 74 -61L76 -55L88 -46C90 -42 87 -39 83 -40L76 -43C76 -35 75 -30 72 -27L80 -5L96 -10V-6C75 2 25 2 4 -6Z',
    draw: () => [part('sw-cream', 'M29 -27L19 -4H27L40 -24ZM60 -24L73 -4H81L73 -28Z'), part('sw-dim', 'M33 -24L31 -4H36L44 -23ZM56 -23L64 -4H69L66 -24Z'), part('sw-cream', HORSE), part('sw-brown', 'M61 -36C57 -44 59 -57 72 -60L69 -50L65 -37ZM27 -37C16 -40 9 -30 12 -18C17 -20 20 -28 27 -31Z'), ...[[34, -29, 2.300], [30, -33, 1.600], [66, -29, 2.200], [71, -34, 1.700]].map(([x, y, r]) => circle('sw-dim', x, y, r)),
      part('sw-red', 'M38 -36C45 -34 53 -34 59 -36L56 -23H42Z'), line('sw-l-gold', 'M40 -34.500L43.500 -24H54.700L57.500 -34.500M83 -49.500L79.500 -42M81 -46L67 -41', 1.400), circle('sw-ink', 77, -50, 1.500), line('sw-l-red', 'M6 -8.500C25 0 75 0 94 -8.500', 4), line('sw-l-gold', 'M10 -7.500C28 -1 72 -1 90 -7.500', 1)],
  },
  { // a steam train
    plan: 'M7 -55H43V-50H39V-35H46C47 -42 57 -42 58 -35H64V-48H60V-55H80V-48H76V-35H83C92 -34 92 -14 85 -12L98 0H80C76 0 74 -1 70 -4H60C54 0 48 0 44 -4H38C32 0 18 0 13 -9V-50H7Z',
    draw: () => [circle('sw-smoke', 72, -57.500, 3.800), circle('sw-smoke', 79, -58.500, 2.500), oval('sw-gold', 52, -35, 5.500, 5.500), rect('sw-ink', 65, -48, 11, 14), part('sw-gold', 'M61 -54H80L77 -47H64Z'), rect('sw-green', 34, -35, 49, 22, 3), oval('sw-ink', 83, -24, 5.500, 11), oval('sw-gold', 84.500, -24, 2.600, 5), line('sw-l-gold', 'M47 -35V-13M61 -35V-13M74 -35V-13', 1.800), rect('sw-shade', 34, -21, 46, 8),
      rect('sw-red', 13, -51, 26, 40, 1), rect('sw-lit', 18, -46, 16, 14, 1), line('sw-l-gold', 'M26 -46V-32', 1.300), rect('sw-ink', 7, -55, 36, 5, 2), rect('sw-ink', 10, -14, 77, 4), part('sw-red', 'M85 -13L98 0H80Z'), line('sw-l-gold', 'M86 -9L88 0M89.500 -7L93 0', 1), ...wheel(24, -10, 10), ...wheel(50, -10, 10), ...wheel(71, -6.500, 6.500), line('sw-l-steel', 'M24 -7H50', 2)],
  },
  { // a jack-in-the-box
    plan: 'M24 0V-26H22V-31H44C40 -34 36 -34 30 -33C24 -34 24 -41 30 -41C35 -41 38 -40 42 -39C39 -42 39 -46 40 -49C34 -54 30 -52 26 -46C22 -47 22 -52 27 -56C36 -62 44 -61 50 -56C56 -61 64 -62 73 -56C78 -52 78 -47 74 -46C70 -52 66 -54 60 -49C61 -46 61 -42 58 -39C62 -40 65 -41 70 -41C76 -41 76 -34 70 -33C64 -34 60 -34 56 -31H78V-26H76V0Z',
    draw: () => [part('sw-plum', 'M28 -29L22 -31H78L72 -29Z'), line('sw-l-steel', 'M44 -27L57 -29L43 -31.500L57 -34L44 -36', 1.800), line('sw-l-red', 'M44 -35L31 -37M56 -35L69 -37', 3.400), circle('sw-snow', 29, -37, 3.800), circle('sw-snow', 71, -37, 3.800), part('sw-green', 'M41 -46C38 -56 30 -54 26 -47C26 -58 42 -63 51 -55V-46Z'), part('sw-red', 'M59 -46C62 -56 70 -54 74 -47C74 -58 58 -63 49 -55V-46Z'), circle('sw-gold', 26, -46.500, 2.600), circle('sw-gold', 74, -46.500, 2.600),
      circle('sw-face', 50, -45, 9), part('sw-green', 'M41 -47C41 -56 47 -57 50 -57V-50Z'), part('sw-red', 'M59 -47C59 -56 53 -57 50 -57V-50Z'), ...eyes(46.500, 53.500, -45.500, 1.200), circle('sw-red', 50, -43, 1.700), line('sw-l-ink', 'M45.500 -41Q50 -36.500 54.500 -41', 1.100), part('sw-gold', 'M40 -36L44 -31L47 -35L50 -30L53 -35L56 -31L60 -36Z'),
      rect('sw-red', 24, -26, 52, 26, 1), rect('sw-sky', 28, -22, 44, 18, 1), star('sw-gold', 50, -12.500, 8), rect('sw-gold', 22, -29, 56, 4, 1), rect('sw-shade', 64, -25, 12, 25), line('sw-l-steel', 'M76 -13H83V-19', 2), circle('sw-red', 83, -20, 2.300)],
  },
  { // a doll's house
    plan: 'M14 0V-34H7L32 -51V-61H40V-56L50 -62L93 -34H86V0Z',
    draw: () => [rect('sw-brown', 32, -60, 8, 16), rect('sw-red', 31, -61, 10, 2.500), rect('sw-pink', 14, -35, 72, 35), part('sw-pink', 'M18 -35L50 -58L82 -35Z'), rect('sw-shade', 70, -35, 16, 35), line('sw-l-red', 'M9 -34.500L50 -59.500L91 -34.500', 5), line('sw-l-snow', 'M12 -33L50 -56L88 -33', 1.300), circle('sw-snow', 50, -43.500, 6.500), circle('sw-lit', 50, -43.500, 4.800), line('sw-l-snow', 'M50 -49V-38M44.500 -43.500H55.500', 1),
      ...[[20, -30], [68, -30], [20, -14], [68, -14], [44, -30]].flatMap(([x, y]) => [rect('sw-snow', x - 1.300, y - 1.300, 14.600, 12.600, 0.800), rect('sw-lit', x, y, 12, 10), line('sw-l-snow', `M${x + 6} ${y}v10M${x} ${y + 5}h12`, 1)]), rect('sw-snow', 14, -17.800, 72, 1.500), rect('sw-green', 43, -15, 14, 15, 1), circle('sw-gold', 54, -7, 1.100), rect('sw-snow', 41, -1.800, 18, 1.800), ...[[23, -3], [29, -3], [71, -3], [77, -3]].map(([x, y]) => circle('sw-red', x, y, 1.500))],
  },
  { // a clockwork robot
    plan: 'M29 0V-5H33V-11H28V-17C24 -14 14 -14 14 -20V-32C14 -36 18 -37 28 -36V-38H34V-55H48V-61H52V-55H66V-38H72V-36C82 -37 86 -36 86 -32V-20C86 -14 76 -14 72 -17V-11H67V-5H71V0Z',
    draw: () => [line('sw-l-steel', 'M50 -54V-58', 1.800), circle('sw-red', 50, -59, 2.600), rect('sw-steel-blue', 34, -55, 32, 18, 4), rect('sw-red', 30.500, -50, 4, 8, 1.500), rect('sw-red', 65.500, -50, 4, 8, 1.500), circle('sw-snow', 43, -48, 4.300), circle('sw-snow', 57, -48, 4.300), circle('sw-sky', 43, -48, 2.200), circle('sw-sky', 57, -48, 2.200), rect('sw-ink', 42, -42, 16, 3, 1), line('sw-l-snow', 'M46 -42v3M50 -42v3M54 -42v3', 0.800),
      rect('sw-steel-blue', 15, -36, 12, 14, 4), rect('sw-steel-blue', 73, -36, 12, 14, 4), line('sw-l-red', 'M17 -14C13 -18 15 -22 21 -22S29 -18 25 -14M75 -14C71 -18 73 -22 79 -22S87 -18 83 -14', 3), rect('sw-steel-blue', 28, -37, 44, 26, 3), rect('sw-shade', 62, -37, 10, 26, 3), rect('sw-cream', 34, -32, 26, 16, 2), circle('sw-red', 40, -27, 3), circle('sw-gold', 48, -27, 2.200), circle('sw-green', 54.500, -27, 2.200), line('sw-l-ink', 'M40 -27L41.500 -29M37 -20H57', 1.200), line('sw-l-red', 'M37 -20H48', 1.800),
      rect('sw-steel', 34, -11, 11, 7), rect('sw-steel', 55, -11, 11, 7), rect('sw-red', 29, -5, 18, 5, 2), rect('sw-red', 53, -5, 18, 5, 2)],
  },
  { // a sailing boat
    plan: 'M9 -19L18 -21C30 -30 40 -42 46 -52L49 -61L62 -58L53 -55C72 -46 82 -34 85 -21H93C90 -10 84 -3 76 0H26C18 -4 12 -10 9 -19Z',
    draw: () => [rect('sw-wood', 48.500, -60, 2.600, 44), part('sw-red', 'M51 -61L63 -58L51 -54.500Z'), part('sw-snow', 'M53 -54C72 -46 82 -34 85 -22H53Z'), part('sw-sky', 'M53 -40H74.500L78.500 -34.500H53Z'), part('sw-red', 'M53 -30H81.500L83.200 -26H53Z'), part('sw-cream', 'M46.500 -52C40 -42 30 -30 18 -22H46.500Z'), star('sw-red', 39, -30, 5),
      part('sw-red', 'M9 -19H93C90 -10 84 -4 78 -3H24C17 -5 12 -11 9 -19Z'), part('sw-snow', 'M9 -19H93L92 -15.500H10.300Z'), part('sw-shade', 'M93 -19C90 -10 84 -4 78 -3H62C74 -6 80 -12 82 -19Z'), ...[28, 42, 56].map((x) => circle('sw-gold', x, -10, 2.300)), part('sw-wood', 'M24 0L30 -5H36L33 0ZM76 0L70 -5H64L67 0Z'), rect('sw-wood', 22, -1.800, 56, 1.800, 0.900)],
  },
  { // a spinning top
    plan: 'M50 0L46 -5L12 -30C13 -40 26 -46 44 -47V-54C42 -61 58 -61 56 -54V-47C74 -46 87 -40 88 -30L54 -5Z',
    draw: () => [part('sw-steel', 'M46 -7H54L50 0Z'), part('sw-red', 'M44 -6L12 -30H88L56 -6Z'), part('sw-gold', 'M34 -13.500L23 -21.700H77L66 -13.500Z'), part('sw-green', 'M12 -30C13 -41 28 -47 50 -47S87 -41 88 -30Z'), part('sw-snow', 'M12 -31.500H88V-28H14.500Z'), ...[20, 33.500, 47, 60.500, 74].map((x) => star('sw-gold', x + 3, -36, 3.700)), part('sw-shade', 'M64 -46C78 -44 87 -38 88 -30L56 -6H50C64 -18 70 -32 64 -46Z'), rect('sw-gold', 40, -49, 20, 3.500, 1.500), rect('sw-wood', 47.500, -57, 5, 9), oval('sw-red', 50, -57.500, 6.500, 3.300), line('sw-l-glint', 'M20 -36C24 -40 30 -42 36 -43', 1.500)],
  },
  { // a castle of building blocks
    plan: 'M8 0V-42H6L18 -61L30 -42H28V-28H36V-42H34L50 -61L66 -42H64V-28H72V-42H70L82 -61L94 -42H92V0Z',
    draw: () => [...cone('sw-red', 6, -42, 24, 19), ...cone('sw-red', 70, -42, 24, 19), ...cone('sw-sky', 34, -42, 32, 19), ...[['sw-gold', 8, -14], ['sw-green', 8, -28], ['sw-sky', 8, -42], ['sw-green', 72, -14], ['sw-gold', 72, -28], ['sw-plum', 72, -42]].flatMap(([c, x, y]) => [rect(c, x, y, 20, 14, 1), line('sw-l-glint', `M${x + 1.500} ${y + 12.500}V${y + 1.500}H${x + 18.500}`, 0.900)]),
      rect('sw-plum', 36, -42, 28, 14, 1), part('sw-red', 'M28 0V-28H72V0H61C61 -17 39 -17 39 0Z'), line('sw-l-dim', 'M28 -14H40M60 -14H72M50 -28V-13', 0.900), part('sw-lit', 'M46 -31V-35A4 4 0 0 1 54 -35V-31Z'), line('sw-l-snow', 'M15 -3L18 -11L21 -3M16.200 -6H19.800M79.500 -3V-11C85 -11 85 -7.500 80 -7.500C86 -7.500 86 -3 79.500 -3M85 -23.500C80 -27 77 -24 79 -20C80 -17 84 -17 85 -18.500', 1.600), circle('sw-lit', 18, -35, 3), circle('sw-lit', 82, -35, 3)],
  },
  { // a biplane with a bear for a pilot
    plan: 'M6 -33L4 -47H15L26 -34L36 -35L35 -53V-58H76V-53H72L70 -37C76 -37 82 -36 86 -34L88 -44H92L93 -27L92 -10H88L86 -19C82 -17 78 -16 74 -15L68 -3C66 0 56 1 54 -4L53 -13H34L22 -20C22 -14 14 -14 14 -20Z',
    draw: () => [circle('sw-ink', 18, -18, 3.200), part('sw-gold', 'M8 -30L4 -47H15L28 -30Z'), circle('sw-fur', 47, -39, 5.500), circle('sw-fur', 43.500, -43, 2), circle('sw-fur', 50.500, -43, 2), line('sw-l-red', 'M41 -34C36 -36 34 -33 30 -35', 2.400), circle('sw-sky', 49.500, -40, 1.900), part('sw-red', 'M7 -31L36 -35L42 -33H54L58 -37C76 -38 88 -35 88 -27C88 -19 78 -15 70 -15L36 -16Z'), part('sw-shade', 'M10 -28L88 -26C88 -19 78 -15 70 -15L36 -16Z'),
      line('sw-l-wood', 'M42 -54L44 -16M68 -54L66 -16M42 -54L66 -16', 1.500), rect('sw-gold', 35, -58, 41, 5, 2.500), rect('sw-gold', 34, -19, 42, 5, 2.500), star('sw-snow', 23, -26.500, 5), line('sw-l-wood', 'M56 -14L60 -6L68 -14', 1.800), ...wheel(60, -6, 6), oval('sw-dim', 91, -27, 2, 17.500), circle('sw-gold', 90.500, -27, 3)],
  },
  { // a fire engine
    plan: 'M7 -34L9 -40L62 -61L65 -56L46 -45H66V-47H72C72 -53 80 -53 80 -47C88 -47 93 -36 93 -26V-6H84C82 2 68 2 65 -6H37C34 2 20 2 17 -6H7Z',
    draw: () => [part('sw-sky', 'M72 -46C72 -53 80 -53 80 -46Z'), rect('sw-red', 7, -34, 60, 28, 2), part('sw-red', 'M64 -47H82C89 -46 93 -36 93 -26V-6H64Z'), part('sw-glass-blue', 'M69 -42H80C84 -41 87 -34 87.500 -27H69Z'), line('sw-l-snow', 'M7 -17H93', 3), rect('sw-gold', 90, -14, 4, 5, 1), rect('sw-shade', 7, -12, 86, 6), ...[12, 27, 42].map((x) => rect('sw-steel', x, -30, 12, 9, 1)), circle('sw-gold', 60, -25, 4.500), circle('sw-red', 60, -25, 2),
      line('sw-l-steel', 'M9 -36L61 -58M12 -41L64 -62', 1.900), line('sw-l-steel', Array.from({ length: 8 }, (_, i) => `M${f1(13 + i * 6.300)} ${f1(-37.600 - i * 2.700)}l2.400 -4.600`).join(''), 1.200), rect('sw-ink', 34, -40, 8, 7, 1), ...wheel(27, -8.500, 8.500, 'sw-steel'), ...wheel(74, -8.500, 8.500, 'sw-steel')],
  },
  { // nested dolls
    plan: 'M9 0C2 -10 3 -26 12 -34C9 -48 15 -60 24 -60S39 -48 36 -34C40 -30 42 -26 43 -22C44 -25 46 -26 47 -27C45 -38 50 -47 57 -47S69 -38 67 -27C70 -25 72 -21 73 -17L76 -19C74 -27 79 -34 84.500 -34S95 -27 92 -19C98 -14 97 -5 93 0Z',
    draw: () => [nested(24, 1, 'sw-red', 'sw-green'), nested(57, 0.78, 'sw-sky', 'sw-plum'), nested(84.500, 0.56, 'sw-green', 'sw-red')],
  },
  { // a rubber duck in a Christmas hat
    plan: 'M8 -31C16 -24 30 -25 44 -30C40 -36 41 -44 46 -48C44 -56 40 -56 37 -50C32 -52 36 -61 48 -62C62 -63 74 -57 77 -47L78 -43C88 -45 96 -42 96 -38C92 -34 85 -33 78 -34C88 -26 92 -14 84 -5C80 -1 74 0 66 0H32C14 0 4 -14 8 -31Z',
    draw: () => [part('sw-gold', 'M8 -31C14 -25 26 -25 38 -29C52 -33 70 -36 80 -26C90 -18 90 -8 82 -3C78 -1 72 0 66 0H32C14 0 4 -14 8 -31Z'), circle('sw-gold', 61, -39, 17), part('sw-orange', 'M76 -44C88 -46 96 -42 96 -39C92 -34 84 -33 76 -34C74 -37 74 -41 76 -44Z'), line('sw-l-dim', 'M78 -39H92', 1), part('sw-duck-deep', 'M22 -17C30 -24 46 -24 58 -18C54 -8 34 -4 22 -17Z'), part('sw-shade', 'M88 -14C84 -2 74 0 66 0H32C24 0 18 -3 14 -8C36 -2 66 -2 88 -14Z'),
      circle('sw-snow', 67, -42, 3.800), circle('sw-ink', 68, -42, 2.200), circle('sw-cheek', 64, -34, 2.500), part('sw-red', 'M45 -48C44 -53 41 -55 38 -50C36 -58 44 -62 52 -61.500C64 -61 73 -55 76 -47Z'), line('sw-l-snow', 'M46 -48C56 -51 68 -50 76 -46', 4.400), circle('sw-snow', 38, -49.500, 3.300)],
  },
  { // a rocket on its way
    plan: 'M12 0C4 -8 14 -16 22 -12C24 -18 30 -18 33 -16L30 -20C30 -28 34 -31 38 -32C38 -44 42 -55 50 -62C58 -55 62 -44 62 -32C66 -31 70 -28 70 -20L67 -16C70 -18 76 -18 78 -12C86 -16 96 -8 88 0Z',
    draw: () => [part('sw-orange', 'M42 -16L50 2L58 -16Z'), part('sw-gold', 'M45 -16L50 -4L55 -16Z'), ...both('sw-red', 'M39 -33C32 -31 29 -25 30 -13L40 -20Z'), part('sw-snow', 'M50 -62C41 -54 37 -42 38 -30L41 -16H59L62 -30C63 -42 59 -54 50 -62Z'), part('sw-red', 'M50 -62C45 -57.500 42 -52.500 40.300 -47H59.700C58 -52.500 55 -57.500 50 -62Z'), part('sw-shade', 'M50 -62C59 -54 63 -42 62 -30L59 -16H52C57 -30 57 -48 50 -62Z'), circle('sw-gold', 50, -37, 6), circle('sw-glass-blue', 50, -37, 4.300), rect('sw-sky', 40.500, -23, 19, 3.500), rect('sw-ink', 43, -16.500, 14, 3, 1),
      ...[[20, -6, 8], [31, -9, 7.500], [80, -6, 8], [69, -9, 7.500], [42, -5, 6.500], [58, -5, 6.500], [50, -3, 5]].map(([x, y, r]) => circle('sw-smoke', x, y, r)), rect('sw-smoke', 14, -4, 72, 4, 2), star('sw-gold', 18, -46, 4.500), star('sw-gold', 82, -38, 3.800), star('sw-gold', 78, -56, 2.800)],
  },
  { // a carousel
    plan: 'M8 0V-7H14V-34H8V-40L48 -57V-62H52V-57L92 -40V-34H86V-7H92V0Z',
    draw: () => [rect('sw-dim', 14, -38, 72, 32), rect('sw-red', 43, -38, 14, 32), line('sw-l-gold', 'M50 -38V-6', 3), pony(12, -7, 0.36, 'sw-sky'), pony(55, -10, 0.36, 'sw-green'), pony(33, -4, 0.42, 'sw-red'), line('sw-l-gold', 'M16 -36V-6M29 -36V-16M53 -36V-17M72 -36V-20M84 -36V-6', 1.600), part('sw-cream', 'M8 -39L50 -58L92 -39Z'), part('sw-red', 'M8 -39L50 -58L25 -39ZM42 -39L50 -58L58 -39ZM75 -39L50 -58L92 -39Z'), part('sw-shade', 'M50 -58L92 -39H66Z'),
      ...Array.from({ length: 7 }, (_, i) => part(i % 2 ? 'sw-cream' : 'sw-green', `M${8 + i * 12} -40h12v2a6 5 0 0 1 -12 0Z`)), ...Array.from({ length: 8 }, (_, i) => circle('sw-gold', 8 + i * 12, -40, 1.400)), circle('sw-gold', 50, -59, 2.700), rect('sw-red', 12, -7.500, 76, 3.500, 1), rect('sw-gold', 8, -4, 84, 4, 1)],
  },
  { // a snow globe
    plan: 'M16 0L22 -13H31C16 -28 26 -62 50 -62S84 -28 69 -13H78L84 0Z',
    draw: () => [circle('sw-globe', 50, -35.500, 26), part('sw-snow', 'M25.500 -27C34 -33 44 -26 52 -28S68 -33 74.700 -27C71 -17 64 -10 50 -9.500S29 -17 25.500 -27Z'), rect('sw-brown', 53, -37, 14, 11), ...cone('sw-red', 50, -36.500, 20, 9), rect('sw-lit', 56, -33.500, 3.500, 4), rect('sw-green', 61.500, -33, 3.500, 7), rect('sw-wood', 38.500, -30, 3, 5), ...cone('sw-green', 31, -29, 18, 11), ...cone('sw-green', 33, -36, 14, 10), ...cone('sw-green', 35, -42, 10, 8), line('sw-l-snow', 'M30 -44h.1M37 -54h.1M46 -48h.1M54 -56h.1M60 -48h.1M69 -43h.1M50 -40h.1M66 -52h.1M28 -36h.1M72 -35h.1', 2.200),
      line('sw-l-glint', 'M30 -46C33 -53 39 -57 45 -58', 2.400), part('sw-red', 'M22 -13H78L84 0H16Z'), rect('sw-gold', 20, -14.500, 60, 3.500, 1.500), part('sw-shade', 'M66 -11H79L84 0H70Z'), star('sw-gold', 50, -5.500, 4.300), line('sw-l-gold', 'M27 -5.500H40M60 -5.500H73', 1.300)],
  },
  { // a gingerbread house
    plan: 'M10 0V-6H18V-27C8 -26 6 -32 11 -35L50 -61L64 -52V-58H74V-45L89 -35C94 -32 92 -26 82 -27V-6H90V0Z',
    draw: () => [rect('sw-ginger-deep', 65, -56, 8, 18), part('sw-snow', 'M63 -55C62 -60 76 -60 75 -55C75 -51 72 -51 72 -54C71 -52 68 -50 67 -54C66 -51 63 -51 63 -55Z'), part('sw-ginger', 'M18 0V-32L50 -54L82 -32V0Z'), part('sw-shade', 'M70 -40L82 -32V0H70Z'), line('sw-l-snow', 'M11.500 -31.500L50 -57.500L88.500 -31.500', 6), line('sw-l-snow', 'M17 -32V-28M24 -36V-31M31 -41V-37M38 -46V-41M62 -46V-41M69 -41V-37M76 -36V-31M83 -32V-28', 3), ...[[16, -35], [27, -42.500], [38, -50], [50, -57.500], [62, -50], [73, -42.500], [84, -35]].map(([x, y], i) => circle(['sw-red', 'sw-green', 'sw-gold'][i % 3], x, y, 2.500)),
      part('sw-ginger-deep', 'M43 0V-15C43 -23 57 -23 57 -15V0Z'), line('sw-l-snow', 'M43 0V-15C43 -23 57 -23 57 -15V0', 1.600), circle('sw-gold', 54, -8, 1.200), part('sw-red', 'M50 -35C44 -40 46 -45 50 -41.500C54 -45 56 -40 50 -35Z'), ...[24, 64].flatMap((x) => [rect('sw-lit', x, -22, 12, 11, 1), line('sw-l-snow', `M${x} -22h12v11h-12ZM${x + 6} -22v11M${x} -16.500h12`, 1.300)]), line('sw-l-snow', 'M14 -2V-13C14 -18 20 -18 20 -13M86 -2V-13C86 -18 80 -18 80 -13', 2.800), line('sw-l-red', 'M12.700 -5L15.300 -7M12.700 -10L15.300 -12M84.700 -7L87.300 -5M84.700 -12L87.300 -10', 1.400), part('sw-snow', 'M8 0C10 -5 20 -4 26 -2.500S40 -1 43 0ZM57 0C62 -4 72 -3 78 -4S90 -4 92 0Z')],
  },
  { // a sleigh, loaded
    plan: 'M4 -4H20L24 -13C14 -20 16 -33 10 -38C4 -42 8 -52 16 -49C22 -47 25 -42 26 -36L33 -37C35 -46 39 -52 44 -55L42 -61H57L54 -55C60 -53 64 -48 66 -43H82V-31C88 -32 91 -35 93 -37C97 -28 92 -16 82 -13L84 -4C90 -5 92 -9 91 -14L95 -15C98 -6 92 0 84 0H4Z',
    draw: () => [...gift(62, -26, 20, 18, 'sw-green'), ...gift(24, -26, 15, 13, 'sw-sky', 'sw-snow'), part('sw-fur-deep', 'M33 -24C30 -40 36 -50 45 -54L42 -61H57L54 -54C64 -50 69 -38 66 -24Z'), line('sw-l-gold', 'M44 -54.500H55', 2.600), line('sw-l-dim', 'M41 -46C38 -40 38 -34 39 -30M58 -47C61 -41 61 -36 60 -31', 1.100), line('sw-l-gold', 'M28 -13L25 -3M50 -12V-3M74 -13L77 -3', 2), line('sw-l-gold', 'M5 -2H83C92 -2 95 -8 92.500 -14', 3.200),
      part('sw-red', 'M9 -39C5 -44 9 -51 16 -49C24 -46 23 -33 30 -29C40 -26 68 -26 78 -29C86 -31 90 -34 93 -38C97 -27 92 -13 78 -11H32C16 -13 18 -32 9 -39Z'), part('sw-shade', 'M20 -21C40 -15 74 -16 94 -26C92 -17 88 -12 78 -11H32C25 -12 22 -16 20 -21Z'), line('sw-l-gold', 'M12 -46C20 -43 20 -30 29 -26C42 -23 68 -23 79 -26C86 -28 89 -30 92 -34M34 -18C38 -21 42 -15 46 -18S54 -15 58 -18S66 -15 70 -18', 1.500)],
  },
  { // a pile of presents
    plan: 'M6 0V-26H16V-45H25C21 -51 27 -52 29 -47C31 -52 37 -51 33 -45H42V-26H46V-38H50V-51H58C54 -57 60 -58 62 -53C64 -58 70 -57 66 -51H74V-45H85V-38H88V-21H94V0Z',
    draw: () => [...gift(6, 0, 38, 26, 'sw-red'), ...gift(48, 0, 46, 21, 'sw-green', 'sw-snow'), ...gift(16, -26, 26, 19, 'sw-sky', 'sw-snow'), ...gift(46, -21, 42, 17, 'sw-plum'), ...gift(50, -38, 24, 13, 'sw-red', 'sw-gold'), ...[[12, -6], [18, -20], [37, -8], [12, -13], [38, -21]].map(([x, y]) => circle('sw-snow', x, y, 1.300)), rect('sw-snow', 76, -45, 9, 7, 1), circle('sw-red', 80.500, -41.500, 1.800)],
  },
  { // a Christmas tree
    plan: 'M10 0V-13H28L18 -17L34 -30H28L42 -43H37L48 -55V-62H52V-55L63 -43H58L72 -30H66L82 -17L74 -14H91V0Z',
    draw: () => [rect('sw-wood', 46, -14, 8, 9), part('sw-green-deep', 'M50 -34L82 -15C70 -11 30 -11 18 -15Z'), part('sw-green', 'M50 -46L72 -28C62 -24 38 -24 28 -28Z'), part('sw-green-light', 'M50 -58L63 -42C56 -39 44 -39 37 -42Z'), part('sw-shade', 'M50 -58L63 -42L58 -41L72 -28L64 -26L82 -15L62 -12.500C60 -28 57 -44 50 -58Z'), line('sw-l-gold', 'M43 -48C50 -45 55 -46 58 -48M35 -33C46 -29 60 -31 67 -33M27 -20C42 -15 64 -17 76 -20', 1.300),
      ...[[45, -44, 0], [56, -43, 1], [40, -29, 2], [51, -34, 0], [62, -28, 1], [30, -16, 1], [43, -20, 2], [55, -15, 0], [70, -17, 2]].map(([x, y, c]) => circle(['sw-red', 'sw-gold', 'sw-sky'][c], x, y, 2.400)), star('sw-gold', 50, -58, 4.800), part('sw-red', 'M38 -8H62L59 0H41Z'), rect('sw-gold', 37, -9, 26, 2.500, 1), ...gift(10, 0, 20, 12, 'sw-sky', 'sw-snow'), ...gift(71, 0, 20, 13, 'sw-red')],
  },
];
const at = (cx, w, y) => `translate(${(cx - w / 2).toFixed(1)} ${y}) scale(${(w / 100).toFixed(4)})`;
const toy = (cx, w, y, number) => group({ class: 'sw-toy', transform: at(cx, w, y) }, ...TOYS[turn(number, TOYS.length)].draw());
let clips = 0;
// Put together from the bottom up as far as its parts reach, over an outline of the whole.
function rising(cx, w, y, count, number, fresh) {
  const h = w * 0.62;
  const id = `made-${++clips}`;
  const level = el('rect', { x: cx - w / 2, y: y - (h * count) / UNIT, width: w, height: (h * count) / UNIT });
  if (fresh) { level.setAttribute('class', 'rise'); level.style.setProperty('--step', `${h / UNIT}px`); }
  return [group({ class: 'sw-toy', transform: at(cx, w, y) }, part('plan', TOYS[turn(number, TOYS.length)].plan)), el('clipPath', { id }, level), group({ 'clip-path': `url(#${id})` }, toy(cx, w, y, number))];
}
function mini(total) {
  const now = total % UNIT || (total ? UNIT : 0);
  return el('svg', { viewBox: '0 0 80 50', class: 'mini', 'aria-hidden': 'true' }, ...rising(40, 78, 49, now, Math.max(0, Math.ceil(total / UNIT) - 1)));
}

// ---------- the workshop, at night ----------
const COLOURS = ['red', 'gold', 'green', 'blue'];
const BULB = 'M-1.900 1.500C-4.800 5.500 -3 10.500 0 12.500C3 10.500 4.800 5.500 1.900 1.500Z';
const bulb = (colour) => [part('sw-socket', 'M-2 -1.500H2V2.500H-2Z'), part(`sw-bulb ${colour}`, BULB)];
const since = (ms, shift = 0) => `animation-delay: -${Math.round((Date.now() + shift) % ms)}ms`; // where an animation is by now, as the banner is drawn again and again
const FLAKES = Array.from({ length: 26 }, (_, i) => [(i * 37 + (i % 5) * 11) % 100 - 50, (i * 53) % 90]);
const pane = (x, i) => group({ class: `sw-pane-${i}`, transform: `translate(${x} 96)` },
  part('sw-night', 'M-50 0H50V78H-50Z', { fill: 'url(#sw-sky-outside)' }), group({ 'clip-path': 'url(#sw-pane)' },
    ...(i === 1 ? [circle('sw-moon', 24, 20, 9)] : []), part('sw-hill', `M-50 ${62 - i * 3}C-20 ${46 + i * 4} 10 ${70 - i * 5} 50 ${54 + i * 2}V80H-50Z`), part('sw-firs', [-38, -26, 14, 30, 40].map((t, k) => `M${t} 74l${5 + (k % 2) * 2} -${20 + ((k + i) % 3) * 5}l${5 + (k % 2) * 2} ${20 + ((k + i) % 3) * 5}Z`).join('')),
    ...[0, 1].map((k) => part(`sw-flakes ${k ? 'near' : ''}`, FLAKES.filter((_, n) => n % 2 === k).flatMap(([fx, fy]) => [`M${fx} ${fy}h.1`, `M${fx} ${fy - 90}h.1`]).join(''), { style: since(k ? 9000 : 15000, i * 2300) }))),
  part('sw-frame', 'M-50 0H50V78H-50ZM0 0V78M-50 39H50'), part('sw-sill', 'M-57 76H57V82H-57Z'), part('sw-drift', 'M-50 76C-46 69 -34 69 -28 73S-8 71 0 76ZM0 76C6 71 14 74 24 72S44 68 50 76Z'));
const wreath = (x, i) => group({ class: `sw-wreath-${i}`, transform: `translate(${x} 126)` }, line('sw-l-red', 'M0 -40V-19', 3), circle('sw-ring', 0, 0, 16), line('sw-l-pine', Array.from({ length: 18 }, (_, i) => { const q = (i / 18) * Math.PI * 2; return `M${f1(12 * Math.cos(q))} ${f1(12 * Math.sin(q))}L${f1(22 * Math.cos(q + 0.3))} ${f1(22 * Math.sin(q + 0.3))}`; }).join(''), 2), ...[0.4, 1.9, 3.1, 4.4, 5.5].map((q) => circle('sw-red', f1(16 * Math.cos(q)), f1(16 * Math.sin(q)), 2.400)), bow(0, 18, 1.200, 'sw-red'));
const HOOKS = [420, 560, 700, 840, 980, 1120, 1260, 1400, 1540, 1680];
const sagging = (t) => 4 * t * (1 - t);
function garland() {
  const wire = HOOKS.slice(1).map((x, i) => `M${HOOKS[i]} 76Q${(HOOKS[i] + x) / 2} 104 ${x} 76`).join('');
  const lamps = HOOKS.slice(0, -1).flatMap((x, i) => [0.1, 0.3, 0.5, 0.7, 0.9].map((t, k) => { const n = i * 5 + k; return group({ transform: `translate(${x + 140 * t} ${f1(76 + 14 * sagging(t))}) scale(.95)`, class: 'sw-lamp', style: since(3200, 3200 - (n % 4) * 800) }, ...bulb(COLOURS[n % 4])); }));
  return [part('sw-cable', wire), ...lamps];
}
const stocking = (x, cls) => group({ transform: `translate(${x} 166)` }, part(cls, 'M-5 0H5V14C8 17 13 17 13 21C13 25 4 25 -2 22C-6 20 -5 14 -5 10Z'), rect('sw-snow', -6, -2, 12, 5, 2));
const fireplace = () => group({ transform: 'translate(1540 0)' }, part('sw-brick', 'M-44 62H60V206H-44Z'), line('sw-l-mortar', Array.from({ length: 12 }, (_, r) => `M-44 ${74 + r * 11}H60${[0, 1, 2, 3, 4].map((i) => `M${-36 + i * 24 + (r % 2) * 12} ${74 + r * 11}v-11`).join('')}`).join(''), 1),
  part('sw-hearth', 'M-8 206V186C-8 166 52 166 52 186V206Z'), group({ class: 'sw-fire', style: since(1300) }, part('sw-orange', 'M2 205C-6 196 4 190 6 178C14 184 13 190 18 191C22 184 20 178 26 170C36 180 44 192 36 205Z')), group({ class: 'sw-fire quick', style: since(900) }, part('sw-gold', 'M10 205C6 198 14 194 16 188C22 192 22 186 25 182C32 190 34 198 28 205Z')), line('sw-l-log', 'M-6 203L42 198M-4 197L44 204', 5), rect('sw-mantel', -52, 158, 120, 9, 2), stocking(-40, 'sw-red'), stocking(-21, 'sw-green'));
function scene(total, fresh) {
  const done = Math.floor(total / UNIT);
  const far = standing(done).map((number, i) => ({ number, i, w: widthOf(i) })).sort((a, b) => a.w - b.w).map(({ number, i, w }) => {
    const node = group({ class: 'far' }, toy(0, w, 0, number));
    LAYOUTS.forEach((l, k) => node.style.setProperty(`--x${k}`, `${placeOf(k, i).x}px`));
    node.style.setProperty('--y', `${(206 + w / 27).toFixed(1)}px`);
    return node;
  });
  const small = (...kids) => group({ transform: 'translate(330 57.7) scale(.74)' }, ...kids);
  return el('svg', { viewBox: '0 62 1600 198', class: 'scene sw-shop', preserveAspectRatio: 'xMaxYMax slice', 'aria-hidden': 'true' },
    el('defs', {}, gradient('sw-wall', {}, [0, 'sw-wall-a'], [1, 'sw-wall-b']), gradient('sw-side', { x2: 1, y2: 0 }, [0, 'sw-side-a'], [0.24, 'sw-side-a'], [0.5, 'sw-side-b']), gradient('sw-sky-outside', {}, [0, 'sw-out-a'], [1, 'sw-out-b']), gradient('sw-top', {}, [0, 'sw-top-a'], [1, 'sw-top-b']),
      el('clipPath', { id: 'sw-pane' }, el('rect', { x: -50, y: 0, width: 100, height: 78 }))),
    el('rect', { y: 62, width: 1600, height: 198, fill: 'url(#sw-wall)' }), part('sw-boards', Array.from({ length: 40 }, (_, i) => `M${i * 41} 62V204`).join('')),
    ...[630, 910, 1190, 1440].map(pane), ...[770, 1050, 1330].map(wreath),
    el('rect', { y: 62, width: 1600, height: 198, fill: 'url(#sw-side)' }), fireplace(), ...garland(),
    el('rect', { y: 203, width: 1600, height: 29, fill: 'url(#sw-top)' }), part('sw-edge', 'M0 204H1600'),
    small(...far, ...rising(960, 270, 222, total % UNIT, done, fresh)),
    part('sw-front', 'M0 231H1600V260H0Z'), part('sw-edge', 'M0 232H1600'));
}

// ---------- the rounds: Santa strolls from elf to elf and has a good laugh there, and the elves hop about ----------
const between = ([a, b]) => a + Math.random() * (b - a);
const ease = (t) => t * t * (3 - 2 * t);
const STROLL = [46, 66]; // px a second on average: he is in no hurry
const VISIT = [2200, 4200]; // ms he stays with an elf
const LAUGH = 1500; // ms, three times "ho"
const STEP = 300; // ms
// Now and then he throws a snowball before he moves on.
const THROWS = 0.4; // how many of his visits end with one
const ROLL = 700; // ms he rolls it
const FLY = 560; // ms it is in the air
const MELT = 2600; // ms what is left of it slides down
const rounds = new Map(); // session -> { at, from, to, start, end, rest, ball: when he throws, sid: the elf he visits }, so a redraw finds him where he was
function visit(santa, now, passed) {
  const { sid, node, elves, low, high } = santa;
  if (still() || !santa.row) { rounds.delete(sid); return [0, 0]; }
  let r = rounds.get(sid);
  if (!r) rounds.set(sid, r = { at: [0, 0], from: [0, 0], to: [0, 0], start: 0, end: 0, rest: now + 900, ball: Infinity, sid: null, shown: [0, 0] });
  if (node.matches(':hover, :has(:focus-visible)')) { // waits, so that he can be clicked, and carries on from the same spot
    r.start += passed; r.end += passed; r.rest += passed; r.ball += passed;
    return r.shown;
  }
  const go = (x, y, who) => {
    const to = [x, Math.min(high, Math.max(low, y))];
    const far = Math.hypot(to[0] - r.at[0], to[1] - r.at[1]);
    Object.assign(r, { from: r.at, to, sid: who, start: now, end: now + Math.max(700, (far / between(STROLL)) * 1000) });
    r.ball = who && Math.random() < THROWS ? r.end + LAUGH + ROLL + 200 : Infinity;
    r.rest = r.ball < Infinity ? r.ball + FLY + MELT : r.end + between(VISIT);
  };
  if (!elves.length) { if (r.to[0] || r.to[1]) go(0, 0, null); } // back to his chair
  else if (now >= r.rest || (r.sid && !elves.some((e) => e.sid === r.sid))) { // time for the next one, or this one has finished
    const others = elves.filter((e) => e.sid !== r.sid);
    const next = others[Math.floor(Math.random() * others.length)] ?? elves[0];
    go(between([3, 14]), next.y + between([-7, 7]), next.sid);
  }
  const t = Math.min(1, Math.max(0, (now - r.start) / (r.end - r.start || 1)));
  r.at = [0, 1].map((i) => r.from[i] + (r.to[i] - r.from[i]) * ease(t));
  let [dx, dy] = [0, 0];
  if (t < 1) { // a waddle, from one boot to the other
    const calm = Math.min(1, (now - r.start) / 300, (r.end - now) / 300);
    dx = 2.2 * calm * Math.sin(((now - r.start) / STEP) * Math.PI);
    dy = -1.8 * calm * Math.abs(Math.sin(((now - r.start) / STEP) * Math.PI));
  } else if (r.sid && now - r.end < LAUGH) { // ho, ho, ho
    const into = (now - r.end) / LAUGH;
    dy = -5 * (1 - into * 0.6) * Math.abs(Math.sin(into * 3 * Math.PI));
  }
  const thrown = now - r.ball;
  if (thrown > -350 && thrown < 0) dx -= 5 * Math.sin(((thrown + 350) / 350) * Math.PI / 2); // leans back
  else if (thrown >= 0) dx += (thrown < 120 ? -5 + (thrown / 120) * 13 : 8 * Math.exp(-(thrown - 120) / 200)); // and lets go
  r.shown = [r.at[0] + dx, r.at[1] + dy];
  return r.shown;
}
/** ms since Santa threw his snowball: below 0 while he rolls it. Null when there is none. */
function thrownAt(sid, now) {
  const r = rounds.get(sid);
  const ms = r?.sid ? now - r.ball : -Infinity;
  return ms > -ROLL && ms < FLY + MELT ? ms : null;
}
// An elf hops to another spot, works there for a moment, and hops on. Follows from the clock.
const chance = (seed, k) => { const x = Math.sin((seed + 1) * 12.9898 + (k % 9973) * 78.233) * 43758.5453; return x - Math.floor(x); };
function hop(now, sid) {
  const seed = pick(sid, 1000, 11);
  const beat = now / (1150 + seed * 0.5) + seed / 1000;
  const k = Math.floor(beat);
  const t = Math.min(1, (beat - k) / 0.4);
  const spot = (i) => [(chance(seed, i) - 0.5) * 12, (chance(seed + 0.37, i) - 0.5) * 5];
  const [a, b] = [spot(k - 1), spot(k)];
  const twice = chance(seed + 0.71, k) > 0.5; // one big hop, or two small ones
  const up = twice ? 3.6 * Math.abs(Math.sin(t * 2 * Math.PI)) : 6.5 * Math.sin(t * Math.PI);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - up];
}
const glee = new Map(); // elf -> how much of its movement it makes: none, most, or all of it while Santa is there
function move(now, passed) {
  for (const s of stage) {
    if (s.boss) s.own = s.at = visit(s, now, passed);
    else {
      const goal = !s.moves || still() || s.node.querySelector(':scope > .box').matches(':hover, :focus-visible') ? 0 : rounds.get(s.lead.sid)?.sid === s.sid ? 1 : 0.7;
      const was = glee.get(s.sid) ?? goal;
      const share = was + Math.sign(goal - was) * Math.min(Math.abs(goal - was), passed / 500);
      glee.set(s.sid, share);
      s.own = share ? hop(now, s.sid).map((v) => v * share) : [0, 0];
      const hit = rounds.get(s.lead.sid)?.sid === s.sid ? (thrownAt(s.lead.sid, now) ?? -1) - FLY : -1;
      if (hit >= 0 && share) s.own = [s.own[0] + share * 9 * Math.exp(-hit / 160) * Math.cos(hit / 70), s.own[1] + share * 3 * Math.exp(-hit / 160) * Math.sin(hit / 40)];
      s.at = s.parent ? [s.own[0] + s.parent.at[0], s.own[1] + s.parent.at[1]] : s.own; // agents of an agent move along with it
    }
    const [x, y] = s.own;
    s.node.style.translate = x || y ? `${x.toFixed(2)}px ${y.toFixed(2)}px` : '';
  }
  carryBubbles(stage);
}

// ---------- the string of lights from Santa to each elf: light runs along it while the elf is at work ----------
const APART = 27; // px between bulbs
const CHASE = 190; // ms from one bulb to the next
let stage = []; // who moves: { node, sid, at: [x, y] }, parents first
let fans = []; // the strings from one box: { a, from, stacked, pin, runs: [{ b, to, wires, hook, working, seed, bulbs: [{ node, glow, t }] }] }
let running = false;
let before = 0;
/** Draws the lights of every session on the board. Needs the board to be on the page, as it measures the boxes. */
export function drawLights(live) {
  live.querySelectorAll('.sw-lights').forEach((s) => s.remove());
  stage = [];
  fans = [];
  if (!live.isConnected || document.documentElement.dataset.theme !== 'santa') return;
  for (const n of live.querySelectorAll('.box, .branch, .branch li')) { n.style.translate = ''; n.style.rotate = ''; } // measured at rest
  for (const tree of live.querySelectorAll('.tree')) {
    const session = tree.querySelector(':scope > .box.session');
    const o = tree.getBoundingClientRect();
    const r = session.getBoundingClientRect();
    const link = parseFloat(getComputedStyle(tree).getPropertyValue('--link-y')) || 34;
    const row = getComputedStyle(tree).flexDirection === 'row'; // where boxes are stacked (phones) nobody has room to move
    // He stays beside his elves, give or take a few px.
    const santa = { node: session, sid: session.dataset.sid, boss: true, row, elves: [], low: Math.min(0, o.top - r.top) - 4, high: Math.max(0, o.bottom - r.bottom) + 4, at: [0, 0] };
    stage.push(santa);
    const known = new Map([[session, santa]]);
    const svg = el('svg', { class: 'sw-lights', width: Math.ceil(o.width), height: Math.ceil(o.height), 'aria-hidden': 'true' });
    for (const list of tree.querySelectorAll('.branch')) { // every box that has agents of its own, parents first
      const owner = list.parentElement.querySelector(':scope > .box');
      const boxes = [...list.querySelectorAll(':scope > li > .box.agent')];
      if (!owner || !boxes.length) continue;
      for (const box of boxes) {
        const working = box.classList.contains('working');
        const one = { node: box.parentElement, sid: box.dataset.sid, lead: santa, moves: row && working, parent: owner === session ? null : known.get(owner), at: [0, 0] };
        known.set(box, one);
        stage.push(one);
        if (owner === session && working) santa.elves.push({ sid: one.sid, y: box.getBoundingClientRect().top - r.top });
      }
      svg.append(...lights(o, owner, boxes, link, known));
    }
    if (svg.childElementCount) tree.append(svg);
  }
  before = Date.now();
  glow(before, 0);
  if (stage.length && !running && !still()) { running = true; requestAnimationFrame(frame); }
}
/** The course of every string of a fan, with its ends where the boxes are now. */
function courses({ a, from, stacked, runs }) {
  const start = { x: a.x + from.at[0], y: a.y + from.at[1] };
  const ends = runs.map(({ b, to }) => ({ x: b.x + to.at[0], y: b.y + to.at[1] }));
  const reach = Math.max(1, ...ends.map((b) => Math.abs(b.y - start.y)));
  return { start, ends, rows: ends.map((b) => course(start, b, 0.6 - 0.32 * (Math.abs(b.y - start.y) / reach), stacked)) };
}
function lights(o, owner, boxes, link, known) {
  const from = owner.getBoundingClientRect();
  const rects = boxes.map((b) => b.getBoundingClientRect());
  const stacked = rects[0].left < from.right;
  const lead = owner.classList.contains('session');
  const a = stacked ? { x: Math.max(from.left - o.left + 8, rects[0].left - o.left - 20), y: from.bottom - o.top + 4 }
    : { x: from.right - o.left + 5, y: from.top - o.top + (lead ? from.height / 2 : link) };
  const snow = lead && !stacked && boxes.some((b) => b.classList.contains('working')) ? snowball() : null;
  const fan = { a, from: known.get(owner), stacked, snow, pin: circle('sw-hook', a.x, a.y, 4.500),
    runs: boxes.map((box, i) => ({ b: { x: rects[i].left - o.left - 5, y: rects[i].top - o.top + link }, to: known.get(box), working: box.classList.contains('working'), seed: pick(box.dataset.sid, 1000, 11) })) };
  fan.runs.forEach((run, i) => {
    // Enough for the longest way there is. Those that do not fit at the moment are out of sight, see glow().
    const count = Math.ceil((Math.hypot(run.b.x - a.x, o.height) * 1.1) / APART);
    run.bulbs = Array.from({ length: count }, (_, k) => {
      const colour = COLOURS[(stacked ? k : k + i) % 4];
      const halo = circle(`sw-halo ${colour}`, 0, 6.500, 9);
      return { halo, node: group({ class: 'sw-light' }, halo, ...bulb(colour)) };
    });
    run.wires = [part('sw-wire', 'M0 0'), part('sw-wire second', 'M0 0')];
    run.hook = circle('sw-hook', 0, 0, 3.500);
  });
  fans.push(fan);
  return [...fan.runs.toSorted((p, q) => p.working - q.working).map((run) => group({ class: `sw-run${run.working ? ' working' : ''}` }, ...run.wires, ...run.bulbs.map((x) => x.node), run.hook)), fan.pin, ...(snow ? [snow.splat, snow.crumbs, snow.ball] : [])]; // the lit ones in front
}
const snowball = () => ({
  ball: group({ class: 'sw-ball' }, circle('sw-packed', 0, 0, 8), part('sw-shaded', 'M5.500 -5.800A8 8 0 1 1 -7 4A9 9 0 0 0 5.500 -5.800Z')),
  splat: group({ class: 'sw-splat' }, part('sw-packed', 'M-3 -17C1 -22 5 -17 8 -14C13 -17 18 -12 15 -7C21 -5 22 2 16 4C19 10 13 15 8 12C7 19 -1 20 -3 14C-8 19 -15 15 -12 9C-19 9 -21 1 -15 -2C-20 -7 -15 -14 -9 -11C-10 -15 -6 -18 -3 -17Z'), part('sw-shaded', 'M15 -6C20 -4 21 2 15.5 4C18.5 10 12.5 14.5 8 11.5C6.5 18 -1 19.5 -3 14C1 14 4 12 5 8C9 9 12 6 11 2C14 1 15.5 -2 15 -6Z'), circle('sw-shaded', -7, -4, 2), circle('sw-shaded', -4, 5, 1.3)),
  crumbs: part('sw-packed', 'M0 0'),
});
/** Rolled at the edge of Santa's box, thrown in an arc at the elf's portrait, where it bursts, slides down and melts. */
function throwing({ ball, splat, crumbs }, sid, a, b, now) {
  const ms = b ? thrownAt(sid, now) : null;
  const show = (node, v) => { node.style.opacity = v.toFixed(2); };
  const hit = ms == null ? -1 : ms - FLY;
  show(ball, ms != null && hit < 0 ? 1 : 0);
  show(splat, hit >= 0 ? Math.min(1, (MELT - hit) / 900) : 0);
  show(crumbs, hit >= 0 ? Math.max(0, 1 - hit / 650) : 0);
  if (ms == null) return;
  const [x, y] = [b.x + 42, b.y]; // the portrait
  if (hit < 0) {
    const t = Math.max(0, ms / FLY);
    const size = ms < 0 ? 0.25 + 0.75 * (1 + ms / ROLL) : 1;
    ball.setAttribute('transform', `translate(${f1(a.x + (x - a.x) * t)} ${f1(a.y + (y - a.y) * t - 46 * sagging(t))}) rotate(${f1(ms / 1.6)}) scale(${size.toFixed(3)})`);
    return;
  }
  const slid = Math.max(0, hit - 500) / (MELT - 500);
  const pop = 0.8 * (hit < 160 ? 0.5 + 0.65 * (hit / 160) : 1 + 0.15 * Math.exp(-(hit - 160) / 90));
  splat.setAttribute('transform', `translate(${f1(x)} ${f1(y + 34 * slid * slid)}) scale(${(pop * (1 - 0.25 * slid)).toFixed(3)} ${(pop * (1 + 0.3 * slid)).toFixed(3)})`);
  const s = Math.min(1, hit / 650);
  crumbs.setAttribute('d', Array.from({ length: 12 }, (_, i) => {
    const q = (i / 12) * 2 * Math.PI + 0.4;
    const far = 12 + (26 + 8 * (i % 3)) * (1 - (1 - s) ** 2);
    const r = 2.6 - 0.6 * (i % 3);
    return `M${f1(x + far * Math.cos(q) - r)} ${f1(y + far * Math.sin(q) + 26 * s * s)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  }).join(''));
}
/** Two strands twisted around each other. */
function strand(pts, side) {
  let gone = 0;
  return `M${pts.map(([x, y], i) => {
    const [p, q] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]];
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    if (i) gone += Math.hypot(x - p[0], y - p[1]);
    const off = side * 1.7 * Math.sin(gone / 4.2);
    return `${f1(x - ((q[1] - p[1]) / d) * off)} ${f1(y + ((q[0] - p[0]) / d) * off)}`;
  }).join('L')}`;
}
/** The same course in steps short enough to twist, swinging a little. */
function hanging(row, now, seed, stacked, working) {
  const n = Math.max(8, Math.min(140, Math.round(lengthOf(row) / 3.5)));
  const swing = still() || stacked || !working ? 0 : 2.6 * Math.sin(now / 640 + seed);
  let [k, gone] = [1, 0];
  const total = lengthOf(row);
  const pts = [];
  for (let i = 0; i <= n; i++) { // one walk along the course, as pointAt() would start over for every point
    const goal = (total * i) / n;
    let d = Math.hypot(row[k][0] - row[k - 1][0], row[k][1] - row[k - 1][1]);
    while (k < row.length - 1 && gone + d < goal) { gone += d; k++; d = Math.hypot(row[k][0] - row[k - 1][0], row[k][1] - row[k - 1][1]); }
    const q = d ? Math.min(1, (goal - gone) / d) : 0;
    const bend = Math.sin((i / n) * Math.PI);
    pts.push([row[k - 1][0] + (row[k][0] - row[k - 1][0]) * q, row[k - 1][1] + (row[k][1] - row[k - 1][1]) * q + (stacked ? 0 : bend * (5 + swing))]);
  }
  return pts;
}
/** Puts everybody and the lights where they belong at this moment. */
function glow(now, passed) {
  move(now, passed);
  const put = (dot, { x, y }) => { dot.setAttribute('cx', f1(x)); dot.setAttribute('cy', f1(y)); };
  for (const fan of fans) {
    const { start, ends, rows } = courses(fan);
    put(fan.pin, start);
    if (fan.snow) throwing(fan.snow, fan.from.sid, start, ends[fan.runs.findIndex((run) => run.to.sid === rounds.get(fan.from.sid)?.sid)], now);
    fan.runs.forEach((run, i) => {
      const pts = hanging(rows[i], now, run.seed, fan.stacked, run.working);
      run.wires.forEach((w, k) => w.setAttribute('d', strand(pts, k ? -1 : 1)));
      put(run.hook, ends[i]);
      // Bulbs keep their distance from the elf, and Santa takes in the wire when he comes closer. Strings that share a course
      // (stacked boxes) are measured from its start, so that their bulbs hang in the same places.
      const length = lengthOf(pts);
      run.bulbs.forEach(({ node, halo }, k) => {
        const gone = (k + 0.7) * APART;
        const room = Math.min(1, Math.max(0, (length - gone - 8) / 10));
        node.style.opacity = room.toFixed(2);
        if (!room) return;
        const [x, y] = pointAt(pts, (fan.stacked ? gone : length - gone) / length);
        const lean = still() || !run.working ? 0 : 9 * Math.sin(now / 520 + run.seed + k * 0.8);
        node.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${lean.toFixed(1)})`);
        if (!run.working) return;
        // Every fifth bulb is at its brightest, and the brightness runs on towards the elf.
        const wave = still() ? 0.6 : Math.max(0, Math.cos((now / CHASE + (fan.stacked ? -k : k)) * ((2 * Math.PI) / 5))) ** 1.5;
        node.lastChild.style.fillOpacity = (0.45 + 0.55 * wave).toFixed(2);
        halo.style.opacity = (0.08 + 0.42 * wave).toFixed(2);
      });
    });
  }
}
function frame() {
  if (!stage.length || !stage[0].node.isConnected || document.documentElement.dataset.theme !== 'santa' || still()) { running = false; return; }
  const now = Date.now();
  glow(now, Math.min(1000, now - before));
  before = now;
  requestAnimationFrame(frame);
}

export const santa = {
  figure, mark, ornament, mini, scene, unit: UNIT, label: 'Toys', counting: 'Lighting the workshop',
  count: (n) => `${n.toLocaleString('en')} ${n === 1 ? 'part' : 'parts'} fitted`, finished: (n) => `${n} ${n === 1 ? 'toy' : 'toys'} ready for the sleigh`,
  rule: `One part for every 50k tokens, ${UNIT} parts for a toy.`,
};
