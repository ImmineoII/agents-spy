// Artwork for the Orio look: the night sky around Orion. The sessions are stars of that constellation, their agents are the planets,
// and the tokens a project uses build things to explore space with. New class names start with or-, as all stylesheets are loaded.
import { LAYOUTS, el, gradient, placeOf, standing, turn, widthOf } from '/egypt.js';
import { carryBubbles, f1, group, lengthOf, part, pick, pointAt, still } from '/orchestra.js';

const UNIT = 42; // stars for one discovery
const circle = (cls, cx, cy, r) => el('circle', { class: cls, cx, cy, r });
const oval = (cls, cx, cy, rx, ry, turned = 0) => el('ellipse', { class: cls, cx, cy, rx, ry, ...(turned && { transform: `rotate(${turned} ${cx} ${cy})` }) });
const rect = (cls, x, y, width, height, rx = 0) => el('rect', { class: cls, x, y, width, height, rx });
const line = (cls, d, width) => part(`or-line ${cls}`, d, { 'stroke-width': width });
const since = (ms, shift = 0) => `animation-delay: -${Math.round((Date.now() + shift) % ms)}ms`; // where an animation is by now, as everything is drawn again and again
/** A star with n points, the first one straight up. */
function star(cx, cy, n, far, near, turned = 0) {
  const at = (i) => { const a = (i * Math.PI) / n + (turned * Math.PI) / 180; const r = i % 2 ? near : far; return `${(cx + r * Math.sin(a)).toFixed(2)} ${(cy - r * Math.cos(a)).toFixed(2)}`; };
  return `M${Array.from({ length: n * 2 }, (_, i) => at(i)).join('L')}Z`;
}
let clips = 0;
/** What is drawn on a disc, and nothing outside it. */
function disc(cls, x, y, r, ...marks) {
  const id = `or-disc-${++clips}`;
  return [el('clipPath', { id }, el('circle', { cx: x, cy: y, r })), circle(cls, x, y, r), group({ 'clip-path': `url(#${id})` }, ...marks)];
}

