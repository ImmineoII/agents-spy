// Artwork for the Bus Prime Noctis look: the last bus of the night. The session is the bus with
// Sasha at the wheel, its agents are small elf girls on a night out, and the tokens a project uses are kilometres to the next stop.
// New class names start with bp-, as all stylesheets are loaded.
import { LAYOUTS, el, gradient, placeOf, standing, turn, widthOf } from '/egypt.js';
import { HEAD, carryBubbles, course, f1, group, lengthOf, part, pick, pointAt, still } from '/orchestra.js';

const UNIT = 42; // kilometres to one stop
const circle = (cls, cx, cy, r) => el('circle', { class: cls, cx, cy, r });
const oval = (cls, cx, cy, rx, ry, turned = 0) => el('ellipse', { class: cls, cx, cy, rx, ry, ...(turned && { transform: `rotate(${turned} ${cx} ${cy})` }) });
const rect = (cls, x, y, width, height, rx = 0) => el('rect', { class: cls, x, y, width, height, rx });
const line = (cls, d, width) => part(`bp-line ${cls}`, d, { 'stroke-width': width });
const star = (cls, x, y, r) => part(cls, `M${Array.from({ length: 10 }, (_, i) => { const q = -Math.PI / 2 + (i * Math.PI) / 5; const d = i % 2 ? r * 0.48 : r; return `${f1(x + d * Math.cos(q))} ${f1(y + d * Math.sin(q))}`; }).join('L')}Z`);
const moon = (cls, x, y, s) => part(cls, 'M3 -7A7.500 7.500 0 1 0 6.500 4.500A6.500 6.500 0 0 1 3 -7Z', { transform: `translate(${x} ${y}) scale(${s})` });
const wheel = (x, y, r) => [circle('bp-tyre', x, y, r), circle('bp-chrome', x, y, r * 0.55), circle('bp-tyre', x, y, r * 0.2)];

// ---------- Sasha, in profile: broad shoulders, short curls, a beard of half a length and black sunglasses ----------
const CURLS = [[12.300, 15.500, 2.700], [11.800, 11.300, 3.200], [13.800, 7.300, 3.400], [17.500, 4.600, 3.500], [21.800, 3.900, 3.400], [25.700, 5.500, 3.100], [27.800, 8.600, 2.400], [17, 9.500, 4.500], [22, 8.300, 3.800], [15, 14, 2.800]];
const sasha = (jacket, more = []) => [
  part(jacket, 'M-7 42C-6 34.500 2 30.500 12 28.500H26C34 30 41 34 42 42Z'), part('bp-skin', 'M11 20H26V32H11Z'), part('bp-skin', HEAD), circle('bp-skin', 15.800, 18.300, 2.300),
  part('bp-beard', 'M12.700 17.500L17.300 18.500C17.800 21.300 20.500 22.600 24 22.200C26.500 20.600 29.300 20.700 31.200 21.600C32.800 24.500 32.600 29.500 30.200 33C28 36.800 22.500 37.500 18 35C13.300 32 11.300 24.500 12.700 17.500Z'),
  line('bp-l-curl', 'M16.500 25C16 28 17.500 31 19.500 33M21 28C21 31 22.500 33.500 24.500 34.500M27.500 29.500C27.500 31.500 27 33 26 34', 0.9), part('bp-smile', 'M25 25.200C27 26.400 29.300 26.300 31 25.200C30.300 27.700 26.500 28.200 25 25.200Z'),
  ...CURLS.map((c) => circle('bp-hair', ...c)), line('bp-l-curl', 'M13 9.500C14 7 17 7.500 16.500 9.800M18.500 6C20 4 22.800 5 22 7.300M24 8C25.500 6.300 27.500 7.300 26.800 9M12.500 13.800C13.500 12 15.800 12.800 15.300 14.500', 0.9),
  line('bp-l-shades', 'M24 15.300L15 14.800', 1.700), part('bp-shades', 'M21.800 13.500L31 13.700C31.600 17.800 29.600 20 26.600 19.800C23.500 19.600 21.900 17.300 21.800 13.500Z'), line('bp-l-glint', 'M24 15.300L26.300 17.800M26.800 15.300L27.800 16.400', 1), ...more,
];
const driver = (x, y, s, jacket, more) => group({ transform: `translate(${x} ${y}) scale(${s})` }, ...sasha(jacket, more));
const arm = (x, y, sleeve) => [line(sleeve, `M${x} ${y}H${x + 7}`, 6.500), line('bp-l-skin', `M${x + 8} ${y}H${x + 16}`, 5), circle('bp-skin', x + 17.500, y, 2.900)]; // out of the window, as it should be

// Bus Prime from the front, with Sasha behind the windscreen. All around x = 0.
const SHADES = 'M-6.700 -3.200H6.700L6.200 -.300C5.500 2.200 1.500 2.200 .900 -1H-.900C-1.500 2.200 -5.500 2.200 -6.200 -.300Z';
const sashaAhead = (x, y, s) => group({ transform: `translate(${x} ${y}) scale(${s})` },
  part('bp-leather', 'M-17 22C-16 12 -10 9 0 9S16 12 17 22Z'), circle('bp-skin', -7.400, 0.500, 1.800), circle('bp-skin', 7.400, 0.500, 1.800), oval('bp-skin', 0, 0, 7.300, 8.500),
  part('bp-beard', 'M-7.500 0C-6.500 3 -4.500 3.700 -2.700 2.900C-1 2.200 1 2.200 2.700 2.900C4.500 3.700 6.500 3 7.500 0C8.800 7.500 6.200 15 0 16C-6.200 15 -8.800 7.500 -7.500 0Z'), part('bp-smile', 'M-3 5.500C-1 6.400 1 6.400 3 5.500C2.300 8.400 -2.300 8.400 -3 5.500Z'), oval('bp-nose', 0, 1.300, 1.500, 1.100),
  ...[[-7, -3, 2.500], [-6.200, -6.500, 2.900], [-2.900, -8.800, 3.100], [1.300, -9.300, 3.100], [5.200, -7.500, 2.900], [7, -3.700, 2.500], [0, -6.500, 3]].map((c) => circle('bp-hair', ...c)), line('bp-l-curl', 'M-4.500 -8.500C-3.500 -10.500 -1 -9.800 -1.700 -7.700M2 -9.500C3.800 -10.500 5.300 -8.500 3.900 -7.200', 0.9),
  part('bp-shades', SHADES), line('bp-l-glint', 'M-5 -1.900L-3.500 0M2.300 -1.900L3.800 0', 0.9));
const front = () => [
  part('bp-red', 'M-19 0C-19 -4 -17 -6 -13.500 -6H13.500C17 -6 19 -4 19 0L17.500 26H-17.500Z'), rect('bp-night-deep', -9, -5, 18, 3.600, 1), line('bp-l-yellow', 'M-6.500 -3.200H6.500', 1.300), rect('bp-cabin', -15, 0, 30, 17, 2.500), sashaAhead(0, 8.300, 0.780),
  part('bp-red', 'M-18.200 15.500H18.200L17.500 26H-17.500Z'), line('bp-l-chrome', 'M-18 15.500H18', 1.500), rect('bp-chrome', -8, 18, 16, 6, 1.500), line('bp-l-dark', 'M-4.500 18.800V23.200M-1.500 18.800V23.200M1.500 18.800V23.200M4.500 18.800V23.200', 1), circle('bp-lamp', -12.800, 20.800, 2.900), circle('bp-lamp', 12.800, 20.800, 2.900)];

// Three buses and a camper van, all driven by Sasha.
const BUSES = [
  () => [ // Bus Prime Noctis: midnight blue and red, with chrome pipes and a moon on its side
    line('bp-l-chrome', 'M-1 4V-11M4 4V-10', 2.400), part('bp-night', 'M-4 -2C-4 -5 -2 -7 1 -7H39C45 -7 47 -3 48 4L51 22V35H-4Z'), part('bp-cabin', 'M7 -3H38.500C42 -3 42.700 0 43.500 5L46.300 22H7Z'), rect('bp-cabin', -1, -3, 5, 25, 1), oval('bp-seat', 12, 15, 4, 11),
    driver(12, -4.500, 0.740, 'bp-leather'), part('bp-red', 'M-4 22H51V29H-4Z'), line('bp-l-chrome', 'M-4 22H51', 1.400), ...arm(12, 21, 'bp-l-leather'), moon('bp-yellow', 1, 26, 0.450), star('bp-yellow', 40, 25.700, 2.300),
    circle('bp-lamp', 48, 27, 2.700), rect('bp-chrome', 44, 32.500, 9, 3.500, 1.500), ...wheel(9, 35, 5.800), ...wheel(37, 35, 5.800)],
  () => [ // the double decker: elves in pyjamas look out upstairs
    part('bp-red', 'M-3 -8C-3 -11 -1 -12 1 -12H43C47 -12 48 -10 48 -7L49 35H-3Z'), ...[1, 15, 29].map((x) => rect('bp-cabin', x, -8.500, x === 29 ? 15 : 12, 9.500, 1.500)),
    ...[[7, 'bp-ginger'], [21, 'bp-dark'], [36, 'bp-blond']].flatMap(([x, hair]) => [part('bp-skin', `M${x - 3} -3L${x - 7} -6L${x - 3} -.500ZM${x + 3} -3L${x + 7} -6L${x + 3} -.500Z`), circle('bp-skin', x, -2, 3.500), part(hair, `M${x - 3.700} -2.500A3.700 3.700 0 0 1 ${x + 3.700} -2.500C${x + 1} -4.300 ${x - 1} -4.300 ${x - 3.700} -2.500Z`)]),
    rect('bp-cream', -3, 1.300, 52, 2.400), part('bp-cabin', 'M6 6H42.500C44 6 44.500 7 44.700 9L45.500 24H6Z'), driver(13, 4.300, 0.640, 'bp-denim'), rect('bp-red', -3, 24, 52, 11), line('bp-l-cream', 'M-3 30H49', 1.400), ...arm(13, 23, 'bp-l-denim'),
    circle('bp-lamp', 46, 28, 2.500), ...wheel(8, 35, 5.500), ...wheel(37, 35, 5.500)],
  () => [ // the old school bus: a snub nose, a stop sign that folds out, and a shirt from a warm island
    part('bp-yellow', 'M-4 -3C-4 -6 -2 -8 1 -8H31C35 -8 36.500 -6 37 -2L39 13L48 15.500C51 16.500 52 19 52 22V35H-4Z'), part('bp-cabin', 'M6 -4H30.500C33 -4 33.500 -3 34 0L36.500 21H6Z'), rect('bp-cabin', -1, -4, 4.500, 25, 1),
    driver(5, -5, 0.740, 'bp-island', [circle('bp-yellow', 5, 37, 2.200), circle('bp-pink', 33, 36, 2.200), line('bp-l-dark', 'M15.800 18V8', 1.500), line('bp-l-dark', 'M16 20C18 24 21 25.500 24 25.500', 1.100), circle('bp-dark', 24.500, 25.500, 1.300)]),
    rect('bp-yellow', -4, 21, 43, 14), line('bp-l-dark', 'M-4 25.500H38M-4 29.500H38', 1.200), line('bp-l-dark', 'M44 20V30M47 20V30', 1.300), ...arm(5, 21, 'bp-l-island'), circle('bp-lamp', 50, 24.500, 2.600),
    part('bp-stop', 'M-1.500 7.500L1.500 4.500H5.500L8.500 7.500V11.500L5.500 14.500H1.500L-1.500 11.500Z'), line('bp-l-cream', 'M1 9.500H6', 1.500), rect('bp-dark', 43, 32.500, 11, 3.200, 1.500), ...wheel(8, 35, 5.800), ...wheel(41, 35, 5.800)],
  () => [ // the camper van for the holidays: mint and cream, a surfboard on the roof, curtains and a daisy
    line('bp-l-chrome', 'M8 -6V-11M33 -6V-11', 1.600), oval('bp-yellow', 20, -12.500, 25, 2.700), line('bp-l-red', 'M-2 -12.500H42', 1),
    part('bp-cream', 'M-4 23V0C-4 -5 -1 -7.500 4 -7.500H36C41.500 -7.500 43.500 -5 45 0L51 23Z'), rect('bp-cabin', -0.500, -3.500, 10.500, 14, 2.500), part('bp-pink', 'M-.500 -1C-.500 -2.500 .500 -3.500 2 -3.500H4C4 2 2.500 6 -.500 8ZM10 -1C10 -2.500 9 -3.500 7.500 -3.500H5.500C5.500 2 7 6 10 8Z'),
    part('bp-cabin', 'M14 -1C14 -2.500 15 -3.500 16.500 -3.500H36C39 -3.500 40 -2 41 1L46.500 22H14Z'), driver(14, -4.500, 0.740, 'bp-w-blue'),
    part('bp-mint', 'M-4 21H50.500C52 24 52.500 28 52 35H-4Z'), line('bp-l-white', 'M-4 21H50.500', 1.500), ...arm(14, 20.500, 'bp-l-blue'), ...[0, 72, 144, 216, 288].map((q) => oval('bp-white', 3, 24.900, 1.300, 2.100)).map((petal, i) => { petal.setAttribute('transform', `rotate(${i * 72} 3 27.500)`); return petal; }), circle('bp-yellow', 3, 27.500, 1.400),
    circle('bp-chrome', 47.500, 26.500, 3.700), circle('bp-lamp', 47.500, 26.500, 2.700), rect('bp-chrome', 43, 32.500, 11, 3.200, 1.500), ...wheel(9, 35, 5.600), ...wheel(37, 35, 5.600)],
];