// ---------- stars and planets, printed like old travel posters ----------
// Flat shapes, a hard shadow and grain, no outlines and no faces. Everything is drawn around C, with the light from the left, where the star is.
const C = 22;
const ORBIT = 18;
const wedges = (n, near, far, half, shift = 0) => Array.from({ length: n }, (_, i) => {
  const at = (r, a) => { const t = ((i + shift + a) * Math.PI * 2) / n; return `${(C + r * Math.sin(t)).toFixed(2)} ${(C - r * Math.cos(t)).toFixed(2)}`; };
  return `M${at(near, -half)}L${at(far, -half)}L${at(far, half)}L${at(near, half)}Z`;
}).join('');
const blades = (n, near, far) => Array.from({ length: n }, (_, i) => {
  const at = (r, a) => { const t = ((i + a) * Math.PI * 2) / n; return `${(C + r * Math.sin(t)).toFixed(2)} ${(C - r * Math.cos(t)).toFixed(2)}`; };
  return `M${at(near, 0)}Q${at(far * 0.8, 0.1)} ${at(far, 0.85)}Q${at(far * 0.72, 0.8)} ${at(near, 0.8)}Z`;
}).join('');
/** Grain: the same dots every time, as one line of round points. `place` turns two random numbers into a spot. */
function grain(n, place) {
  let seed = 7;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: n }, () => `M${place(next(), next()).map((v) => v.toFixed(2)).join(' ')}h0`).join('');
}
const RIM = grain(90, (u, v) => { const [a, r] = [u * Math.PI * 2, 13 - 6 * v * v]; return [C + r * Math.sin(a), C - r * Math.cos(a)]; });
// The four stars: rays of a shape of their own, which turn slowly while the star works, around rings of light. No planet has rays.
const sun = (name, sizes, ...rays) => [group({ class: 'or-rays' }, ...rays.map((d, i) => part(`or-${name}-${i ? 'c' : 'd'}`, d))), ...sizes.map((r, i) => circle(`or-${name}-${'cba'[i]}`, C, C, r)), line(`or-grain or-${name}-g`, RIM, 0.6)];
const STARS = [
  () => sun('betel', [14.5, 11, 7.2], wedges(14, 13, 21.6, 0.24)), // Betelgeuse, the red giant: broad beams
  () => sun('rigel', [11, 8.5, 5.5], star(C, C, 8, 17.5, 8, 22.5), star(C, C, 4, 22, 6)), // Rigel, sharp and blue
  () => sun('bella', [12, 9, 5.8], wedges(28, 13.5, 21.5, 0.13), wedges(28, 13.5, 17.5, 0.13, 0.5)), // Bellatrix: a crown of fine rays
  () => sun('saiph', [11.5, 9, 5.8], blades(9, 10, 21.8)), // Saiph: a violet whirl
];
const ring = (cls, rx, ry, turned, front, width = 2.6) => part(`or-line ${cls}`, `M${C - rx} ${C}A${rx} ${ry} 0 0 ${front ? 0 : 1} ${C + rx} ${C}`, { 'stroke-width': width, transform: `rotate(${turned} ${C} ${C})` });
const crater = (x, y, r) => [circle('or-crater', x, y, r), part('or-crater-lit', `M${x - r} ${y}A${r} ${r} 0 0 0 ${x + r} ${y}A${r} ${r * 0.7} 0 0 1 ${x - r} ${y}Z`)];
// The twelve planets, each with a companion of its own that goes round it while it works: { cls, r, marks, back, front, mate (around 0 0) }.
const PLANETS = [
  { cls: 'or-mercury', r: 10.5, marks: () => [...crater(17, 18, 2.6), ...crater(23, 26.5, 3), ...crater(24.5, 15.5, 1.7), ...crater(15.5, 25.5, 1.5)], // Mercury and a probe
    mate: () => [rect('or-panel', -4.2, -1.3, 3, 2.6), rect('or-panel', 1.2, -1.3, 3, 2.6), rect('or-gold', -1.2, -1.8, 2.4, 3.6)] },
  { cls: 'or-venus', r: 13, marks: () => [part('or-venus-b', 'M8 14C15 10 22 18 36 12V17C24 22 16 15 8 19ZM8 25C16 21 24 29 36 24V29C24 33 16 27 8 30Z'), line('or-l-venus', 'M10 21.5C17 18.5 24 24.5 33 20.5', 1.2)], // Venus and a balloon
    mate: () => [circle('or-crest', 0, -1.2, 2.8), part('or-paper', 'M-.9 -3.9H.9V1.4H-.9Z'), rect('or-wood', -1, 2.4, 2, 1.6)] },
  { cls: 'or-earth', r: 13, marks: () => [part('or-land', 'M12 12C17 8 24 10 22 15C20 18 17 17 15.5 21C11 21 9 16 12 12ZM23 23C28 21 32 25 29 30C26 34 23 31 22 28Z'), line('or-l-paper', 'M8 17.5H15M21 19.5H33M15 29H22.5', 1.5)], // Earth and a space station
    mate: () => [rect('or-steel', -4, -.6, 8, 1.2), rect('or-panel', -4, -3, 1.9, 6), rect('or-panel', 2.1, -3, 1.9, 6), circle('or-white', 0, 0, 1.5)] },
  { cls: 'or-mars', r: 12.5, marks: () => [part('or-rust', 'M8 25C13 21 18 27 24 24S32 22 36 25V31C28 29 20 33 8 30Z'), part('or-paper', 'M14 8H30V11C27 13.5 24 11.5 22 13C19.5 11.5 16 13 14 10.5Z'), circle('or-rust', 17, 19, 2)], // Mars and its two small moons
    mate: () => [circle('or-dust', -1, -.6, 2.3), circle('or-stone-deep', 3, 2, 1.3)] },
  { cls: 'or-jupiter', r: 14.5, marks: () => [part('or-band', 'M6 12C14 10.5 28 14 38 12V16C28 18 14 14.5 6 16ZM6 24C16 22 26 26 38 24V29.5C26 31 16 27.5 6 29.5Z'), part('or-band-pale', 'M6 18.5C16 17.5 26 20 38 18.5V20.5C26 22 16 19.5 6 20.5ZM6 32H38V34H6Z'), oval('or-spot', 17.5, 27, 3.6, 2.2)], // Jupiter and a row of moons
    mate: () => [circle('or-lit', -2.6, 1.6, 1.3), circle('or-paper', 0, -.4, 1.7), circle('or-mercury', 3, -1.6, 1.3)] },
  { cls: 'or-saturn', r: 9.5, back: () => [ring('or-l-ring', 17.5, 5, -18), ring('or-l-ring-in', 13.8, 3.6, -18, false, 1.4)], front: () => [ring('or-l-ring', 17.5, 5, -18, true), ring('or-l-ring-in', 13.8, 3.6, -18, true, 1.4)], marks: () => [part('or-saturn-band', 'M10 16.5H34V19H10ZM10 25.5H34V28.5H10Z')], // Saturn and a probe with a dish
    mate: () => [part('or-white', 'M-3.6 -1.6A3.6 3.6 0 0 0 2 2.6Z'), line('or-l-steel', 'M-.8 .6L-2.6 3.2M0 0L2.8 -2.8', 1)] },
  { cls: 'or-uranus', r: 11.5, back: () => [ring('or-l-thin', 16.5, 4.6, 76, false, 1.5)], front: () => [ring('or-l-thin', 16.5, 4.6, 76, true, 1.5)], marks: () => [part('or-shine', 'M10 10H19C15 16 15 28 19 34H10Z'), part('or-uranus-b', 'M25 10H34V34H25C28 28 28 16 25 10Z')], // Uranus, lying on its side, and an icy moon
    mate: () => [circle('or-frost', 0, 0, 2.7), part('or-sky', 'M.4 -2.7A2.7 2.7 0 0 1 .4 2.7A4 4 0 0 0 .4 -2.7Z')] },
  { cls: 'or-neptune', r: 13, marks: () => [part('or-neptune-b', 'M8 27C16 23 26 31 36 26V36H8Z'), oval('or-storm', 18, 21, 4, 2.4, -10), line('or-l-frost', 'M12 15.5C16 14 20 16.5 25 14.5M20 25.5H27M13 18H15', 1.3)], // Neptune and a comet
    mate: () => [part('or-frost', 'M-3.4 0A1.9 1.9 0 0 1 -.6 -1.5L5 -2.6L1.4 -.4L5.6 .8L.6 1.2L3 3.2L-1.4 1.9A1.9 1.9 0 0 1 -3.4 0Z')] },
  { cls: 'or-pluto', r: 9.5, marks: () => [part('or-heart', 'M20.5 31C14.5 27 14 22 17 21C19 20.5 20.5 22 20.7 23.5C21.5 21.5 24 20.5 25.5 22C27.5 24.5 24.5 28.5 20.5 31Z'), part('or-pluto-b', 'M12 12H32V16.5C26 19 19 14 12 17.5Z')], // Pluto and Charon, almost as big
    mate: () => [circle('or-stone', 0, 0, 3.6), part('or-stone-deep', 'M.6 -3.6A3.6 3.6 0 0 1 .6 3.6A5 5 0 0 0 .6 -3.6Z')] },
  { cls: 'or-moon', r: 12, marks: () => [part('or-moon-dark', 'M13 15C16 11.5 22 13 21 17C20 20.5 15 20 15 23C12.5 23 11 18 13 15ZM21 27C24 24.5 28 27 26 30.5C23.5 32.5 20 30 21 27Z'), circle('or-moon-dark', 26, 18, 1.8), circle('or-moon-dark', 15.5, 28, 1.3)], // the Moon and a rocket
    mate: () => group({ transform: 'rotate(35)' }, part('or-crest', 'M-2.6 3.6V.8L0 -1L2.6 .8V3.6Z'), part('or-white', 'M-1.5 3V-1.5C-1.5 -3 -.8 -4.2 0 -4.8C.8 -4.2 1.5 -3 1.5 -1.5V3Z'), circle('or-panel', 0, -1, .8)) },
  { cls: 'or-lava', r: 12.5, marks: () => [part('or-lava-b', 'M8 26L15 23L21 27L28 23L36 27V36H8Z'), line('or-l-lava', 'M9 17L14 15L17.5 18L23 13L27 16L35 13M17.5 18L16.5 23.5L21 27L20 34M21 27L28 23.5L33 26', 1.7)], // a world of lava and a glowing rock
    mate: () => [part('or-lava-drop', star(0, 0, 7, 3.6, 2.4)), circle('or-lit', -.3, .2, 1.4)] },
  { cls: 'or-jungle', r: 12, marks: () => [part('or-moss', 'M8 13C14 9 19 15 25 12S32 13 36 11V8H8ZM10 26C15 22 20 28 25 25.5S32 26 36 24V36H10Z'), part('or-pond', 'M13 20C17 17.5 23 18.5 25 20.5C22 22.5 16 23 13 20Z')], // a green world and somebody who dropped by
    mate: () => [part('or-dome', 'M-2 0A2 2.2 0 0 1 2 0Z'), oval('or-steel', 0, .6, 4.2, 1.5), circle('or-crest', -2, .7, .5), circle('or-crest', 2, .7, .5)] },
];
/** The night side of a disc, and the grain where it begins: a thin crescent stays lit when `late`. */
function night(r, late) {
  const [x, k] = late ? [C, 1.3] : [C + 0.2 * r, 1.35];
  const edge = (dy) => { const bend = Math.sqrt((k * r) ** 2 - dy * dy) - Math.sqrt((k * r) ** 2 - r * r); return late ? x - bend : x + bend; };
  const dots = grain(late ? 26 : 60, (u, v) => { const dy = (u * 2 - 1) * r * 0.98; return [edge(dy) - v * v * r * (late ? 0.35 : 0.75), C + dy]; });
  return [part(late ? 'or-late' : 'or-dusk', `M${x} ${C - r}A${k * r} ${k * r} 0 0 ${late ? 0 : 1} ${x} ${C + r}H${C + r + 1}V${C - r}Z`), line('or-grain', dots, 0.6)];
}
function planet(state, look) {
  const { cls, r, marks, back, front, mate } = PLANETS[look % PLANETS.length];
  const path = `M${C + ORBIT} ${C}A${ORBIT} ${ORBIT} 0 1 1 ${C - ORBIT} ${C}A${ORBIT} ${ORBIT} 0 1 1 ${C + ORBIT} ${C}`;
  return [
    ...(state === 'working' ? [line('or-l-orbit', path, 0.7)] : state === 'done' ? [line('or-l-halo', path, 4.5), line('or-l-light', path, 1.5)] : []),
    group({ transform: `translate(${C} ${C}) scale(1.12) translate(${-C} ${-C})` }, ...(back?.() ?? []), ...disc(cls, C, C, r, ...marks(), ...(state === 'done' ? [] : night(r, state === 'quiet'))), ...(front?.() ?? [])),
    ...(state === 'working' ? [group({ class: 'or-lap' }, group({ transform: `translate(${C - ORBIT * 0.8} ${C - ORBIT * 0.6}) scale(1.35)` }, ...[mate()].flat()))] : state === 'done' ? [part('or-gold', star(C - ORBIT * 0.72, C - ORBIT * 0.7, 4, 6, 1.8))] : []),
  ];
}
function figure(role, state, look = 0) {
  const bust = (cls, ...kids) => el('svg', { viewBox: '0 0 44 44', class: `bust ${cls}`, 'aria-hidden': 'true' }, ...kids);
  // A world that broke apart.
  if (state === 'failed') return bust('or-out', part('or-ash', 'M19 7C11 8 6 15 7 23L13 21L17 25L22 19L18 14Z'), part('or-ash', 'M25 5C33 6 38 12 38.5 19L31 23L26 18L22 13.5Z'), part('or-ash or-ash-deep', 'M37.5 25C36 33 30 38 22 38.5L24 31L21 27L26 23L31 27.5Z'), part('or-ash or-ash-deep', 'M8 27.5C9.5 33 13 36.5 18 38L20 31.5L16.5 28L12.5 25Z'), circle('or-lava-drop', 22, 22.5, 2.3), ...[[5, 11, 1.4], [40, 31, 1.6], [34, 39, 1.1], [7, 36, 1]].map(([x, y, r]) => circle('or-ash', x, y, r)));
  if (role === 'boss') return bust('or-star', ...STARS[look % STARS.length]());
  return bust('or-planet', ...planet(['done', 'quiet'].includes(state) ? state : 'working', look));
}

// ---------- status ----------
const icon = (box, cls, ...kids) => el('svg', { viewBox: box, class: `mark ${cls}`, 'aria-hidden': 'true' }, ...kids);
const mark = (state) => ({
  // A supernova.
  failed: () => icon('0 0 24 24', 'or-nova', part('or-burst', star(12, 12, 9, 11, 5.5)), circle('or-core', 12, 12, 3)),
  // A planet with its moon going round.
  working: () => icon('0 0 24 24', 'or-orbit', circle('or-globe', 12, 12, 4.5), part('or-path', 'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12'), group({ class: 'or-round' }, circle('or-globe', 22, 12, 2.6))),
  // A beacon, blinking.
  needs: () => icon('0 0 26 24', 'or-beacon', part('or-post', 'M9 12H17L18.5 22H7.5Z'), circle('or-lamp', 13, 8, 4), part('or-beam', 'M6 8H1.5M20 8H24.5M7.5 2.5L4.5 .5M18.5 2.5L21.5 .5')),
  // A crescent moon: all quiet, over to you.
  idle: () => icon('0 0 22 24', 'or-crescent', part('or-sickle', 'M14 2.5C8 3 3.5 7.5 3.5 13C3.5 18.5 8 22.5 13 22.5C16 22.5 18.5 21 20 19C13.5 19.5 9.5 9.5 14 2.5Z'), part('or-spark', star(17.5, 8, 4, 3.5, 1.2)))
})[state]?.();
// The ornament in the header line: the three stars of the belt.
const ornament = () => el('svg', { viewBox: '0 0 120 20', class: 'winged or-belt', 'aria-hidden': 'true' },
  part('or-thread', 'M14 10H38M52 10H53M67 10H68M82 10H106'), ...[45, 60, 75].map((x, i) => part('or-gem', star(x, 10, 4, i === 1 ? 9.5 : 8, 2.3))), ...[8, 112].map((x) => part('or-gem', star(x, 10, 4, 4, 1.3))));