// ---------- the elf children: round heads, pointed ears, and all girls, each with a hat and a treasure from home ----------
const FRINGE = 'M9.300 18.500C8 9 13.500 5.300 21 5.300S34 9 32.700 18.500C31 13.500 28 11.800 24 11.500C19 11 13 12.500 9.300 18.500Z';
const KIDS = [
  { skin: 'bp-tone-0', hair: 'bp-ginger', wear: 'mustard', // pigtails with blue ribbons, and a windmill of paper
    back: () => [oval('bp-ginger', 5.500, 24, 3.600, 6.500, 15), oval('bp-ginger', 36.500, 24, 3.600, 6.500, -15)], front: () => [part('bp-ginger', FRINGE)], hat: () => [part('bp-blue', 'M9 17L4 14V21ZM33 17L38 14V21Z'), circle('bp-blue', 9, 17.500, 1.700), circle('bp-blue', 33, 17.500, 1.700)],
    tool: () => [line('bp-l-wood', 'M2 38L-1 18', 1.700), group({ class: 'bp-spin' }, ...[0, 90, 180, 270].map((q, i) => part(['bp-red', 'bp-yellow'][i % 2], 'M-1 17C-1 12 3 9 6.500 9.500C6.500 13 4 16.500 -1 17Z', { transform: `rotate(${q} -1 17)` }))), circle('bp-white', -1, 17, 1.300)] },
  { skin: 'bp-tone-1', hair: 'bp-dark', wear: 'blue', // a red bobble hat, and a bus of her own
    back: () => [line('bp-l-dark', 'M9.500 21L6.500 34M32.500 21L35.500 34', 4.800), line('bp-l-yellow', 'M7.200 31.500H6.300M34.800 31.500H35.700', 5.200)],
    front: () => [part('bp-dark', 'M9.500 20V13H32.500V20L29.500 14.500H12.500Z')], hat: () => [part('bp-red', 'M8.800 13.500C9 5 14 1.500 21 1.500S33 5 33.200 13.500Z'), rect('bp-cream', 7.800, 10.500, 26.400, 4.600, 2.300), circle('bp-cream', 21, 0, 3.700)],
    tool: () => [rect('bp-red', -8, 22, 17, 10.500, 2), rect('bp-cabin', -6, 24, 3.600, 3.800, 0.500), rect('bp-cabin', -1.300, 24, 3.600, 3.800, 0.500), rect('bp-cabin', 3.400, 24, 3.600, 3.800, 0.500), circle('bp-tyre', -4, 33, 2.300), circle('bp-tyre', 5, 33, 2.300)] },
  { skin: 'bp-tone-0', hair: 'bp-blond', wear: 'green', // a hood with the eyes of a frog, and a jar of fireflies
    back: () => [part('bp-blond', 'M11 22C5 25 4 32 7 36C11 36 14 32 14.500 28ZM31 22C37 25 38 32 35 36C31 36 28 32 27.500 28Z')],
    front: () => [part('bp-blond', 'M12 14C14 9.500 18 11 18.500 13.500C20.500 10 25 10.500 25 13.500C27 11 30 12.500 30.500 15.500L29 10L21 8L13 10Z')], hat: () => [part('bp-green', 'M8 25C5 11 10 2.500 21 2.500S37 11 34 25L31.800 23C33.500 13.500 29 9.500 21 9.500S8.500 13.500 10.200 23Z'), circle('bp-green', 13, 2, 4.200), circle('bp-green', 29, 2, 4.200), circle('bp-white', 12.600, 1.700, 2.600), circle('bp-white', 28.600, 1.700, 2.600), circle('bp-dark', 12, 1.900, 1.200), circle('bp-dark', 28, 1.900, 1.200)], hood: true,
    tool: () => [rect('bp-jar', -7, 20, 13, 15, 3), rect('bp-wood', -5.500, 17.500, 10, 3.200, 1), ...[[-3.500, 24.500], [2, 27], [-2, 31]].map(([x, y]) => group({ class: 'bp-blink' }, circle('bp-shine', x, y, 2.700), circle('bp-yellow', x, y, 1.300)))] },
  { skin: 'bp-tone-3', hair: 'bp-black', wear: 'pink', // two puffs of hair, and soap bubbles
    back: () => [circle('bp-black', 9, 6.500, 6.300), circle('bp-black', 33, 6.500, 6.300)], front: () => [part('bp-black', 'M9.500 17C9 9 14 5.300 21 5.300S33 9 32.500 17C30 12.500 26 10.500 21 10.500S12 12.500 9.500 17Z')], hat: () => [line('bp-l-yellow', 'M11.500 10.500L14.500 8M30.500 10.500L27.500 8', 2.300)],
    tool: () => [line('bp-l-blue', 'M3 36L.500 25', 1.800), circle('bp-ring', 0, 22, 3.200), group({ class: 'bp-float' }, circle('bp-soap', -4, 13, 3.700), circle('bp-soap', 3, 9, 2.300), circle('bp-soap', -5, 5, 1.700))] },
  { skin: 'bp-tone-1', hair: 'bp-brown', wear: 'orange', // a tuft and flying goggles, and a paper plane
    back: () => [part('bp-brown', 'M30 10C38 9 42 16 39.500 23C38.500 27 40 29 41 30C36 31.500 33 27 33.500 22C33.500 18 32 16 29 15Z'), circle('bp-red', 32.500, 11.500, 2.200)],
    front: () => [part('bp-brown', FRINGE), part('bp-brown', 'M17 7C15 3 17 -1 20 -2C19.500 .500 21 1 23.500 -1.500C24 1 26.500 1 28 .500C27.500 4 26 6 25 7Z')], hat: () => [line('bp-l-dark', 'M10 12.500C15 9.500 27 9.500 32 12.500', 2.200), circle('bp-goggle', 15.500, 10.500, 3.700), circle('bp-goggle', 24.500, 10.500, 3.700)],
    tool: () => [group({ class: 'bp-float' }, part('bp-white', 'M-8 20L8 14L3 28L.500 23Z'), part('bp-dim', 'M8 14L.500 23L3 28ZM.500 23L-1 27L2 25.500Z'))] },
  { skin: 'bp-tone-0', hair: 'bp-black', wear: 'cream', // plaits under a wreath of flowers, and a teddy bear
    back: () => [line('bp-l-black', 'M10 20L7 35M32 20L35 35', 4.600), line('bp-l-red', 'M7.600 32H6.500M34.400 32H35.500', 5)], front: () => [part('bp-black', 'M9.300 20C8 9 13.500 5.300 21 5.300S34 9 32.700 20C31.500 14 27 11 21 9C15 11 10.500 14 9.300 20Z')], hat: () => [line('bp-l-green', 'M10 11.500C14 6 28 6 32 11.500', 2), ...[[10.500, 11, 'bp-pink'], [15.500, 7.800, 'bp-white'], [21, 6.800, 'bp-yellow'], [26.500, 7.800, 'bp-pink'], [31.500, 11, 'bp-white']].map(([x, y, c]) => circle(c, x, y, 2.300))],
    tool: () => [circle('bp-bear', -5.500, 18, 2.400), circle('bp-bear', 3.500, 18, 2.400), circle('bp-bear', -1, 21.500, 5.200), oval('bp-bear', -1, 31, 5, 5.800), oval('bp-cream', -1, 23.300, 2.500, 1.900), circle('bp-dark', -3, 20.500, 0.800), circle('bp-dark', 1, 20.500, 0.800), circle('bp-dark', -1, 22.700, 0.800)] },
  { skin: 'bp-tone-2', hair: 'bp-dark', wear: 'yellow', // dressed for rain, with a small umbrella, just in case
    back: () => [part('bp-dark', 'M9.500 13C5.500 20 6 28 8.500 33C13 34.500 17 32 18 29H24C25 32 29 34.500 33.500 33C36 28 36.500 20 32.500 13Z')],
    front: () => [part('bp-dark', 'M11 15C13 12 16 13.500 17 14.500C19 12 23 12 25 14.500C27 12.500 30 13 31 15L29 11H13Z')], hat: () => [part('bp-yellow', 'M10 11C10 4 14 1 21 1S32 4 32 11Z'), part('bp-yellow-deep', 'M5 14.500C9 10 33 10 38 15.500C33 13 10 13 5 14.500Z')],
    tool: () => [line('bp-l-wood', 'M0 9V35C0 38 -4 38 -4 35.500', 1.600), part('bp-red', 'M-9 18C-8 10 -4 7 0 6.500C4 7 8 10 9 18C7 16.300 5 16.300 3 18C1 16.300 -1 16.300 -3 18C-5 16.300 -7 16.300 -9 18Z')] },
  { skin: 'bp-tone-0', hair: 'bp-white', wear: 'plum', // a witch hat that bends, and a torch
    back: () => [part('bp-frosty', 'M9 14C5 22 6 31 9 36H33C36 31 37 22 33 14Z')], front: () => [part('bp-frosty', FRINGE)], hat: () => [part('bp-plum', 'M11 10C14 4 16 -2 25 -7C24.500 -4 26 -3 29 -3.500C26 -1 28 5 31 10Z'), part('bp-plum-deep', 'M4 13.500C9 8 33 8 38 13.500C33 11.800 9 11.800 4 13.500Z'), line('bp-l-yellow', 'M12.500 8.700C17 7.200 25 7.200 29.700 8.700', 1.800)],
    tool: () => [part('bp-beam bp-blink', 'M1 24L-13 10L-3 5L5 22Z'), part('bp-chrome', 'M-.500 24L5.500 21L7 25L1.500 28Z'), line('bp-l-dark', 'M4.800 26L8 33', 3.300)] },
  { skin: 'bp-tone-1', hair: 'bp-ginger', wear: 'grey', // a knight with a saucepan for a helmet and a wooden spoon
    back: () => [line('bp-l-ginger', 'M9.500 20L6.500 34M32.500 20L35.500 34', 4.800), line('bp-l-blue', 'M7.200 31.500H6.300M34.800 31.500H35.700', 5.200)],
    front: () => [part('bp-ginger', 'M10 19L11 13L14 15.500L16 12L19 15L21.500 12L24 15L27 12L28.500 15.500L31.500 13L32 19L33 10H9Z')], hat: () => [line('bp-l-dark', 'M32 6L42 3', 3), part('bp-chrome', 'M9 12V3C9 1 11 0 13 0H29C31 0 33 1 33 3V12Z'), rect('bp-steel', 7.500, 10, 27, 3, 1.500), line('bp-l-glint', 'M12.500 3V8', 1.500)],
    tool: () => [line('bp-l-wood', 'M4 37L0 18', 2.300), oval('bp-wood', -1, 12.500, 4.200, 6.300, -11), oval('bp-wood-deep', -1, 12.500, 2.400, 4.300, -11)] },
  { skin: 'bp-tone-2', hair: 'bp-black', wear: 'brown', // a hood with the ears of a bear, and a carton of juice
    back: () => [circle('bp-black', 9, 29, 4.200), circle('bp-black', 7.500, 34, 3.600), circle('bp-black', 33, 29, 4.200), circle('bp-black', 34.500, 34, 3.600)],
    front: () => [part('bp-black', 'M12 15C15 10 27 10 30 15L28 9H14Z')], hood: true, hat: () => [circle('bp-bear', 10.500, 4, 4.700), circle('bp-bear', 31.500, 4, 4.700), circle('bp-pink', 10.500, 4, 2.300), circle('bp-pink', 31.500, 4, 2.300), part('bp-bear', 'M8 25C5 11 10 2.500 21 2.500S37 11 34 25L31.800 23C33.500 13.500 29 9.500 21 9.500S8.500 13.500 10.200 23Z')],
    tool: () => [line('bp-l-red', 'M1 21L4 13L7.500 12', 1.600), rect('bp-green', -7, 20, 12, 15.500, 1.500), circle('bp-orange', -1, 28, 3.700), rect('bp-white', -7, 20, 12, 2.500, 1)] },
  { skin: 'bp-tone-1', hair: 'bp-blue-hair', wear: 'stripes', // a pirate with an eye on the next stop
    back: () => [part('bp-blue-hair', 'M9.500 13C5 21 7 28 4.500 35C9 37 15 35 16 29H26C27 35 33 37 37.500 35C35 28 37 21 32.500 13Z')],
    front: () => [part('bp-blue-hair', 'M31 14C35 17 35 23 33 26L30 18Z')], hat: () => [part('bp-red', 'M9 14.500C8.500 6 14 3.500 21 3.500S33.500 6 33 14.500C26 11.500 16 11.500 9 14.500Z'), part('bp-red', 'M32 12L40 9L38 14.500L41 18L33 15.500Z'), ...[[14, 9.500], [20, 7], [26, 9.500]].map(([x, y]) => circle('bp-white', x, y, 1.300))],
    tool: () => [line('bp-l-brass', 'M7 27L-1 21.500', 3.600), line('bp-l-wood', 'M0 22L-6 18', 5), line('bp-l-brass', 'M-5.500 18.300L-7 17.300', 6)] },
  { skin: 'bp-tone-3', hair: 'bp-black', wear: 'space', // an astronaut, with the moon on a string
    back: () => [circle('bp-black', 12, 6.500, 4), circle('bp-black', 30, 6.500, 4)],
    front: () => [part('bp-black', 'M10 17C9.500 9.500 14 6 21 6S32.500 9.500 32 17C28 11.500 25 14 22 11.500C18 14 14 11.500 10 17Z')], hat: () => [circle('bp-bubble', 21, 16.500, 15.500), line('bp-l-glint', 'M10.500 10C12.500 6.500 15.500 4.500 19 4', 1.700), line('bp-l-steel', 'M31 4L34 -3', 1.500), circle('bp-red', 34.300, -3.500, 1.900)],
    tool: () => [line('bp-l-steel', 'M4 33C2 28 2 22 -1 17', 1), group({ class: 'bp-float' }, circle('bp-yellow', -1.500, 11, 6), circle('bp-yellow-deep', -3.500, 9.500, 1.400), circle('bp-yellow-deep', 0.500, 13, 1.700))] },
];
const EARS = 'M31 16C34 12 37.500 10 41 9.500C40.500 15 37 20.500 31.500 22ZM10.500 16C8.500 12.500 6.500 11 3.500 10.500C4 15.500 6.500 20.500 10.500 22Z';
const kid = (state, look) => {
  const { skin, wear, back, front, hat, hood, tool } = KIDS[look % KIDS.length];
  const face = state === 'done' ? [line('bp-l-face', 'M12.800 20.300C13.600 18 16.200 18 17 20.300M22.500 20.300C23.300 18 25.900 18 26.700 20.300', 1.500), part('bp-mouth', 'M15.800 23.300C18 24 21.500 24 23.700 23.300C23.500 28.300 16.200 28.300 15.800 23.300Z'), rect('bp-white', 18.500, 23.700, 2.200, 1.600)]
    : state === 'quiet' ? [line('bp-l-face', 'M12.800 19.500C13.600 21.500 16.200 21.500 17 19.500M22.500 19.500C23.300 21.500 25.900 21.500 26.700 19.500', 1.400), circle('bp-mouth', 19.700, 25, 1.300)]
      : [oval('bp-eye', 15, 19.500, 1.900, 2.600), oval('bp-eye', 24.500, 19.500, 1.900, 2.600), circle('bp-spark', 14.400, 18.500, 0.800), circle('bp-spark', 23.900, 18.500, 0.800), line('bp-l-face', 'M16.500 24.300C18 26.200 21.500 26.200 23 24.300', 1.300)];
  const sleeve = `bp-l-w-${wear}`;
  return [
    ...(back?.() ?? []), ...(state === 'done' ? [line(sleeve, 'M14 35L6.500 28.500M28 35L35.500 29', 4.600), circle(skin, 5.300, 27.500, 2.600), circle(skin, 36.700, 28, 2.600)] : []),
    part(`bp-w-${wear}`, 'M11 41C11 33 15 29 21 29S31 33 31 41Z'), ...(wear === 'stripes' ? [line('bp-l-dark', 'M12 34.500H30M11.300 38.500H30.700', 1.700)] : wear === 'space' ? [rect('bp-red', 17, 33.500, 3.500, 2.500), rect('bp-blue', 22, 33.500, 3.500, 2.500)] : [circle('bp-button', 21, 33.500, 0.900), circle('bp-button', 21, 37.200, 0.900)]),
    part(skin, EARS), line('bp-l-ear', 'M33.500 18C35 15.500 36.500 14 38.300 12.800', 1), circle(skin, 21, 18, 11.700), ...front(), ...(hood ? hat() : []),
    circle('bp-blush', 11.800, 23.500, 1.900), circle('bp-blush', 27.500, 23.500, 1.900), ...face, circle('bp-nose', 19.700, 22, 1), ...(hood ? [] : hat()),
    ...(state === 'working' ? [line(sleeve, 'M14 35.500L8 34.500', 4.600), ...tool(), circle(skin, 5, 33.800, 2.600)]
      : state === 'done' ? [star('bp-shine', 2, 17.500, 10), star('bp-yellow', 2, 17.500, 7.500)]
        : [part('bp-blanket', 'M6 41C6 33.500 13 30 21 30S36 33.500 36 41Z'), line('bp-l-cream', 'M8 35.500C12 31.500 30 31.500 34 35.500', 2.200), star('bp-yellow', 15, 37.700, 2), star('bp-yellow', 27, 37.700, 2)]),
  ];
};
function figure(role, state, look = 0) {
  const bust = (cls, box, ...kids) => el('svg', { viewBox: box, class: `bust ${cls}`, 'aria-hidden': 'true' }, ...kids);
  if (role === 'boss') return bust('bp-bus', '-6 -13 60 54', ...BUSES[look % BUSES.length]());
  const shown = ['done', 'quiet'].includes(state) ? state : 'working';
  return bust(`bp-elf bp-${shown}`, '-9 -7 50 48', ...kid(shown, look), ...(shown === 'quiet' ? [part('zed', 'M-6 9H0L-6 16H0M1 1.500H5L1 6H5')] : []));
}