// ---------- discoveries ----------
// Each one is drawn on 100 units of width, from the ground (0) up to about -60.
const foot = (x, w) => [part('or-dark', `M${x - w / 2} 0L${x - w / 4} -7H${x + w / 4}L${x + w / 2} 0Z`)];
const porthole = (x, y, r) => [circle('or-steel-deep', x, y, r + 1.3), circle('or-lit', x, y, r)];
const wheel = (x) => [circle('or-ink', x, -8, 8), circle('or-steel', x, -8, 4.5), circle('or-ink', x, -8, 1.5)];
const DISCOVERIES = [
  { // Saturn, on a stand
    plan: 'M34 0L41 -8L36 -13C24 -10 6 -10 3 -17C2 -23 12 -30 25 -36C27 -50 38 -60 52 -60C62 -60 70 -55 74 -47C88 -50 97 -48 97 -43C96 -35 86 -29 77 -24C74 -17 68 -12 60 -9L66 0Z',
    draw: () => [...foot(50, 34), group({ transform: 'rotate(-16 50 -33)' }, line('or-l-ring', 'M3 -33A47 12 0 0 1 97 -33', 6)), circle('or-saturn', 50, -33, 26.5), part('or-saturn-band', 'M27 -46H73L75.5 -40H24.5ZM24.5 -26H75.5L73 -20H27Z'), part('or-shade', 'M58 -58A26.5 26.5 0 0 1 58 -8C70 -18 70 -48 58 -58Z'), group({ transform: 'rotate(-16 50 -33)' }, line('or-l-ring', 'M3 -33A47 12 0 0 0 97 -33', 6), line('or-l-gold', 'M6 -30A47 12 0 0 0 94 -30', 1))],
  },
  { // a rocket with two boosters
    plan: 'M20 0V-6H26L30 -14V-38C30 -43 34 -46 37 -46V-48C38 -56 44 -63 50 -65C56 -63 62 -56 63 -48V-46C66 -46 70 -43 70 -38V-14L74 -6H80V0Z',
    draw: () => [rect('or-dark', 20, -6, 60, 6, 1), part('or-crest', 'M37 -26L26 -8H37ZM63 -26L74 -8H63Z'), rect('or-paper', 30, -40, 8, 34, 3.5), rect('or-paper', 62, -40, 8, 34, 3.5), part('or-crest', 'M30 -36C30 -43 34 -46 38 -46V-36ZM62 -36V-46C66 -46 70 -43 70 -36Z'), part('or-white', 'M37 -6V-46C38 -56 44 -63 50 -65C56 -63 62 -56 63 -46V-6Z'), part('or-crest', 'M39 -54C42 -60 46 -63.5 50 -65C54 -63.5 58 -60 61 -54Z'), ...porthole(50, -43, 4.5), ...porthole(50, -29, 3), rect('or-crest', 37, -19, 26, 4), part('or-shade', 'M55 -62C60 -58 63 -52 63 -46V-6H55Z')],
  },
  { // an observatory
    plan: 'M12 0V-26H9V-31H14C15 -45 24 -55 38 -59L58 -64L62 -57C76 -54 85 -44 86 -31H91V-26H88V0Z',
    draw: () => [rect('or-paper', 12, -27, 76, 27), rect('or-shade', 70, -27, 18, 27), part('or-steel-deep', 'M44 -45L56 -65L66 -60L58 -40Z'), part('or-steel', 'M14 -31C15 -48 30 -58 50 -58S85 -48 86 -31Z'), part('or-night', 'M44 -31C42 -42 44 -52 50 -58C58 -58 62 -57 64 -56C58 -50 56 -40 57 -31Z'), part('or-gold', 'M47 -38L56.5 -65L66 -61.5L54.5 -36Z'), rect('or-steel-deep', 9, -31, 82, 5, 1), rect('or-lit', 43, -15, 14, 15, 1), ...[20, 30, 64, 74].map((x) => rect('or-lit', x, -20, 6, 7, 1))],
  },
  { // the lander
    plan: 'M4 0V-3L16 -10L24 -24H22V-32L30 -38V-52L38 -58H62L70 -52V-38L78 -32V-24H76L84 -10L96 -3V0Z',
    draw: () => [line('or-l-steel', 'M30 -22L12 -3M70 -22L88 -3M36 -18L12 -3M64 -18L88 -3', 2.5), rect('or-steel-deep', 4, -3, 17, 3, 1), rect('or-steel-deep', 79, -3, 17, 3, 1), part('or-dark', 'M43 -14H57L62 -4H38Z'), part('or-gold', 'M22 -32H78L74 -14H26Z'), line('or-l-deep', 'M36 -32L38 -14M50 -32V-14M64 -32L62 -14', 1), part('or-steel', 'M30 -32V-52L38 -58H62L70 -52V-32Z'), part('or-shade', 'M60 -58H62L70 -52V-32H60Z'), part('or-night', 'M36 -50L46 -47V-40L36 -42ZM64 -50L54 -47V-40L64 -42Z'), rect('or-dark', 45, -38, 10, 6, 1), line('or-l-steel', 'M50 -58V-63M45 -63H55', 1.5)],
  },
  { // a rover
    plan: 'M4 -8C4 -14 9 -17 13 -16L20 -28V-34H54V-50H49V-60H69V-50H61V-34H84V-28L88 -16C93 -17 97 -13 97 -8C97 3 82 3 80 -5H72C70 3 56 3 54 -5H45C43 3 29 3 27 -5H20C18 3 4 3 4 -8Z',
    draw: () => [line('or-l-steel', 'M12 -8L30 -20L62 -20M36 -8L46 -20M63 -8L56 -20M88 -8L70 -20', 3), rect('or-white', 20, -30, 64, 13, 2), rect('or-panel', 18, -35, 46, 5, 1), line('or-l-sky', 'M27 -35V-30M36 -35V-30M45 -35V-30M54 -35V-30', 0.8), line('or-l-steel', 'M57.5 -30V-50', 3), rect('or-steel', 49, -60, 20, 11, 2), circle('or-night', 55, -54.5, 3), circle('or-night', 63.5, -54.5, 3), circle('or-white', 56, -55.5, 1), circle('or-white', 64.5, -55.5, 1), line('or-l-steel', 'M84 -25L93 -31L97 -24', 2), rect('or-crest', 72, -26, 7, 5, 1), ...[12, 36, 63, 88].flatMap(wheel)],
  },
  { // the big dish
    plan: 'M28 0L42 -20C26 -22 12 -36 10 -56L16 -60L40 -50L48 -62L53 -60L52 -45L82 -34L80 -28C74 -20 65 -17 58 -18L72 0Z',
    draw: () => [part('or-steel-deep', 'M28 0L46 -28H54L72 0H64L50 -20L36 0Z'), line('or-l-steel', 'M36 -9H64', 2), part('or-paper', 'M10 -56C12 -30 38 -10 66 -18C73 -20 79 -25 82 -31Z'), part('or-white', 'M10 -56L16 -60C36 -58 74 -43 84 -34L82 -30C60 -34 28 -46 10 -56Z'), line('or-l-steel', 'M30 -50L50 -60M66 -39L50 -60', 1.5), circle('or-crest', 50, -60, 3), line('or-l-cloud', 'M22 -44C30 -34 44 -26 62 -25', 1)],
  },
  { // a telescope on a tripod
    plan: 'M22 0L44 -29L28.8 -22.4L28.7 -25.1L14.9 -19.2L11.8 -26.6L25.6 -32.5L23.7 -34.4L60.5 -50L59.4 -52.8L81.9 -62.3L89.3 -44.8L66.8 -35.3L65.6 -38L55 -33.5L78 0H70L52 -26V0H47V-26L30 0Z',
    draw: () => [line('or-l-wood', 'M50 -32L26 -1M50 -32L74 -1M49.5 -32V-1', 4), line('or-l-steel', 'M36 -13H64', 1.5), circle('or-steel-deep', 50, -33, 5), group({ transform: 'rotate(-23 50 -39)' }, rect('or-brass', 24, -45, 44, 13, 2), rect('or-brass', 64, -48, 24, 19, 2), rect('or-deep', 64, -48, 3, 19), rect('or-deep', 85, -48, 3.5, 19, 1), rect('or-dark', 10, -42.5, 15, 8, 2), rect('or-deep', 30, -45, 3, 13), rect('or-shade', 24, -37, 61, 5))],
  },
  { // visitors
    plan: 'M22 0L34 -22C16 -24 4 -29 4 -34C4 -40 14 -44 28 -46C30 -56 38 -62 50 -62S70 -56 72 -46C86 -44 96 -40 96 -34C96 -29 84 -24 66 -22L78 0Z',
    draw: () => [part('or-beam-green', 'M36 -24H64L78 0H22Z'), oval('or-ink', 50, -3.5, 7, 2.5), part('or-cow', 'M42 -13H56C59 -13 60 -10 58 -9V-4H55V-8H46V-4H43V-9L38 -10L39 -14Z'), part('or-dome', 'M28 -44C30 -56 38 -62 50 -62S70 -56 72 -44Z'), circle('or-alien', 50, -48, 6), oval('or-ink', 47.5, -48.5, 1.5, 2.2, 20), oval('or-ink', 52.5, -48.5, 1.5, 2.2, -20), oval('or-steel', 50, -34, 46, 11), oval('or-steel-deep', 50, -29, 34, 7), part('or-steel', 'M4 -34C4 -46 96 -46 96 -34C80 -28 20 -28 4 -34Z'), ...[14, 32, 50, 68, 86].map((x, i) => circle(i % 2 ? 'or-crest' : 'or-lit', x, -35 + (i === 0 || i === 4 ? 0 : i === 2 ? 3 : 2), 2.5))],
  },
  { // a base with three domes
    plan: 'M4 0C4 -16 12 -24 24 -26C28 -46 38 -56 52 -56C54 -56 55 -62 56 -64H58V-55C70 -52 76 -44 78 -30C90 -28 96 -18 96 0Z',
    draw: () => [line('or-l-steel', 'M57 -54V-64', 1.5), circle('or-crest', 57, -64, 1.8), part('or-paper', 'M4 0C4 -18 13 -27 25 -27S46 -18 46 0ZM60 0C60 -21 68 -31 79 -31S96 -21 96 0Z'), part('or-white', 'M26 0C26 -40 36 -56 52 -56S78 -40 78 0Z'), part('or-shade', 'M60 -54C72 -50 78 -34 78 0H66C68 -24 66 -44 60 -54Z'), line('or-l-cloud', 'M30 -30H74M27 -14H77M52 -56V-15', 1), rect('or-dark', 43, -15, 18, 15, 7), rect('or-lit', 46, -12, 12, 12, 5), ...porthole(40, -37, 4), ...porthole(63, -37, 4), ...porthole(15, -12, 3.5), ...porthole(87, -13, 3.5)],
  },
  { // a helmet somebody left
    plan: 'M18 0V-9C14 -16 12 -24 12 -32C12 -52 28 -64 50 -64S88 -52 88 -32C88 -24 86 -16 82 -9V0Z',
    draw: () => [circle('or-white', 50, -34, 37 * 0.81), part('or-white', 'M12 -32C12 -52 28 -64 50 -64S88 -52 88 -32C88 -20 82 -10 74 -7H26C18 -10 12 -20 12 -32Z'), rect('or-steel', 18, -9, 64, 9, 2), circle('or-crest', 28, -4.5, 2.5), circle('or-sky', 72, -4.5, 2.5), rect('or-steel-deep', 8, -40, 8, 16, 3), rect('or-steel-deep', 84, -40, 8, 16, 3), part('or-visor', 'M22 -34C22 -48 34 -54 50 -54S78 -48 78 -34S66 -14 50 -14S22 -20 22 -34Z'), part('or-line or-l-gold', 'M22 -34C22 -48 34 -54 50 -54S78 -48 78 -34S66 -14 50 -14S22 -20 22 -34Z', { 'stroke-width': 2 }), line('or-l-glint', 'M29 -38C31 -44 36 -47 42 -48', 3), part('or-gold', star(62, -30, 4, 7, 2)), circle('or-white', 45, -24, 1.5), circle('or-white', 54, -42, 1.2)],
  },
  { // a satellite
    plan: 'M34 0L44 -10V-20H40V-22H2V-50H40V-54H46V-60L38 -64H62L54 -60V-54H60V-50H98V-22H60V-20H56V-10L66 0Z',
    draw: () => [...foot(50, 32), rect('or-steel-deep', 47, -20, 6, 15), line('or-l-steel', 'M4 -36H96', 2.5), ...[2, 64].flatMap((x) => [rect('or-panel', x, -50, 34, 28, 1), line('or-l-sky', `M${x + 11.3} -50V-22M${x + 22.6} -50V-22M${x} -36H${x + 34}`, 1)]), rect('or-gold', 40, -54, 20, 36, 2), rect('or-shade', 53, -54, 7, 36), line('or-l-deep', 'M40 -44H60M40 -30H60', 1), circle('or-night', 50, -37, 4), part('or-white', 'M38 -64H62C60 -57 40 -57 38 -64Z'), circle('or-crest', 50, -25, 1.8)],
  },
  { // an armillary sphere
    plan: 'M32 0V-4L46 -9C32 -10 21 -20 20 -34C19 -52 32 -64 50 -64S81 -52 80 -34C79 -20 68 -10 54 -9L68 -4V0Z',
    draw: () => [rect('or-wood', 30, -5, 40, 5, 2), rect('or-deep', 47, -10, 6, 6), part('or-line or-l-gold', 'M78 -36A28 27 0 1 1 22 -36A28 27 0 1 1 78 -36', { 'stroke-width': 3.5 }), group({ transform: 'rotate(-24 50 -36)' }, part('or-line or-l-brass', 'M77 -36A27 8 0 1 1 23 -36A27 8 0 1 1 77 -36', { 'stroke-width': 3 }), part('or-line or-l-brass', 'M59 -36A9 26 0 1 1 41 -36A9 26 0 1 1 59 -36', { 'stroke-width': 2.2 }), line('or-l-steel', 'M50 -66V-6', 1.5)), circle('or-earth', 50, -36, 7), part('or-land', 'M46 -41C50 -43 53 -41 52 -38C49 -37 47 -36 45 -37ZM51 -33C54 -35 56 -33 54 -31Z')],
  },
  { // a space station, wheel and all
    plan: 'M40 0L45 -7C24 -8 8 -18 8 -32C8 -48 26 -58 50 -58S92 -48 92 -32C92 -18 76 -8 55 -7L60 0Z',
    draw: () => [...foot(50, 26), part('or-line or-l-paper', 'M88 -33A38 21 0 1 1 12 -33A38 21 0 1 1 88 -33', { 'stroke-width': 8 }), line('or-l-steel', 'M16 -33H84M50 -53V-13M24 -46L76 -20M76 -46L24 -20', 3), ...Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return circle(i % 4 ? 'or-lit' : 'or-crest', 50 + 38 * Math.cos(a), -33 + 21 * Math.sin(a), 1.7); }), circle('or-white', 50, -33, 10), circle('or-shade', 50, -33, 10), circle('or-white', 48.5, -34, 8.5), ...porthole(49, -34, 3.5), line('or-l-steel', 'M50 -43V-62', 1.5), circle('or-crest', 50, -62, 1.8)],
  },
  { // what fell from the sky
    plan: 'M2 0C8 -9 16 -12 24 -12C24 -30 30 -44 42 -50L58 -52C72 -48 78 -34 77 -12C86 -12 94 -8 98 0Z',
    draw: () => [line('or-l-steel', 'M36 -58C33 -61 39 -64 36 -68M52 -59C49 -62 55 -65 52 -69', 1.5), part('or-rock-deep', 'M25 -4C22 -26 30 -44 42 -50L58 -52C72 -48 80 -30 76 -4Z'), part('or-rock', 'M30 -10C28 -28 34 -42 44 -47L56 -49C60 -40 50 -22 52 -6Z'), line('or-l-lava', 'M42 -48L46 -36L40 -26L46 -14M46 -36L58 -32L62 -20M58 -32L68 -38', 2.3), circle('or-rock-deep', 37, -36, 3), circle('or-rock-deep', 34, -20, 2.3), part('or-dust', 'M2 0C10 -12 22 -14 32 -8C42 -4 58 -4 68 -8C78 -14 90 -10 98 0Z')],
  },
  { // the flag on the hill
    plan: 'M2 0C10 -10 20 -14 32 -15V-62H36L82 -58L76 -47L82 -34L37 -32V-15C56 -18 84 -14 98 0Z',
    draw: () => [part('or-dust', 'M2 0C16 -16 34 -17 50 -15S88 -12 98 0Z'), ...[[20, -5, 4], [80, -4, 5]].map(([x, y, r]) => oval('or-shade', x, y, r, r * 0.4)), line('or-l-steel', 'M34 -14V-63', 2.5), part('or-panel', 'M35 -61C50 -65 64 -56 82 -59L76 -47L82 -34C64 -31 50 -39 35 -34Z'), circle('or-lit', 55, -48, 6), line('or-l-white', 'M44.5 -45.5C50 -42 62 -47 65.5 -51.5', 2), part('or-white', star(70, -42, 4, 3.5, 1)), ...[[46, -10], [54, -7], [62, -10], [70, -7]].map(([x, y]) => oval('or-shade', x, y, 2.6, 1.4, -10))],
  },
  { // the first observatory of all
    plan: 'M3 0V-38H1V-48H34V-54H66V-48H99V-38H97V0H84V-38H72V0H58V-44H42V0H28V-38H16V0Z',
    draw: () => [circle('or-lit', 50, -21, 9), ...[[3, -38, 13], [28, -38, 12], [60, -38, 12], [84, -38, 13]].flatMap(([x, y, w]) => [rect('or-stone', x, y, w, -y, 1.5), rect('or-shade', x + w * 0.65, y, w * 0.35, -y)]), rect('or-stone', 1, -48, 41, 10, 2), rect('or-stone', 58, -48, 41, 10, 2), rect('or-stone-deep', 33, -56, 34, 9, 2), line('or-l-cloud', 'M8 -30L12 -26M64 -18L68 -20M6 -44H20M74 -43H90', 0.8), circle('or-moss', 12, -47, 2.5), circle('or-moss', 82, -47.5, 3)],
  },
  { // the golden record
    plan: 'M24 0V-6H38V-10L37 -10C27 -15 21 -25 21 -36A29 29 0 1 1 63 -10L62 -10V-6H76V0Z',
    draw: () => [rect('or-wood', 24, -6, 52, 6, 1.5), rect('or-deep', 38, -10, 24, 5, 1), circle('or-gold', 50, -36, 29), circle('or-deep', 50, -36, 29.5 * 0.33), ...[25, 21, 17, 13].map((r) => part('or-line or-l-deep', `M${50 + r} -36A${r} ${r} 0 1 1 ${50 - r} -36A${r} ${r} 0 1 1 ${50 + r} -36`, { 'stroke-width': 0.7 })), circle('or-paper', 50, -36, 8), circle('or-ink', 50, -36, 1.5), line('or-l-glint', 'M30 -50A24 24 0 0 1 42 -59M58 -13A24 24 0 0 0 70 -22', 3), line('or-l-night', 'M45 -39H55M46 -32.5H54', 0.9)],
  },
  { // a jar with a nebula in it
    plan: 'M24 0C20 0 18 -3 18 -7V-42C18 -48 26 -50 28 -53V-63H72V-53C74 -50 82 -48 82 -42V-7C82 -3 80 0 76 0Z',
    draw: () => [part('or-night', 'M24 0C20 0 18 -3 18 -7V-42C18 -48 26 -50 28 -53H72C74 -50 82 -48 82 -42V-7C82 -3 80 0 76 0Z'), oval('or-cloud-pink', 42, -24, 17, 10, -25), oval('or-cloud-blue', 58, -32, 16, 9, -25), oval('or-cloud-glow', 50, -28, 8, 5, -25), ...[[30, -40, 3.5], [66, -14, 3], [70, -43, 2.5], [36, -9, 2.5], [52, -45, 2]].map(([x, y, r]) => part('or-white', star(x, y, 4, r, r * 0.3))), part('or-gold', star(50, -28, 4, 6, 1.8)), line('or-l-glint', 'M24 -40V-12', 3), rect('or-wood', 27, -63, 46, 11, 2.5), rect('or-paper', 38, -8, 24, 6, 1)],
  },
  { // a very good dog in a capsule
    plan: 'M10 0V-7L20 -14L34 -52C36 -58 42 -62 50 -62S64 -58 66 -52L80 -14L90 -7V0Z',
    draw: () => [rect('or-dark', 10, -7, 80, 7, 2), part('or-paper', 'M18 -7L34 -52C36 -58 42 -62 50 -62S64 -58 66 -52L82 -7Z'), part('or-shade', 'M58 -60C62 -58 65 -55 66 -52L82 -7H68Z'), part('or-crest', 'M31.5 -45L34 -52C36 -58 42 -62 50 -62S64 -58 66 -52L68.5 -45Z'), rect('or-gold', 19, -13, 62, 4), circle('or-steel-deep', 50, -29, 14), circle('or-night', 50, -29, 12), part('or-brown', 'M41 -20C38 -30 39 -38 43 -39L46 -35H54L57 -39C61 -38 62 -30 59 -20Z'), part('or-paper', 'M47 -34H53V-28C56 -26 56 -21 50 -20C44 -21 44 -26 47 -28Z'), circle('or-ink', 45.5, -30, 1.5), circle('or-ink', 54.5, -30, 1.5), oval('or-ink', 50, -26, 2, 1.4), line('or-l-glint', 'M42 -37A11 11 0 0 1 48 -40', 1.5)],
  },
  { // a clockwork solar system
    plan: 'M30 0V-6L44 -10V-28H14C6 -28 4 -44 14 -45C22 -46 24 -38 24 -36H37C36 -48 42 -56 50 -56S64 -48 63 -36H72V-48C70 -62 90 -62 89 -48C88 -42 84 -40 80 -40V-28H56V-10L70 -6V0Z',
    draw: () => [rect('or-wood', 28, -6, 44, 6, 2), rect('or-brass', 47, -32, 6, 27), circle('or-brass', 50, -14, 6), circle('or-deep', 50, -14, 2.5), line('or-l-gold', 'M14 -28H80M14 -28V-32M80 -28V-42M50 -22H30V-18', 2.5), circle('or-betel-far', 50, -43, 14), circle('or-lit', 50, -43, 11), circle('or-earth', 14, -37, 8), part('or-land', 'M9 -41C13 -44 17 -42 16 -38C13 -37 11 -36 8 -37ZM15 -33C18 -35 20 -34 19 -32Z'), circle('or-mars', 80, -49, 9), oval('or-rust', 83, -46, 3.5, 2.2), circle('or-moon', 30, -15, 4.5), line('or-l-glint', 'M43 -48A9 9 0 0 1 48 -51', 2)],
  },
];
const at = (cx, w, y) => `translate(${(cx - w / 2).toFixed(1)} ${y}) scale(${(w / 100).toFixed(4)})`;
const discovery = (cx, w, y, number) => group({ class: 'or-find', transform: at(cx, w, y) }, ...DISCOVERIES[turn(number, DISCOVERIES.length)].draw());
// Goes up from the bottom as far as its stars reach, over an outline of the whole.
function rising(cx, w, y, count, number, fresh) {
  const h = w * 0.66;
  const id = `charted-${++clips}`;
  const level = el('rect', { x: cx - w / 2, y: y - (h * count) / UNIT, width: w, height: (h * count) / UNIT });
  if (fresh) { level.setAttribute('class', 'rise'); level.style.setProperty('--step', `${h / UNIT}px`); }
  return [group({ class: 'or-find', transform: at(cx, w, y) }, part('plan', DISCOVERIES[turn(number, DISCOVERIES.length)].plan)), el('clipPath', { id }, level), group({ 'clip-path': `url(#${id})` }, discovery(cx, w, y, number))];
}
function mini(total) {
  const now = total % UNIT || (total ? UNIT : 0);
  return el('svg', { viewBox: '0 0 80 53', class: 'mini', 'aria-hidden': 'true' }, ...rising(40, 78, 52, now, Math.max(0, Math.ceil(total / UNIT) - 1)));
}