// ---------- status ----------
const icon = (box, cls, ...kids) => el('svg', { viewBox: box, class: `mark ${cls}`, 'aria-hidden': 'true' }, ...kids);
const mark = (state) => ({
  // Sasha's steering wheel, never quite straight.
  working: () => icon('0 0 24 24', 'bp-steering', circle('bp-rim', 12, 12, 9.300), part('bp-spoke', 'M12 12V21M12 12L3.300 9.500M12 12L20.700 9.500'), circle('bp-hub', 12, 12, 3.300)),
  // Somebody pressed the stop button.
  needs: () => icon('0 0 24 24', 'bp-press', part('bp-wave', 'M3 7C1 10 1 14 3 17M21 7C23 10 23 14 21 17'), rect('bp-plate', 5.500, 1.500, 13, 21, 3.500), circle('bp-knob', 12, 14.500, 4), part('bp-knob-line', 'M9 6H15')),
  // Parked, lights out.
  idle: () => icon('0 0 24 24', 'bp-parking', rect('bp-sign', 2.500, 2.500, 19, 19, 4.500), part('bp-letter', 'M9 18V6.500H13A3.600 3.600 0 0 1 13 13.700H9')),
})[state]?.();

// The ornament in the header line: a bus coming towards you, with its lights on.
const ornament = () => el('svg', { viewBox: '0 0 120 20', class: 'winged bp-coming', 'aria-hidden': 'true' },
  part('bp-beams', 'M51 12L4 5V19ZM69 12L116 5V19Z'), rect('bp-o-body', 48, 0.500, 24, 17, 3.500), rect('bp-o-glass', 51, 3.500, 18, 6.500, 1.500), circle('bp-o-lamp', 52.500, 13.300, 1.800), circle('bp-o-lamp', 67.500, 13.300, 1.800), rect('bp-o-tyre', 50, 17, 4.500, 3, 1), rect('bp-o-tyre', 65.500, 17, 4.500, 3, 1));

// ---------- the stops of the night line ----------
// Each one is drawn on 100 units of width, from the ground (0) up to about -60.
const lit = (x, y, w, h, r = 1) => [rect('bp-lit', x, y, w, h, r), line('bp-l-frame', `M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}`, 0.900)];
const door = (cls, x, w, h) => [part(cls, `M${x - w / 2} 0V${-(h - w / 2)}A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${-(h - w / 2)}V0Z`), circle('bp-yellow', x + w * 0.24, -h * 0.42, 0.900)];
const dots = (cls, r, ...at) => at.map(([x, y]) => circle(cls, x, y, r));
const STOPS = [
  { // the shelter where everybody gets on
    plan: 'M10 0V-40H6V-47H74V-40H70V0ZM82 0V-44A9 9 0 1 1 88 -44V0Z',
    draw: () => [rect('bp-glass', 13, -40, 54, 38), line('bp-l-glint', 'M20 -14L36 -36M27 -10L46 -36', 2), rect('bp-steel', 10, -42, 4, 42), rect('bp-steel', 66, -42, 4, 42), rect('bp-red', 6, -47, 68, 7, 2), rect('bp-wood', 20, -14, 40, 4, 1), rect('bp-wood-deep', 24, -10, 3, 10), rect('bp-wood-deep', 53, -10, 3, 10),
      circle('bp-bear', 32, -19, 5), circle('bp-bear', 32, -27, 4), circle('bp-bear', 29, -30, 1.600), circle('bp-bear', 35, -30, 1.600), rect('bp-blue', 43, -22, 9, 8, 1.500), line('bp-l-yellow', 'M45 -22V-25H50V-22', 1.200), rect('bp-steel', 83.500, -44, 3, 44), circle('bp-yellow', 85, -52, 9), rect('bp-red', 80, -56, 10, 7, 1.500), dots('bp-dark', 1.200, [82.500, -48.500], [87.500, -48.500])].flat() },
  { // the tree house
    plan: 'M40 0L43 -18C30 -14 20 -20 22 -28C10 -30 10 -46 22 -48C26 -60 44 -64 54 -58C68 -64 84 -56 82 -46C92 -42 90 -28 78 -27C76 -17 64 -14 56 -18L60 0Z',
    draw: () => [part('bp-wood-deep', 'M40 0C44 -10 43 -24 42 -34H57C56 -24 56 -10 60 0Z'), ...[[26, -38, 14], [40, -48, 13], [58, -47.500, 14], [74, -40, 14], [50, -36, 16]].map((c) => circle('bp-leaf', ...c)), ...[[30, -45, 6], [62, -54, 6], [77, -44, 6]].map((c) => circle('bp-leaf-light', ...c)),
      rect('bp-wood', 26, -25, 48, 3.500, 1), rect('bp-wood', 34, -41, 28, 16), part('bp-red', 'M30 -40L48 -54L66 -40Z'), ...lit(39, -37, 8, 7), rect('bp-wood-deep', 52, -37, 7, 12), line('bp-l-wood', 'M66 -22V0M73 -22V0M66 -5H73M66 -10H73M66 -15H73', 1.300)] },
  { // the mushroom house
    plan: 'M32 0C36 -10 35 -20 33 -27C20 -25 8 -26 6 -32C8 -50 28 -61 50 -61S92 -50 94 -32C92 -26 80 -25 67 -27C65 -20 64 -10 68 0Z',
    draw: () => [part('bp-cream', 'M32 0C36 -10 35 -20 33 -30H67C65 -20 64 -10 68 0Z'), part('bp-red', 'M6 -32C8 -50 28 -61 50 -61S92 -50 94 -32C92 -24 8 -24 6 -32Z'), part('bp-shade', 'M50 -61C75 -61 92 -50 94 -32C93 -28 82 -26 68 -26C78 -36 74 -54 50 -61Z'), ...[[22, -39, 5], [40, -50, 6], [58, -37, 5], [72, -48, 4.500], [82, -35, 3.500]].map((c) => circle('bp-white', ...c)), ...door('bp-wood', 50, 12, 17), circle('bp-lit', 39.500, -19, 3.200), circle('bp-lit', 61, -19, 3.200), line('bp-l-leaf', 'M24 0V-6M27 0L29 -5M74 0V-7M77 0L79 -4', 1.500)] },
  { // the circus tent
    plan: 'M8 0L14 -28L8 -30L50 -56V-62L62 -58L51 -54L92 -30L86 -28L92 0Z',
    draw: () => [part('bp-cream', 'M8 0L14 -28H86L92 0Z'), part('bp-red', 'M20 0L24 -28H34L32 0ZM68 0L66 -28H76L80 0Z'), part('bp-night-deep', 'M41 0C46 -8 49 -18 50 -27C51 -18 54 -8 59 0Z'), part('bp-red', 'M8 -29L50 -56L92 -29Z'), part('bp-cream', 'M25 -29L50 -56L38 -29ZM62 -29L50 -56L75 -29Z'), ...[0, 1, 2, 3, 4, 5, 6].map((i) => part(i % 2 ? 'bp-red' : 'bp-yellow', `M${8 + i * 12} -30h12a6 5.500 0 0 1 -12 0Z`)), rect('bp-wood', 49.300, -62, 1.500, 8), part('bp-blue', 'M50.500 -62L62 -58.500L50.500 -55Z')] },
  { // the teapot, where the driver has a break
    plan: 'M24 0C12 -8 12 -18 14 -26C4 -26 -1 -36 5 -41C10 -45 18 -43 22 -39C28 -46 36 -49 45 -50V-57H55V-50C66 -49 76 -43 79 -34L92 -47L98 -44C94 -30 90 -16 80 -13C78 -7 75 -3 72 0Z',
    draw: () => [line('bp-l-blue', 'M20 -20C4 -24 -1 -36 9 -40C15 -42 20 -38 24 -34', 4.500), part('bp-blue', 'M72 -32C80 -34 84 -44 92 -47L98 -44C94 -30 90 -16 76 -12Z'), part('bp-blue', 'M24 0C6 -14 14 -44 48 -46C82 -44 88 -14 72 0Z'), part('bp-shade', 'M60 -44C82 -38 86 -12 72 0H60C74 -12 74 -32 60 -44Z'), part('bp-cream', 'M30 -41C34 -50 62 -50 66 -41C56 -38 40 -38 30 -41Z'), circle('bp-yellow', 48, -52, 4.500), ...door('bp-wood', 48, 13, 20), ...lit(26, -26, 10, 10, 5), ...lit(60, -26, 10, 10, 5), part('bp-smoke', 'M90 -50C86 -54 94 -56 90 -61C96 -57 91 -54 94 -50Z')] },
  { // the pillow fort
    plan: 'M6 0V-14C4 -18 6 -22 12 -22L14 -40L50 -56L86 -40L88 -22C94 -22 96 -18 94 -14V0Z',
    draw: () => [part('bp-plum', 'M12 0L16 -38L50 -54L84 -38L88 0Z'), part('bp-lit', 'M34 0L48 -40H52L66 0Z'), part('bp-blue', 'M12 -38C24 -36 40 -46 50 -56C60 -46 76 -36 88 -38L86 -30C72 -30 60 -36 50 -46C40 -36 28 -30 14 -30Z'), ...[[24, -20], [76, -20], [28, -8], [73, -8]].map(([x, y]) => star('bp-yellow', x, y, 3.500)), rect('bp-red', 6, -11, 24, 11, 5), rect('bp-green', 8, -21, 20, 10, 5), rect('bp-yellow', 70, -11, 24, 11, 5), rect('bp-pink', 73, -21, 19, 10, 5), circle('bp-bear', 50, -5, 5), circle('bp-bear', 50, -12, 4), circle('bp-bear', 47, -15, 1.600), circle('bp-bear', 53, -15, 1.600)] },
  { // the pirate ship
    plan: 'M4 -22L22 -20L26 -52H46V-62H62V-54H72L78 -20H96C94 -8 86 0 76 0H24C14 0 6 -10 4 -22Z',
    draw: () => [rect('bp-wood-deep', 48, -60, 3, 44), part('bp-blue', 'M51 -61H64V-54H51Z'), circle('bp-white', 57, -57.500, 2), part('bp-cream', 'M27 -51C36 -47 62 -47 71 -51C75 -42 76 -32 75 -25C62 -21 36 -21 24 -25C23 -32 24 -42 27 -51Z'), part('bp-red', 'M25 -41C36 -37 64 -37 74 -41L75.500 -33C64 -29 36 -29 23.500 -33Z'), part('bp-wood', 'M4 -23L20 -17H80L96 -23C95 -8 87 0 76 0H24C14 0 6 -10 4 -23Z'), line('bp-l-dim', 'M8 -11H92M13 -5H87', 1), line('bp-l-yellow', 'M5 -20L20 -14.500H80L95 -20', 1.700), dots('bp-lit', 2.700, [30, -9], [43, -9], [56, -9], [69, -9])].flat() },
  { // an ice cream as tall as a house
    plan: 'M44 0L32 -28C22 -28 22 -38 30 -40C28 -50 38 -56 44 -55C46 -63 58 -63 58 -56C68 -56 73 -48 70 -40C78 -38 78 -28 68 -28L56 0Z',
    draw: () => [part('bp-bear', 'M32 -29H68L56 0H44Z'), line('bp-l-dim', 'M36 -27L54 -2M44 -28L59 -7M54 -28L62 -17M64 -27L46 -2M56 -28L41 -7M46 -28L38 -17', 1), circle('bp-pink', 40, -39, 11), circle('bp-mint', 60, -39, 11), circle('bp-cream', 50, -48, 11), part('bp-pink', 'M29 -36C28 -26 34 -26 36 -30C38 -24 43 -25 44 -30Z'), part('bp-mint', 'M56 -31C58 -25 63 -25 64 -30C67 -26 72 -28 71 -36Z'), circle('bp-red', 50, -59, 3.300), line('bp-l-red', 'M44 -50L46 -48M52 -53L54 -54M55 -47L57 -46', 1.500), line('bp-l-blue', 'M47 -44L49 -45M50 -50L51 -48', 1.500), rect('bp-wood', 66, -58, 3, 14, 1.500)] },
  { // a dragon, asleep around its treasure
    plan: 'M4 0C1 -4 1 -20 21 -22L30 -30C34 -37 39 -41 45 -43L48 -54L54 -44L60 -54L65 -41L74 -49L76 -36L86 -36L85 -28C94 -20 96 -8 92 0Z',
    draw: () => [part('bp-green-deep', 'M44 -44L48 -54L54 -44L60 -54L65 -41L74 -49L76 -34L86 -36L84 -24Z'), part('bp-green', 'M22 0C18 -30 38 -46 58 -42C82 -38 98 -18 92 0Z'), part('bp-mint', 'M40 0C38 -16 48 -26 60 -24C74 -22 80 -10 78 0Z'), part('bp-green', 'M2 -6C2 -18 12 -24 24 -22C34 -20 38 -12 36 0H8C4 0 2 -2 2 -6Z'), part('bp-green-deep', 'M22 -21L30 -30L31 -18Z'), line('bp-l-dark', 'M16 -13C18 -10.500 21 -10.500 23 -13M8 -4H18', 1.300), circle('bp-dark', 6, -11, 1), part('bp-yellow', 'M44 0C46 -8 56 -9 60 -6C66 -8 72 -4 72 0Z'), ...dots('bp-yellow-deep', 1.500, [52, -3], [60, -2.500], [66, -3]), part('bp-plum', 'M56 -30C66 -40 80 -40 86 -28C80 -30 76 -28 74 -24C70 -28 64 -28 56 -30Z')] },
  { // the igloo, with the heating on
    plan: 'M4 0C4 -34 26 -54 48 -54C66 -54 82 -42 88 -22C95 -22 98 -14 98 0Z',
    draw: () => [part('bp-ice', 'M4 0C4 -34 26 -54 48 -54S92 -34 92 0Z'), line('bp-l-ice', 'M6 -13H90M11 -27H85M22 -41H74M30 0V-13M52 -13V-27M20 -13V-27M38 -27V-41M62 -27V-41M48 -41V-54', 1.100), part('bp-ice-deep', 'M58 0V-10C58 -28 96 -28 98 -10V0Z'), part('bp-lit', 'M66 0V-9C66 -20 89 -20 90 -9V0Z'), circle('bp-lit', 28, -20, 5), line('bp-l-ice', 'M23 -20H33M28 -25V-15', 1), part('bp-smoke', 'M44 -55C40 -58 48 -59 45 -63C51 -60 47 -58 50 -55Z'), oval('bp-dark', 76, -6, 4, 6), oval('bp-white', 76, -5, 2.400, 4.500), part('bp-orange', 'M74.500 -9H77.500L76 -6.500Z')] },
  { // the end of the rainbow
    plan: 'M2 -4C2 -12 8 -14 12 -13C14 -42 32 -60 50 -60S86 -42 88 -13C92 -14 98 -12 98 -4C98 0 94 0 90 0H64C58 0 58 -10 66 -12C66 -24 58 -34 50 -34S34 -24 34 -12C42 -10 42 0 36 0H8C4 0 2 -2 2 -4Z',
    draw: () => [...[['bp-l-red', 35.700], ['bp-l-orange', 31.200], ['bp-l-yellow', 26.700], ['bp-l-green', 22.200], ['bp-l-blue', 17.700]].map(([c, r]) => line(c, `M${50 - r} -4V-22A${r} ${r} 0 0 1 ${50 + r} -22V-4`, 4.700)),
      ...[[10, -6, 7], [20, -10, 8.500], [31, -6, 7], [68, -6, 7], [79, -10, 8.500], [90, -6, 7]].map((c) => circle('bp-smoke', ...c)), rect('bp-smoke', 8, -6, 26, 6, 3), rect('bp-smoke', 65, -6, 27, 6, 3), part('bp-dark', 'M42 -11H58C60 -5 57 0 54 0H46C43 0 40 -5 42 -11Z'), ...dots('bp-yellow', 2.300, [45, -12], [50, -13.500], [55, -12])] },
  { // the moon, with a swing
    plan: 'M22 -30C22 -48 36 -61 56 -60C46 -54 41 -46 42 -36C43 -22 56 -15 70 -18C68 -6 54 0 46 0C32 0 22 -14 22 -30Z',
    draw: () => [part('bp-yellow', 'M22 -30C22 -48 36 -61 56 -60C46 -54 41 -46 42 -36C43 -22 56 -15 70 -18C66 -6 56 0 48 0C32 0 22 -14 22 -30Z'), ...[[31, -40, 3.500], [30, -24, 2.500], [38, -12, 3.800], [52, -7, 2.300]].map((c) => circle('bp-yellow-deep', ...c)), line('bp-l-steel', 'M52 -57L58 -34M55 -59L68 -36', 1.200), line('bp-l-wood', 'M56 -34L70 -36', 2.600), circle('bp-tone-1', 63, -43, 3.800), part('bp-red', 'M59 -45L64 -53L67.500 -44Z'), part('bp-green', 'M60 -40L66 -40.500L67 -35L61 -34.500Z'), star('bp-yellow', 80, -50, 4.500), star('bp-yellow', 86, -30, 3), star('bp-yellow', 14, -52, 3.500), line('bp-l-face', 'M36 -28C37.500 -26 40 -26 41.500 -28', 1.200)] },
  { // the sweet shop
    plan: 'M12 0V-32H8L14 -44H28C26 -56 38 -62 50 -62S74 -56 72 -44H86L92 -32H88V0Z',
    draw: () => [circle('bp-pink', 50, -48, 13), line('bp-l-white', 'M50 -48C52 -51 56 -48 53.500 -44.500C50 -40.500 43 -44 44 -50C45.500 -58 56 -58.500 59 -52', 2.600), rect('bp-cream', 12, -34, 76, 34), rect('bp-lit', 18, -24, 28, 16, 1.500), ...door('bp-wood', 68, 16, 24), rect('bp-wood', 16, -8, 32, 3, 1), ...[[23, 'bp-red'], [32, 'bp-green'], [41, 'bp-blue']].flatMap(([x, c]) => [rect('bp-glass', x - 3.500, -17, 7, 9, 1.500), rect(c, x - 3.500, -13.500, 7, 5.500, 1)]),
      ...[0, 1, 2, 3, 4, 5].map((i) => part(i % 2 ? 'bp-white' : 'bp-red', `M${14 + i * 12} -44h12L${20 + i * 14} -32h-14Z`)), ...[0, 1, 2, 3, 4, 5].map((i) => part(i % 2 ? 'bp-white' : 'bp-red', `M${8 + i * 14} -32h14a7 5 0 0 1 -14 0Z`))] },
  { // the hot-air balloon, about to leave
    plan: 'M42 0V-10L30 -24C20 -32 20 -46 30 -54C40 -63 60 -63 70 -54C80 -46 80 -32 70 -24L58 -10V0Z',
    draw: () => [line('bp-l-wood', 'M33 -23L43 -9M67 -23L57 -9M50 -20V-9', 1), part('bp-orange', 'M50 -61C70 -61 80 -46 75 -32C72 -24 62 -18 58 -14H42C38 -18 28 -24 25 -32C20 -46 30 -61 50 -61Z'), part('bp-cream', 'M50 -61C36 -56 34 -28 45 -14H42C38 -18 28 -24 25 -32C20 -46 30 -61 50 -61ZM50 -61C64 -56 66 -28 55 -14H58C62 -18 72 -24 75 -32C80 -46 70 -61 50 -61Z'), part('bp-red', 'M50 -61C44 -52 44 -26 48.500 -14H51.500C56 -26 56 -52 50 -61Z'), part('bp-blue', 'M24.500 -34C38 -28 62 -28 75.500 -34L74 -29C62 -23.500 38 -23.500 26 -29Z'), rect('bp-wood', 42, -10, 16, 10, 2), line('bp-l-dim', 'M42 -6.500H58M42 -3H58', 1), rect('bp-wood-deep', 41, -11, 18, 2.500, 1), circle('bp-bear', 38.500, -3, 3), circle('bp-bear', 62, -3, 3)] },
  { // the longest slide in the land
    plan: 'M8 0V-40H4L18 -58L32 -40V-36C46 -36 50 -22 60 -16C70 -10 82 -8 96 -7V0Z',
    draw: () => [rect('bp-wood', 9, -40, 4, 40), rect('bp-wood', 24, -40, 4, 40), line('bp-l-wood', 'M12 -6H25M12 -13H25M12 -20H25M12 -27H25', 1.800), rect('bp-blue', 7, -41, 23, 11, 1), part('bp-red', 'M3 -40L18.500 -58L34 -40Z'), star('bp-yellow', 18.500, -46, 3.800), part('bp-yellow', 'M28 -35C46 -35 50 -20 60 -13C70 -7 82 -6 96 -6V0H88C72 0 60 -4 52 -10C44 -17 42 -28 28 -28Z'), line('bp-l-yellow-deep', 'M28 -35C46 -35 50 -20 60 -13C70 -7 82 -6 96 -6', 1.800), line('bp-l-steel', 'M56 -9V0M74 -4V0', 2.200), circle('bp-tone-2', 53, -29, 4), part('bp-green', 'M49 -25L56 -24L60 -17L53 -18Z'), part('bp-plum', 'M49 -31C49 -36 57 -36 57 -31Z'), line('bp-l-w-green', 'M50 -24L45 -29', 1.800)] },
  { // the windmill
    plan: 'M34 0L38 -33C38 -46 62 -46 62 -33L66 0ZM49.4 -36.6L69.2 -56.4L75.1 -50.5L55.3 -30.7ZM50.6 -36.6L70.4 -16.8L64.5 -10.9L44.7 -30.7ZM50.6 -35.4L30.8 -15.6L24.9 -21.5L44.7 -41.3ZM49.4 -35.4L29.6 -55.2L35.5 -61.1L55.3 -41.3Z',
    draw: () => [part('bp-cream', 'M34 0L40 -34H60L66 0Z'), part('bp-shade', 'M52 -34H60L66 0H56Z'), part('bp-red', 'M38 -33C38 -46 62 -46 62 -33Z'), ...door('bp-wood', 50, 10, 15), ...lit(46, -28, 8, 8, 4), ...[45, 135, 225, 315].map((q) => group({ transform: `translate(50 -36) rotate(${q})` }, line('bp-l-wood', 'M0 0V-28', 1.700), rect('bp-sail', 0.500, -28, 7, 21, 0.500), line('bp-l-dim', 'M.500 -21H7.500M.500 -14H7.500M4 -28V-7', 0.700))), circle('bp-yellow', 50, -36, 3), ...dots('bp-pink', 1.900, [28, -3], [72, -3]), ...dots('bp-yellow', 1.900, [23, -3], [77, -3])] },
  { // the boot house
    plan: 'M22 0V-50H18V-57H28V-62H34V-57H62V-50H58V-28C72 -28 88 -24 88 -10V0Z',
    draw: () => [rect('bp-red', 28, -62, 6, 10), part('bp-bear', 'M22 -4V-52H58V-28C72 -28 88 -24 88 -8V-4Z'), part('bp-shade', 'M50 -52H58V-28C72 -28 88 -24 88 -8V-4H70C74 -16 60 -22 50 -22Z'), rect('bp-wood-deep', 20, -5, 69, 5, 2), rect('bp-cream', 18, -57, 44, 7, 2.500), line('bp-l-yellow', 'M44 -44L58 -40M44 -40L58 -44M44 -36L58 -32M44 -32L58 -36', 1.600), ...lit(27, -45, 10, 9), ...lit(27, -30, 10, 9), ...door('bp-green', 33, 10, 15), circle('bp-lit', 74, -14, 4), line('bp-l-frame', 'M70 -14H78M74 -18V-10', 0.900)] },
  { // the pumpkin coach
    plan: 'M10 -10C4 -24 14 -44 34 -46L46 -50L48 -60L55 -59L54 -49L64 -46C86 -44 96 -24 90 -10L84 0H16Z',
    draw: () => [part('bp-green', 'M46 -46L47 -58L55 -60L54 -46Z'), oval('bp-orange-deep', 24, -27, 17, 19), oval('bp-orange-deep', 76, -27, 17, 19), oval('bp-orange', 37, -28, 16, 21), oval('bp-orange', 63, -28, 16, 21), oval('bp-orange-light', 50, -28, 13, 22), part('bp-lit', 'M41 -14V-30A9 9 0 0 1 59 -30V-14Z'), line('bp-l-frame', 'M50 -38V-14M41 -26H59', 1), circle('bp-lit', 24, -29, 5.500), circle('bp-lit', 76, -29, 5.500), line('bp-l-green', 'M54 -50C62 -56 66 -50 62 -48C58 -46 60 -52 68 -52', 1.500), ...wheel(24, -8.500, 8.500), ...wheel(76, -8.500, 8.500), line('bp-l-yellow', 'M32 -7H68', 2)] },
  { // the night snail, a bus of the competition
    plan: 'M4 0C4 -6 10 -9 20 -9C14 -36 32 -56 52 -56S86 -36 78 -14L82 -34L78 -44H84L88 -36L94 -44L97 -40L92 -32C100 -26 98 0 88 0Z',
    draw: () => [part('bp-mint', 'M4 0C4 -7 12 -10 24 -10H70C76 -12 78 -22 80 -30C84 -38 97 -34 97 -24C97 -10 94 0 84 0Z'), line('bp-l-mint', 'M86 -32L83 -43M92 -32L95 -42', 2), circle('bp-dark', 83, -43.500, 1.900), circle('bp-dark', 95, -42.500, 1.900), line('bp-l-dark', 'M89 -20C91 -18 94 -19 95 -21', 1.300), circle('bp-plum', 48, -31, 25.500), circle('bp-pink', 48, -31, 19), circle('bp-plum', 50, -30, 13), circle('bp-pink', 51, -29, 7.500), ...[[29, -42], [44, -53], [62, -48], [70, -33]].flatMap(([x, y]) => [circle('bp-lit', x, y, 3)]), rect('bp-yellow', 34, -13, 30, 7, 1.500), line('bp-l-dark', 'M38 -9.500H60', 1.700)] },
  { // the last stop: Bus Prime, in stone
    plan: 'M12 0V-9H18V-46C18 -49 20 -51 23 -51H42L50 -63L58 -51H74C79 -51 81 -48 82 -44L86 -26V-9H90V0Z',
    draw: () => [star('bp-yellow', 50, -54.500, 8.500), part('bp-stone-light', 'M18 -46C18 -49 20 -51 23 -51H74C79 -51 81 -48 82 -44L86 -27V-14H18Z'), ...[23, 37, 51].map((x) => rect('bp-stone-deep', x, -45, 11, 13, 1.500)), part('bp-stone-deep', 'M65 -45H74C76 -45 77 -44 77.500 -42L80 -32H65Z'), line('bp-l-stone', 'M18 -27H86', 1.500), circle('bp-lamp', 82, -21, 2.600),
      ...[32, 71].flatMap((x) => [circle('bp-stone-deep', x, -14.500, 6.500), circle('bp-stone', x, -14.500, 3)]), rect('bp-stone', 12, -9, 78, 9, 1), rect('bp-yellow', 40, -6.500, 22, 4, 0.500), circle('bp-leaf', 8, -4, 5), circle('bp-leaf', 94, -4, 4.500)] },
];
const at = (cx, w, y) => `translate(${(cx - w / 2).toFixed(1)} ${y}) scale(${(w / 100).toFixed(4)})`;
const stop = (cx, w, y, number) => group({ class: 'bp-place', transform: at(cx, w, y) }, ...STOPS[turn(number, STOPS.length)].draw());
let clips = 0;
// It appears from the ground up as far as the kilometres reach, over an outline of the whole.
function rising(cx, w, y, count, number, fresh) {
  const h = w * 0.62;
  const id = `driven-${++clips}`;
  const level = el('rect', { x: cx - w / 2, y: y - (h * count) / UNIT, width: w, height: (h * count) / UNIT });
  if (fresh) { level.setAttribute('class', 'rise'); level.style.setProperty('--step', `${h / UNIT}px`); }
  return [group({ class: 'bp-place', transform: at(cx, w, y) }, part('plan', STOPS[turn(number, STOPS.length)].plan)), el('clipPath', { id }, level), group({ 'clip-path': `url(#${id})` }, stop(cx, w, y, number))];
}
function mini(total) {
  const now = total % UNIT || (total ? UNIT : 0);
  return el('svg', { viewBox: '0 0 80 50', class: 'mini', 'aria-hidden': 'true' }, ...rising(40, 78, 49, now, Math.max(0, Math.ceil(total / UNIT) - 1)));
}