// ---------- the sky, seen from the Moon ----------
// Orion as it really is, lying on its side the way it rises: name, place, size, colour.
const ORION = { betelgeuse: [-22, -38, 5.5, 'or-red'], bellatrix: [18, -32, 3.6], meissa: [-2, -53, 2.4], alnitak: [-9, 6, 3.6], alnilam: [0, 1, 3.8], mintaka: [9, -4, 3.4], saiph: [-15, 46, 3.3], rigel: [25, 41, 5.5, 'or-blue'] };
const FIGURE = [['meissa', 'betelgeuse', 'bellatrix', 'meissa'], ['betelgeuse', 'alnitak', 'saiph', 'rigel', 'mintaka', 'bellatrix'], ['alnitak', 'alnilam', 'mintaka']];
const BOW = [[44, -50], [48, -36], [49, -22], [46, -8], [39, 3]];
const orion = () => group({ class: 'or-orion', transform: 'translate(1492 119) rotate(-58) scale(1.12)' },
  circle('or-cloud', 2, 17, 13),
  part('or-figure', FIGURE.map((names) => `M${names.map((n) => ORION[n].slice(0, 2).join(' ')).join('L')}`).join('') + `M18 -32L${BOW[2].join(' ')}M${BOW.map((p) => p.join(' ')).join('L')}M-22 -38L-34 -62`),
  ...[...BOW, [-34, -62], [1, 12], [2, 17], [2, 22]].map(([x, y]) => circle('or-speck', x, y, 1.3)),
  ...Object.values(ORION).map(([x, y, r, cls], i) => el('path', { class: `or-shiny ${cls ?? ''}`, d: star(x, y, 4, r * 1.9, r * 0.55, 58), style: since(4000, i * 730) })));