// ---------- the night line, seen from the other side of the valley ----------
const since = (ms, shift = 0) => `animation-delay: -${Math.round((Date.now() + shift) % ms)}ms`; // where an animation is by now, as the banner is drawn again and again
const [BRIDGE, GROUND] = [172, 206];
const NIGHT_SKY = Array.from({ length: 44 }, (_, i) => [520 + ((i * 263) % 1070), 66 + ((i * 47) % 78), i % 5 ? 0.8 : 1.5]);
const VILLAGE = Array.from({ length: 15 }, (_, i) => [640 + i * 66 + ((i * 29) % 23), 14 + ((i * 7) % 4) * 3]);
const passing = () => group({ class: 'bp-passing', style: since(26000) }, group({ transform: `translate(0 ${BRIDGE - 2.5})` }, // Bus Prime on the viaduct
  part('bp-beam', 'M27 -5L78 -11V3Z'), rect('bp-night', -30, -21, 58, 18, 3.500), rect('bp-red', -30, -9.500, 58, 4), ...[0, 1, 2, 3].map((i) => rect('bp-lit', -26 + i * 10, -18, 8, 6.500, 1)), part('bp-lit', 'M15 -18H24.500L27 -11.500H15Z'), circle('bp-dark', 20, -14.500, 2.200), circle('bp-lamp', 27, -6, 1.500), ...[-19, 16].flatMap((x) => [circle('bp-tyre', x, -3, 3.800), circle('bp-chrome', x, -3, 1.700)])));