const SKY = Array.from({ length: 74 }, (_, i) => [(i * 463 + 97) % 1600, 66 + ((i * 89 + (i % 7) * 31) % 118), i % 9 === 0 ? 1.7 : i % 3 ? 0.8 : 1.2]);
const DUST = grain(420, (u, v) => { const [a, far] = [-Math.PI * u, [520, 380, 265, 170][Math.floor(v * 4)] - 34 * ((v * 4) % 1) ** 2]; return [1130 + far * Math.cos(a), 214 + far * Math.sin(a)]; }).replace(/M\S+ (?:-|[0-5]?\d\.)\S*?h0/g, ''); // at the edge of each band, inside the picture
function scene(total, fresh) {
  const done = Math.floor(total / UNIT);
  const far = standing(done).map((number, i) => ({ number, i, w: widthOf(i) })).sort((a, b) => a.w - b.w).map(({ number, i, w }) => {
    const node = group({ class: 'far' }, discovery(0, w, 0, number));
    LAYOUTS.forEach((l, k) => node.style.setProperty(`--x${k}`, `${placeOf(k, i).x}px`));
    node.style.setProperty('--y', `${(206 + w / 27).toFixed(1)}px`);
    return node;
  });
  const small = (...kids) => group({ transform: 'translate(330 57.7) scale(.74)' }, ...kids);
  return el('svg', { viewBox: '0 62 1600 198', class: 'scene or-sky-view', preserveAspectRatio: 'xMaxYMax slice', 'aria-hidden': 'true' },
    el('defs', {}, gradient('or-side', { x2: 1, y2: 0 }, [0, 'or-side-a'], [0.24, 'or-side-a'], [0.5, 'or-side-b']), gradient('or-trail', { x2: 1, y2: 0 }, [0, 'or-trail-a'], [1, 'or-trail-b'])),
    rect('or-sky-0', 0, 62, 1600, 198), ...[520, 380, 265, 170, 88].map((r, i) => circle(`or-sky-${i + 1}`, 1130, 214, r)), line('or-sky-grain', DUST, 1.3), // the sun goes down in flat bands of colour
    ...SKY.map(([cx, cy, r], i) => el('circle', { class: `or-dot${i % 5 ? '' : ' or-twinkle'}`, cx, cy, r, ...(i % 5 ? {} : { style: since(5000, i * 610) }) })), orion(),
    group({ class: 'or-visitor', style: since(20000) }, part('or-tail', 'M0 0L-92 -3.5V3.5Z', { fill: 'url(#or-trail)' }), part('or-shiny', star(0, 0, 4, 6, 2.2))), // a comet, now and then
    el('rect', { y: 62, width: 1600, height: 198, fill: 'url(#or-side)' }),
    group({ class: 'or-home', transform: 'translate(745 108)' }, ...disc('or-earth', 0, 0, 19, part('or-land', 'M-14 -14C-6 -19 4 -17 5 -11C1 -8 -1 -10 -4 -7C-9 -6 -12 -9 -14 -14ZM3 -2C10 -6 17 -1 14 6C9 13 5 9 5 5C1 4 1 0 3 -2ZM-17 4C-12 3 -7 8 -9 14L-16 12Z'), line('or-l-white', 'M-15 -1H-6M2 13H9M7 -13H13', 2)), part('or-dusk', 'M4 -18.6A19 19 0 0 1 4 18.6A26 26 0 0 0 4 -18.6Z')),
    part('or-hills', 'M0 204C90 190 170 199 270 196S430 184 540 196S760 188 870 195S1090 183 1200 195S1430 186 1600 197V230H0Z'),
    rect('or-soil', 0, 203, 1600, 57), ...[[640, 212, 26], [905, 222, 18], [1230, 213, 30], [1475, 221, 22], [420, 220, 20], [1110, 226, 14]].flatMap(([x, y, r]) => [oval('or-pit', x, y, r, r * 0.2), oval('or-pit-in', x + 1.5, y + 1, r * 0.82, r * 0.13)]),
    small(...far, ...rising(960, 270, 222, total % UNIT, done, fresh)),
    part('or-near', 'M0 236C160 228 300 238 480 234S860 229 1060 235S1420 229 1600 234V260H0Z'));
}

// ---------- the dance: the star drifts from planet to planet and flares up, and the planets go round in small orbits ----------
const between = ([a, b]) => a + Math.random() * (b - a);
const ease = (t) => t * t * (3 - 2 * t);
const DRIFT = [52, 78]; // px a second on average
const STAY = [3800, 6800]; // ms it shines on one of them
const BURSTS = 0.55; // how many of its visits come with a starburst
const WARN = 2100; // ms from its words to the starburst, enough to read them
const CHARGE = 520; // ms it gathers light before it lets go
const FLY = 460; // ms the flare is on its way
const FLASH = 900; // ms it bursts and fades
const courses = new Map(); // session -> { at, from, to, start, end, rest, bow, plan: a starburst is still to come, flare: when it goes, sid: the planet it shines on }, so a redraw finds it where it was
// The words around a starburst, see banter.js: `before` says whether the star could speak (if not it waits), `after` is called when it hits.
let words = { before: () => false, after: () => {} };
export const onFlare = (tell) => { words = tell; };
const struck = new Set(); // sessions whose starburst has hit
function drift(boss, now, passed) {
  const { sid, node, planets, low, high } = boss;
  if (still() || !boss.row) { courses.delete(sid); return [0, 0]; }
  let c = courses.get(sid);
  if (!c) courses.set(sid, c = { at: [0, 0], from: [0, 0], to: [0, 0], start: 0, end: 0, rest: now + 900, bow: 0, plan: false, flare: Infinity, sid: null, shown: [0, 0] });
  if (node.matches(':hover, :has(:focus-visible)')) { // waits, so that the box can be clicked, and carries on from the same spot
    c.start += passed; c.end += passed; c.rest += passed; c.flare += passed;
    return c.shown;
  }
  const go = (x, y, who) => {
    const to = [x, Math.min(high, Math.max(low, y))];
    const far = Math.hypot(to[0] - c.at[0], to[1] - c.at[1]);
    Object.assign(c, { from: c.at, to, sid: who, start: now, end: now + Math.max(900, (far / between(DRIFT)) * 1000), bow: Math.min(9, far / 14) });
    c.plan = !!who && Math.random() < BURSTS;
    c.flare = Infinity;
    c.rest = c.end + between(STAY);
  };
  if (!planets.length) { if (c.to[0] || c.to[1]) go(0, 0, null); }
  else if (now >= c.rest || (c.sid && !planets.some((p) => p.sid === c.sid))) {
    const others = planets.filter((p) => p.sid !== c.sid);
    const next = others[Math.floor(Math.random() * others.length)] ?? planets[0];
    go(between([4, 13]), next.y + between([-7, 7]), next.sid);
  }
  if (c.plan && now >= c.end && now < c.rest && words.before(sid, c.sid)) {
    c.plan = false;
    c.flare = now + WARN;
    c.rest = c.flare + FLY + FLASH + 3200; // stays for the answer
  }
  const t = ease(Math.min(1, Math.max(0, (now - c.start) / (c.end - c.start || 1))));
  c.at = [0, 1].map((i) => c.from[i] + (c.to[i] - c.from[i]) * t);
  const kick = now - c.flare; // the recoil
  const back = c.sid && kick >= 0 ? -6 * Math.exp(-kick / 190) : c.sid && kick > -CHARGE ? 1.2 * Math.sin(now / 17) * (1 + kick / CHARGE) : 0;
  c.shown = [c.at[0] - c.bow * Math.sin(t * Math.PI) + back, c.at[1] + 1.8 * Math.sin(now / 900)]; // along an arc, never quite still
  return c.shown;
}
/** ms since the star of this session let go of its flare; below 0 while it gathers light. Null when there is none. */
function flare(sid, now) {
  const c = courses.get(sid);
  const ms = c?.sid ? now - c.flare : -Infinity;
  return ms > -CHARGE && ms < FLY + FLASH ? ms : null;
}
/** Ordinary orders go to the planet the star shines on: { wait, agent }, see banter.js. */
export const nextPlanet = (sid, after) => ({ wait: after, agent: courses.get(sid)?.sid });
// A small orbit, always the same way round; how wide, how fast and where it starts depend on the planet. Follows from the clock.
function orbit(now, sid) {
  const [a, b] = [pick(sid, 1000, 11) / 1000, pick(sid, 1000, 29) / 1000];
  const angle = (now / (5200 + 3600 * a) + b) * Math.PI * 2;
  return [6.5 * Math.cos(angle), (3 + 2 * b) * Math.sin(angle)];
}
const pull = new Map(); // planet -> how wide its orbit is: none, some, or all of it while the star is near
function move(now, passed) {
  for (const s of stage) {
    if (s.boss) s.own = s.at = drift(s, now, passed);
    else {
      const goal = !s.moves || still() || s.node.querySelector(':scope > .box').matches(':hover, :focus-visible') ? 0 : courses.get(s.lead.sid)?.sid === s.sid ? 1 : 0.65;
      const was = pull.get(s.sid) ?? goal;
      const share = was + Math.sign(goal - was) * Math.min(Math.abs(goal - was), passed / 600);
      pull.set(s.sid, share);
      s.own = share ? orbit(now, s.sid).map((v) => v * share) : [0, 0];
      const hit = courses.get(s.lead.sid)?.sid === s.sid ? (flare(s.lead.sid, now) ?? -1) - FLY : -1;
      if (hit >= 0 && share) s.own = [s.own[0] + share * 10 * Math.exp(-hit / 170) * Math.cos(hit / 75), s.own[1] + share * 3 * Math.exp(-hit / 170) * Math.sin(hit / 40)];
      s.at = s.parent ? [s.own[0] + s.parent.at[0], s.own[1] + s.parent.at[1]] : s.own; // agents of an agent move along with it, like moons
    }
    const [x, y] = s.own;
    s.node.style.translate = x || y ? `${x.toFixed(2)}px ${y.toFixed(2)}px` : '';
  }
  carryBubbles(stage);
}