function scene(total, fresh) {
  const done = Math.floor(total / UNIT);
  const far = standing(done).map((number, i) => ({ number, i, w: widthOf(i) })).sort((a, b) => a.w - b.w).map(({ number, i, w }) => {
    const node = group({ class: 'far' }, stop(0, w, 0, number));
    LAYOUTS.forEach((l, k) => node.style.setProperty(`--x${k}`, `${placeOf(k, i).x}px`));
    node.style.setProperty('--y', `${(206 + w / 27).toFixed(1)}px`);
    return node;
  });
  const small = (...kids) => group({ transform: 'translate(330 57.7) scale(.74)' }, ...kids);
  const arches = Array.from({ length: 27 }, (_, i) => `M${i * 60 + 6} ${GROUND + 6}V${BRIDGE + 26}A24 19 0 0 1 ${i * 60 + 54} ${BRIDGE + 26}V${GROUND + 6}Z`).join('');
  return el('svg', { viewBox: '0 62 1600 198', class: 'scene bp-valley', preserveAspectRatio: 'xMaxYMax slice', 'aria-hidden': 'true' },
    el('defs', {}, gradient('bp-sky', {}, [0, 'bp-sky-a'], [1, 'bp-sky-b']), gradient('bp-calm', { x2: 1, y2: 0 }, [0, 'bp-calm-a'], [0.24, 'bp-calm-a'], [0.5, 'bp-calm-b']), gradient('bp-calmer', { x2: 1, y2: 0 }, [0, 'bp-calm-a'], [0.6, 'bp-calm-a'], [0.72, 'bp-calm-b'])),
    el('rect', { y: 62, width: 1600, height: 198, fill: 'url(#bp-sky)' }), ...NIGHT_SKY.map(([x, y, r]) => circle('bp-star', x, y, r)), moon('bp-moon', 1462, 98, 2.600),
    part('bp-hills', `M0 ${GROUND}V176C160 150 320 168 470 158S760 136 920 154S1230 132 1370 150S1540 146 1600 138V${GROUND}Z`),
    ...VILLAGE.flatMap(([x, h], i) => [part('bp-roof', `M${x} ${GROUND - 34}v${-h}l10 -9l10 9v${h}Z`), rect(`bp-window${i % 4 ? '' : ' late'}`, x + 7, GROUND - 34 - h + 4, 5, 5, 0.500)]),
    passing(), part('bp-viaduct', `M0 ${BRIDGE - 1}H1600V${GROUND + 6}H0Z${arches}`, { 'fill-rule': 'evenodd' }), part('bp-rail', `M0 ${BRIDGE - 1}H1600`),
    part('bp-meadow', `M0 ${GROUND - 1}C300 ${GROUND - 7} 700 ${GROUND + 3} 1000 ${GROUND - 2}S1450 ${GROUND - 5} 1600 ${GROUND}V260H0Z`),
    el('rect', { y: 62, width: 1600, height: 198, fill: 'url(#bp-calm)' }), el('rect', { class: 'bp-narrow', y: 62, width: 1600, height: 198, fill: 'url(#bp-calmer)' }),
    small(...far, ...rising(960, 270, 222, total % UNIT, done, fresh)));
}

// ---------- the rounds: the bus pulls out, drives to the next elf and brakes, and the elves skip about ----------
const between = ([a, b]) => a + Math.random() * (b - a);
const ease = (t) => t * t * (3 - 2 * t);
const DRIVE = [62, 80]; // px a second on average
const HALT = [2300, 4300]; // ms at an elf
const KNEEL = 1100; // ms: the bus goes down a little to let somebody on, and up again
// A box that was just drawn again does not count as hovered for a moment, so whoever was held then stays held.
const held = new Set();
let redrawn = 0;
function holds(sid, node, now) {
  if (node.matches(':hover, :focus-visible, :has(:focus-visible)')) held.add(sid);
  else if (now - redrawn > 150) held.delete(sid);
  return held.has(sid);
}
// Now and then Bus Prime pulls up beside its card, hops, and tosses a star out of its roof to the elf it is with. The words
// around it are in banter.js: `before` says whether Sasha could speak (if not it waits), `after` is called when the star lands.
const HOPS = 0.45; // how many stops come with it
const WARN = 2100; // ms from the words until it pulls up, enough to read them
const ARRIVE = 800;
const AIM = 1350; // ms after it began to pull up, the star leaves, at the top of the hop
const FLY = 700;
const WAVE = 900; // ms it stays to look
const LEAVE = 700;
const LAND = AIM + FLY;
const OVER = LAND + WAVE + LEAVE;
let words = { before: () => false, after: () => {} };
export const onStar = (tell) => { words = tell; };
const landed = new Set(); // sessions whose star has landed
const rounds = new Map(); // session -> { at, from, to, start, end, rest, sid: the elf it is with, shown, plan: it still has to hop, up: when that begins }, so a redraw finds the bus where it was
/** Ordinary orders go to the elf the bus is with: { wait, agent }, see banter.js. */
export const nextElf = (sid, after) => ({ wait: after, agent: rounds.get(sid)?.sid });
/** ms since Bus Prime began to pull up. Null when it is not there. */
function upFor(sid, now) {
  const r = rounds.get(sid);
  const ms = r?.sid ? now - r.up : -Infinity;
  return ms >= 0 && ms < OVER ? ms : null;
}
function visit(bus, now, passed) {
  const { sid, node, elves, low, high } = bus;
  if (still() || !bus.row) { rounds.delete(sid); return [0, 0]; }
  let r = rounds.get(sid);
  if (!r) rounds.set(sid, r = { at: [0, 0], from: [0, 0], to: [0, 0], start: 0, end: 0, rest: now + 900, sid: null, shown: [0, 0], plan: false, up: Infinity });
  if (holds(sid, node, now)) { r.start += passed; r.end += passed; r.rest += passed; r.up += passed; return r.shown; } // waits, so that it can be clicked
  const go = (x, y, who) => {
    const to = [x, Math.min(high, Math.max(low, y))];
    const end = now + Math.max(900, (Math.hypot(to[0] - r.at[0], to[1] - r.at[1]) / between(DRIVE)) * 1000);
    const plan = !!who && Math.random() < HOPS;
    Object.assign(r, { from: r.at, to, sid: who, start: now, end, plan, up: Infinity, rest: end + between(HALT) + (plan ? 1500 : 0) });
  };
  if (!elves.length) { if (r.to[0] || r.to[1]) go(0, 0, null); } // back to the depot
  else if (now >= r.rest || (r.sid && !elves.some((e) => e.sid === r.sid))) {
    const others = elves.filter((e) => e.sid !== r.sid);
    const next = others[Math.floor(Math.random() * others.length)] ?? elves[0];
    go(between([3, 11]), next.y + between([-6, 6]), next.sid);
  }
  if (r.plan && now >= r.end + 300 && now < r.rest && words.before(sid, r.sid)) {
    r.plan = false;
    r.up = now + WARN;
    r.rest = r.up + OVER + 2600; // stays for the answer
  }
  const t = Math.min(1, Math.max(0, (now - r.start) / (r.end - r.start || 1)));
  const way = Math.min(1, Math.abs(r.to[1] - r.from[1]) / 40);
  r.at = [r.from[0] + (r.to[0] - r.from[0]) * ease(t) - 13 * way * Math.sin(ease(t) * Math.PI), r.from[1] + (r.to[1] - r.from[1]) * ease(t)]; // out of the bay, along, and in again
  let [dx, dy] = [0, 0];
  if (t < 1) dy = 1.1 * Math.min(1, (now - r.start) / 300, (r.end - now) / 300) * Math.sin(now / 58); // bumps in the road
  else if (r.sid && now - r.end < KNEEL) {
    const into = (now - r.end) / KNEEL;
    dx = 3.5 * Math.exp(-into * 5) * Math.sin(into * 14); // brakes
    dy = 5 * Math.sin(Math.min(1, into) * Math.PI) ** 2;
  }
  const up = upFor(sid, now);
  if (up != null && up < ARRIVE) dx += 1.6 * Math.sin(up / 22) * (1 - up / ARRIVE); // everything rattles
  r.shown = [r.at[0] + dx, r.at[1] + dy];
  return r.shown;
}
// An elf skips along a small loop, turns, and stands for a moment to look at something. Follows from the clock.
function skip(now, sid) {
  const seed = pick(sid, 1000, 11);
  const lap = 5200 + seed * 1.6;
  const t = ((now + seed * 13) % lap) / lap;
  const run = ease(Math.min(1, t / 0.72)); // the rest of the lap it stands
  const q = run * 2 * Math.PI + seed;
  const hops = t < 0.72 ? Math.abs(Math.sin((t / 0.72) * 7 * Math.PI)) : 0;
  return [5.5 * (Math.cos(q) - Math.cos(seed)) * 0.8, 2.6 * (Math.sin(q) - Math.sin(seed)) - 4.6 * hops];
}
const joy = new Map(); // elf -> how much of its movement it makes: most, or all of it while the bus is there
function move(now, passed) {
  for (const s of stage) {
    if (s.boss) s.own = s.at = visit(s, now, passed);
    else {
      const here = s.lead && rounds.get(s.lead)?.sid === s.sid;
      const goal = !s.moves || still() || holds(s.sid, s.node.querySelector(':scope > .box'), now) ? 0 : here ? 1 : 0.75;
      const was = joy.get(s.sid) ?? goal;
      const share = was + Math.sign(goal - was) * Math.min(Math.abs(goal - was), passed / 400);
      joy.set(s.sid, share);
      s.own = share ? skip(now, s.sid).map((v) => v * share) : [0, 0];
      const caught = here && share ? (upFor(s.lead, now) ?? -1) - LAND : -1;
      if (caught >= 0) s.own = [s.own[0], s.own[1] - share * 13 * Math.exp(-caught / 420) * Math.abs(Math.sin(caught / 150))]; // jumps for joy
      s.at = s.parent ? [s.own[0] + s.parent.at[0], s.own[1] + s.parent.at[1]] : s.own; // agents of an agent move along with it
    }
    const [x, y] = s.own;
    s.node.style.translate = x || y ? `${x.toFixed(2)}px ${y.toFixed(2)}px` : '';
  }
  carryBubbles(stage);
}