// ---------- the constellation: stars joined by lines from a session to its agents, with shooting stars on their way to whoever is at work ----------
const APART = 124; // px between shooting stars
const SPEED = 96; // px a second
let stage = []; // who moves: { node, sid, at: [x, y] }, parents first
let fans = []; // the lines from one box: { a, from, stacked, heart, bolt, runs: [{ b, to, line, stars, working, seed, comets }] }
let running = false;
let before = 0;
const shootingStar = () => { const [long, short, head] = [part('or-streak', 'M0 0'), part('or-streak or-bright', 'M0 0'), part('or-head', star(0, 0, 4, 5.5, 1.9))]; return { node: group({}, long, short, head), long, short, head }; };
/** Draws the constellation of every session on the board. Needs the board to be on the page, as it measures the boxes. */
export function drawStars(live) {
  live.querySelectorAll('.or-links').forEach((s) => s.remove());
  stage = [];
  fans = [];
  if (!live.isConnected || document.documentElement.dataset.theme !== 'orio') return;
  for (const n of live.querySelectorAll('.box, .branch, .branch li')) { n.style.translate = ''; n.style.rotate = ''; } // measured at rest
  for (const tree of live.querySelectorAll('.tree')) {
    const session = tree.querySelector(':scope > .box.session');
    const o = tree.getBoundingClientRect();
    const r = session.getBoundingClientRect();
    const link = parseFloat(getComputedStyle(tree).getPropertyValue('--link-y')) || 34;
    const row = getComputedStyle(tree).flexDirection === 'row'; // where boxes are stacked (phones) nobody has room to move
    const boss = { node: session, sid: session.dataset.sid, boss: true, row, planets: [], low: Math.min(0, o.top - r.top) - 4, high: Math.max(0, o.bottom - r.bottom) + 4, at: [0, 0] };
    stage.push(boss);
    const known = new Map([[session, boss]]);
    const svg = el('svg', { class: 'or-links', width: Math.ceil(o.width), height: Math.ceil(o.height), 'aria-hidden': 'true' });
    for (const list of tree.querySelectorAll('.branch')) { // every box that has agents of its own, parents first
      const owner = list.parentElement.querySelector(':scope > .box');
      const boxes = [...list.querySelectorAll(':scope > li > .box.agent')];
      if (!owner || !boxes.length) continue;
      for (const box of boxes) {
        const working = box.classList.contains('working');
        const one = { node: box.parentElement, sid: box.dataset.sid, lead: boss, moves: row && working, parent: owner === session ? null : known.get(owner), at: [0, 0] };
        known.set(box, one);
        stage.push(one);
        if (owner === session && working) boss.planets.push({ sid: one.sid, y: box.getBoundingClientRect().top - r.top });
      }
      svg.append(...lines(o, owner, boxes, link, known));
    }
    if (svg.childElementCount) tree.append(svg);
  }
  before = Date.now();
  shine(before, 0);
  if (stage.length && !running && !still()) { running = true; requestAnimationFrame(frame); }
}
function lines(o, owner, boxes, link, known) {
  const from = owner.getBoundingClientRect();
  const rects = boxes.map((b) => b.getBoundingClientRect());
  const stacked = rects[0].left < from.right;
  const lead = owner.classList.contains('session');
  const a = stacked ? { x: Math.max(from.left - o.left + 8, rects[0].left - o.left - 20), y: from.bottom - o.top + 4 }
    : { x: from.right - o.left + 8, y: from.top - o.top + (lead ? from.height / 2 : link) };
  const bolt = lead && !stacked && boxes.some((b) => b.classList.contains('working')) ? { glow: part('or-charge', star(0, 0, 12, 20, 9)), tail: part('or-flare', 'M0 0'), tip: part('or-head', star(0, 0, 4, 12, 4)), ring: circle('or-ring', 0, 0, 1), rays: part('or-rays-out', 'M0 0'), sparks: part('or-sparks', 'M0 0') } : null;
  const fan = { a, from: known.get(owner), stacked, bolt, heart: part('or-heart-star', star(0, 0, 8, stacked ? 7 : 9, stacked ? 3 : 4)),
    runs: boxes.map((box, i) => ({ b: { x: rects[i].left - o.left - 7, y: rects[i].top - o.top + link }, to: known.get(box), working: box.classList.contains('working'), seed: pick(box.dataset.sid, 1000, 11) / 1000 })) };
  for (const run of fan.runs) {
    const longest = Math.hypot(run.b.x - a.x, o.height) + 60;
    run.line = part('or-join', 'M0 0');
    run.stars = [4, 5, 5.5].slice(stacked ? 1 : 0).map((r, k) => group({}, part('or-point', star(0, 0, 4, r, r * 0.38), { style: since(3000, run.seed * 3000 + k * 900) })));
    run.comets = Array.from({ length: run.working ? Math.ceil(longest / APART) + 1 : 0 }, shootingStar);
  }
  fans.push(fan);
  return [...fan.runs.toSorted((p, q) => p.working - q.working).map((run) => group({ class: `or-run${run.working ? ' working' : ''}` }, run.line, ...run.stars, ...run.comets.map((c) => c.node))), fan.heart, ...(bolt ? [bolt.glow, bolt.tail, bolt.tip, bolt.ring, bolt.rays, bolt.sparks] : [])]; // the busy ones in front
}
/** The stars a line goes through: not straight, as no constellation is. */
function joints(a, b, seed, stacked) {
  if (stacked) return [[a.x, a.y], [a.x, b.y - 11], [b.x, b.y]];
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const far = Math.hypot(dx, dy) || 1;
  const off = (t, k) => { const w = k * Math.min(12, far / 11); return [a.x + dx * t - (dy / far) * w, a.y + dy * t + (dx / far) * w]; };
  const way = seed < 0.5 ? 1 : -1;
  return [[a.x, a.y], off(0.32 + 0.1 * seed, way), off(0.7, -way * (0.6 + 0.4 * seed)), [b.x, b.y]];
}
/** The starburst: light gathers at the edge of the star's box, flies over and bursts into small stars. */
function burst({ glow, tail, tip, ring, rays: spikes, sparks }, sid, a, b, now) {
  const ms = b ? flare(sid, now) : null;
  const show = (node, v) => { node.style.opacity = v.toFixed(2); };
  if (ms == null) { struck.delete(sid); for (const n of [glow, tail, tip, ring, spikes, sparks]) show(n, 0); return; }
  if (ms >= FLY && !struck.has(sid)) { struck.add(sid); words.after(sid, courses.get(sid).sid); }
  const charge = ms < 0 ? 1 + ms / CHARGE : Math.max(0, 1 - ms / 160);
  show(glow, charge * 0.9);
  glow.setAttribute('transform', `translate(${f1(a.x)} ${f1(a.y)}) rotate(${f1(now / 9 % 360)}) scale(${(0.2 + charge).toFixed(3)})`);
  const flying = ms >= 0 && ms < FLY;
  const [p, q] = [ms / FLY, Math.max(0, ms / FLY - 0.45)].map((t) => { const k = Math.min(1, Math.max(0, t)); return [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k - 14 * Math.sin(k * Math.PI)]; });
  show(tail, flying ? 0.85 : 0); show(tip, flying ? 1 : 0);
  if (flying) { tail.setAttribute('d', `M${f1(q[0])} ${f1(q[1])}L${f1(p[0])} ${f1(p[1])}`); tip.setAttribute('transform', `translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(now / 2 % 360)})`); }
  const s = ms >= FLY ? (ms - FLY) / FLASH : -1;
  show(ring, s >= 0 ? 1 - s : 0); show(spikes, s >= 0 ? 1 - s : 0); show(sparks, s >= 0 ? Math.min(1, 2 - 2 * s) : 0);
  if (s >= 0) {
    const wide = 1 - (1 - s) ** 3;
    for (const [k, v] of [['cx', b.x], ['cy', b.y], ['r', 4 + 24 * wide]]) ring.setAttribute(k, f1(v));
    sparks.setAttribute('d', Array.from({ length: 11 }, (_, i) => { const t = i * Math.PI * 2 / 11 + 0.5; const far = (30 + 9 * (i % 3)) * wide; return star(b.x + far * Math.cos(t), b.y + far * Math.sin(t) + 14 * s * s, 4, (7 - (i % 3)) * (1 - 0.5 * s), 2 * (1 - 0.5 * s), 90 * s + i * 20); }).join(''));
    spikes.setAttribute('d', Array.from({ length: 8 }, (_, i) => { const t = i * Math.PI / 4 + 0.3; const [u, v] = [8 + 20 * wide, 14 + 24 * wide]; return `M${f1(b.x + u * Math.cos(t))} ${f1(b.y + u * Math.sin(t))}L${f1(b.x + v * Math.cos(t))} ${f1(b.y + v * Math.sin(t))}`; }).join(''));
  }
}
/** Puts everybody, the lines and the shooting stars where they belong at this moment. */
function shine(now, passed) {
  move(now, passed);
  for (const { a, from, stacked, heart, bolt, runs } of fans) {
    const start = { x: a.x + from.at[0], y: a.y + from.at[1] };
    const ends = runs.map(({ b, to }) => ({ x: b.x + to.at[0], y: b.y + to.at[1] }));
    heart.setAttribute('transform', `translate(${f1(start.x)} ${f1(start.y)})`);
    if (bolt) burst(bolt, from.sid, start, ends[runs.findIndex((run) => run.to.sid === courses.get(from.sid)?.sid)], now);
    runs.forEach((run, i) => {
      const pts = joints(start, ends[i], run.seed, stacked);
      run.line.setAttribute('d', `M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}`);
      run.stars.forEach((s, k) => s.setAttribute('transform', `translate(${f1(pts[k + 1][0])} ${f1(pts[k + 1][1])})`));
      const length = lengthOf(pts);
      const phase = still() ? 0.6 : (((now / 1000) * SPEED) / APART + (stacked ? 0 : run.seed)) % 1; // lines that share a course keep the same time
      run.comets.forEach(({ node, long, short, head }, k) => {
        const gone = (k + phase) * APART;
        const lit = Math.max(0, Math.min(1, gone / 16, (length - gone) / 12));
        node.style.opacity = lit.toFixed(2);
        if (!lit) return;
        const [p, near, mid, end] = [0, 9, 20, 34].map((back) => pointAt(pts, Math.max(0, gone - back) / length).map((v) => v.toFixed(2)).join(' '));
        long.setAttribute('d', `M${end}L${mid}L${near}L${p}`); short.setAttribute('d', `M${near}L${p}`);
        head.setAttribute('transform', `translate(${p}) rotate(${still() ? 0 : f1(now / 6 % 360)})`);
      });
    });
  }
}
function frame() {
  if (!stage.length || !stage[0].node.isConnected || document.documentElement.dataset.theme !== 'orio' || still()) { running = false; return; }
  const now = Date.now();
  shine(now, Math.min(1000, now - before));
  before = now;
  requestAnimationFrame(frame);
}

export const orio = {
  figure, mark, ornament, mini, scene, unit: UNIT, label: 'Discoveries', counting: 'Letting your eyes get used to the dark',
  count: (n) => `${n.toLocaleString('en')} ${n === 1 ? 'star' : 'stars'} mapped`, finished: (n) => `${n} ${n === 1 ? 'discovery' : 'discoveries'} made`,
  rule: `One star for every 50k tokens, ${UNIT} stars for a discovery.`,
};