// ---------- the roads: one from the bus to every elf, with a small yellow bus on its way to whoever is at work ----------
const LAP = [4200, 1800]; // ms from one small bus to the next on a road, and how much longer it can take
const ARRIVES = 0.76; // the share of a lap it drives; then it waits at the stop
let stage = []; // who moves: { node, sid, at: [x, y] }, parents first
let fans = []; // the roads from one box: { a, from, stacked, square, runs: [{ b, to, working, ... }], prime }
let running = false;
let before = 0;
const shuttle = () => group({ class: 'bp-shuttle' }, part('bp-beam', 'M11 -1L31 -7V6Z'), rect('bp-yellow', -11, -7, 22, 11.500, 2.500), ...[-8.500, -3, 2.500].map((x) => rect('bp-shuttle-glass', x, -5, 4.300, 4.200, 0.700)), part('bp-shuttle-glass', 'M8 -5H9.500C10.300 -5 10.600 -3 11 -.800H8Z'), circle('bp-shuttle-tyre', -6, 4.500, 2.600), circle('bp-shuttle-tyre', 6, 4.500, 2.600));
const post = () => group({ class: 'bp-post' }, line('bp-l-post', 'M0 3V-15', 1.800), circle('bp-post-sign', 0, -18, 5.300), rect('bp-post-bus', -2.700, -20.500, 5.400, 4.500, 1));
/** Draws the roads of every session on the board. Needs the board to be on the page, as it measures the boxes. */
export function drawRoads(live) {
  live.querySelectorAll('.bp-roads').forEach((s) => s.remove());
  stage = [];
  fans = [];
  if (!live.isConnected || document.documentElement.dataset.theme !== 'bus') return;
  for (const n of live.querySelectorAll('.box, .branch, .branch li')) { n.style.translate = ''; n.style.rotate = ''; } // measured at rest
  for (const tree of live.querySelectorAll('.tree')) {
    const session = tree.querySelector(':scope > .box.session');
    const o = tree.getBoundingClientRect();
    const r = session.getBoundingClientRect();
    const link = parseFloat(getComputedStyle(tree).getPropertyValue('--link-y')) || 34;
    const row = getComputedStyle(tree).flexDirection === 'row'; // where boxes are stacked (phones) nobody has room to move
    const bus = { node: session, sid: session.dataset.sid, boss: true, row, elves: [], low: Math.min(0, o.top - r.top), high: Math.max(0, o.bottom - r.bottom), at: [0, 0] };
    stage.push(bus);
    const known = new Map([[session, bus]]);
    const svg = el('svg', { class: 'bp-roads', width: Math.ceil(o.width), height: Math.ceil(o.height), 'aria-hidden': 'true' });
    for (const list of tree.querySelectorAll('.branch')) { // every box that has agents of its own, parents first
      const owner = list.parentElement.querySelector(':scope > .box');
      const boxes = [...list.querySelectorAll(':scope > li > .box.agent')];
      if (!owner || !boxes.length) continue;
      for (const box of boxes) {
        const working = box.classList.contains('working');
        const one = { node: box.parentElement, sid: box.dataset.sid, moves: row && working, lead: owner === session ? bus.sid : null, parent: owner === session ? null : known.get(owner), at: [0, 0] };
        known.set(box, one);
        stage.push(one);
        if (owner === session && working) bus.elves.push({ sid: one.sid, y: box.getBoundingClientRect().top - r.top });
      }
      svg.append(...roads(o, owner, boxes, link, known));
    }
    if (svg.childElementCount) tree.append(svg);
  }
  before = redrawn = Date.now();
  drive(before, 0);
  if (stage.length && !running && !still()) { running = true; requestAnimationFrame(frame); }
}
function roads(o, owner, boxes, link, known) {
  const from = owner.getBoundingClientRect();
  const rects = boxes.map((b) => b.getBoundingClientRect());
  const stacked = rects[0].left < from.right;
  const lead = owner.classList.contains('session');
  const a = stacked ? { x: Math.max(from.left - o.left + 8, rects[0].left - o.left - 20), y: from.bottom - o.top + 4 }
    : { x: from.right - o.left + 5, y: from.top - o.top + (lead ? from.height / 2 : link) };
  const fan = { a, from: known.get(owner), stacked, square: group({}, circle('bp-kerb-dot', 0, 0, lead ? 7.500 : 6), circle('bp-asphalt-dot', 0, 0, lead ? 6 : 4.500), circle('bp-green', 0, 0, lead ? 2.700 : 2)),
    runs: boxes.map((box, i) => {
      const working = box.classList.contains('working');
      const quiet = working ? '' : ' quiet';
      return { b: { x: rects[i].left - o.left - 5, y: rects[i].top - o.top + link }, to: known.get(box), working, seed: pick(box.dataset.sid, 1000, 11),
        layers: [line(`bp-kerb${quiet}`, 'M0 0', 10), line(`bp-asphalt${quiet}`, 'M0 0', 7.500), line(`bp-dashes${quiet}`, 'M0 0', 1.300)], post: post(), shuttle: working ? shuttle() : null };
    }) };
  fan.prime = lead && !stacked && fan.runs.some((run) => run.working) ? prime() : null;
  fans.push(fan);
  // Layer by layer, so that roads join where they meet: those in use on top, and the traffic over all of them.
  const order = fan.runs.toSorted((p, q) => p.working - q.working);
  const layers = [false, true].flatMap((busy) => [0, 1, 2].flatMap((k) => order.filter((run) => run.working === busy).map((run) => run.layers[k])));
  return [...layers, fan.square, ...order.map((run) => { run.post.classList.toggle('quiet', !run.working); return run.post; }), ...order.flatMap((run) => (run.shuttle ? [run.shuttle] : [])), ...(fan.prime ? [fan.prime.confetti, fan.prime.node, fan.prime.star] : [])];
}
/** Bus Prime from the front. Its parts are moved by hop(). */
function prime() {
  const hatch = group({}, rect('bp-chrome', -9, -2.600, 18, 2.600, 1)); // around its hinge on the left
  const body = group({}, group({ transform: 'scale(1.300) translate(0 -26)' }, line('bp-l-chrome', 'M-14 -5V-12M14 -5V-12', 2.200), part('bp-night', 'M-19 1V-4C-19 -8 -16 -9.500 -12 -9.500H12C16 -9.500 19 -8 19 -4V1Z'), ...front(),
    ...[-1, 1].flatMap((side) => [line('bp-l-night', `M${side * 18} 2H${side * 22}V6`, 1.500), rect('bp-night', side * 22 - 2, 5, 4, 7, 1.500)])));
  const wheels = group({}, rect('bp-tyre', -22, -6, 9, 11, 2.500), rect('bp-tyre', 13, -6, 9, 11, 2.500));
  body.append(hatch);
  return { node: group({ class: 'bp-prime' }, wheels, body), body, wheels, hatch, star: group({ class: 'bp-gift' }, star('bp-shine', 0, 0, 15), star('bp-yellow', 0, 0, 10)), confetti: group({}, ...['bp-yellow', 'bp-red', 'bp-blue', 'bp-green'].map((c) => part(c, 'M0 0'))) };
}
const back = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; // a little too far, and back
/** Bus Prime at this moment: pulls up, ducks, hops, tosses a star that bursts over the elf, rocks for joy and drives off. */
function hop(p, sid, a, runs, ends, now) {
  const i = runs.findIndex((run) => run.to.sid === rounds.get(sid)?.sid);
  const ms = i < 0 ? null : upFor(sid, now);
  for (const n of [p.node, p.star, p.confetti]) n.style.display = ms == null ? 'none' : '';
  if (ms == null) { landed.delete(sid); return; }
  const leaving = Math.max(0, (ms - LAND - WAVE) / LEAVE);
  const size = leaving ? 1 - ease(leaving) : Math.max(0, back(Math.min(1, ms / 450)));
  const [x, y] = [a.x + 27, a.y + 34];
  const duck = Math.sin(Math.PI * Math.min(1, Math.max(0, (ms - ARRIVE) / (AIM - 170 - ARRIVE)))); // down on its springs
  const air = Math.sin(Math.PI * Math.min(1, Math.max(0, (ms - AIM + 170) / 400))); // and up
  const thud = ms > AIM + 230 ? Math.exp((AIM + 230 - ms) / 130) * Math.sin((ms - AIM - 230) / 45) : 0;
  const joy = ms > LAND && !leaving ? 5 * Math.sin((ms - LAND) / 75) * (1 - (ms - LAND) / WAVE) : 0;
  const flat = 1 - 0.18 * duck + 0.1 * air - 0.12 * thud;
  p.node.setAttribute('transform', `translate(${f1(x)} ${f1(y - 17 * air)}) scale(${size.toFixed(3)})`);
  p.body.setAttribute('transform', `rotate(${f1(joy)}) scale(${(2 - flat).toFixed(3)} ${flat.toFixed(3)})`);
  p.wheels.setAttribute('transform', `translate(0 ${f1(3 * air)})`);
  const open = Math.min(1, Math.max(0, (ms - AIM + 350) / 200)) * (1 - Math.min(1, Math.max(0, (ms - LAND) / 250)));
  p.hatch.setAttribute('transform', `translate(0 -45.500) rotate(${f1(-115 * open)} -9 0)`);
  const goal = [ends[i].x + 38, ends[i].y - 4];
  const roof = [x, y - 64];
  const t = Math.min(1, Math.max(0, (ms - AIM) / FLY));
  const peep = Math.min(1, Math.max(0, (ms - AIM + 200) / 200)); // out of the roof
  p.star.style.opacity = !peep || ms >= LAND ? 0 : 1;
  p.star.setAttribute('transform', `translate(${f1(roof[0] + (goal[0] - roof[0]) * t)} ${f1(roof[1] + (goal[1] - roof[1]) * t - 40 * 4 * t * (1 - t))}) rotate(${f1((ms / 2.4) % 360)}) scale(${peep.toFixed(2)})`);
  const s = Math.min(1, (ms - LAND) / 1100);
  p.confetti.style.opacity = s >= 0 ? (1 - s ** 2).toFixed(2) : 0;
  if (s >= 0) [...p.confetti.children].forEach((c, k) => c.setAttribute('d', Array.from({ length: 6 }, (_, n) => { // paper, turning as it comes down
    const q = (n * 4 + k) * 0.262 * 1.03;
    const far = (22 + 9 * ((n + k) % 3)) * (1 - (1 - s) ** 3);
    const w = 2.8 * Math.abs(Math.cos(ms / 110 + n + k)) + 0.4;
    return `M${f1(goal[0] + far * Math.cos(q) - w)} ${f1(goal[1] + far * Math.sin(q) - 2 + 24 * s * s)}h${f1(2 * w)}v4h${f1(-2 * w)}Z`;
  }).join('')));
  if (s >= 0 && !landed.has(sid)) { landed.add(sid); words.after(sid, runs[i].to.sid); }
}
/** Puts everybody and the traffic where they belong at this moment. */
function drive(now, passed) {
  move(now, passed);
  for (const { a, from, stacked, square, runs, prime: p } of fans) {
    const start = { x: a.x + from.at[0], y: a.y + from.at[1] };
    const ends = runs.map(({ b, to }) => ({ x: b.x + to.at[0], y: b.y + to.at[1] }));
    const reach = Math.max(1, ...ends.map((b) => Math.abs(b.y - start.y)));
    square.setAttribute('transform', `translate(${f1(start.x)} ${f1(start.y)})`);
    if (p) hop(p, from.sid, start, runs, ends, now);
    runs.forEach((run, i) => {
      const pts = course(start, ends[i], 0.6 - 0.3 * (Math.abs(ends[i].y - start.y) / reach), stacked);
      const d = `M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}`;
      for (const l of run.layers) l.setAttribute('d', d);
      run.post.setAttribute('transform', `translate(${f1(ends[i].x - 3)} ${f1(ends[i].y - 5)})`);
      if (!run.shuttle) return;
      const lap = LAP[0] + (run.seed / 1000) * LAP[1];
      const t = still() ? 0.4 : ((now + run.seed * 7) % lap) / lap;
      const length = lengthOf(pts);
      const share = ease(Math.min(1, t / ARRIVES)) * Math.max(0.1, 1 - 14 / length); // stops just before the box
      const [x, y] = pointAt(pts, share);
      const [q, r] = [pointAt(pts, Math.max(0, share - 5 / length)), pointAt(pts, Math.min(1, share + 5 / length))];
      const waits = t > ARRIVES ? Math.abs(Math.sin(((t - ARRIVES) / (1 - ARRIVES)) * 2 * Math.PI)) * 1.6 : 0; // somebody jumps on
      run.shuttle.setAttribute('transform', `translate(${f1(x)} ${f1(y - 2.5 + waits)}) rotate(${f1((Math.atan2(r[1] - q[1], r[0] - q[0]) * 180) / Math.PI)}) scale(.9)`);
      run.shuttle.style.opacity = Math.max(0, Math.min(1, t / 0.07, (1 - t) / 0.05)).toFixed(2);
    });
  }
}
function frame() {
  if (!stage.length || !stage[0].node.isConnected || document.documentElement.dataset.theme !== 'bus' || still()) { running = false; return; }
  const now = Date.now();
  drive(now, Math.min(1000, now - before));
  before = now;
  requestAnimationFrame(frame);
}

export const bus = {
  figure, mark, ornament, mini, scene, unit: UNIT, lead: true, label: 'The night line', counting: 'Warming up the engine',
  count: (n) => `${n.toLocaleString('en')} km driven`, finished: (n) => `${n} ${n === 1 ? 'stop' : 'stops'} on the map`,
  rule: `One kilometre for every 50k tokens, ${UNIT} kilometres to the next stop.`,
};
