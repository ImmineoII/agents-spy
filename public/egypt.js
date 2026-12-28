// Artwork for the Egypt look: engraved line icons and the landscape where a project's stones pile up.
const NS = 'http://www.w3.org/2000/svg';
export const STONES_PER_PYRAMID = 42;

export function el(tag, attrs, ...kids) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  node.append(...kids);
  return node;
}
const engrave = (box, cls, ...paths) => el('svg', { viewBox: box, class: `engraved ${cls}`, 'aria-hidden': 'true' }, ...paths.map((d) => el('path', { d })));

// ---------- figures in the round badges: profiles as on a tomb wall, coloured by the theme ----------
const BROKEN = ['M7 9.500h18v16H7Z', 'M16.500 9.500l-3 5 4.500 3.500-3.500 3.500 2 4']; // a session that failed
const part = (cls, d) => el('path', { class: cls, d });
const COLLAR = () => [part('gold', 'M4 40C5.500 34.500 11 32.500 19.500 32.500S32.500 34.500 34 40Z'), part('cut', 'M9 40C10.500 37 14 35.700 19.500 35.700S28 37 29.500 40')];
const FACE = () => part('body', 'M18 10H27C28 12 27.900 13.300 28.200 14.600L31.400 19.300C31.600 20 30.300 20.200 29.400 20.300L29.900 21.800 29 22.700 29.500 23.900C29.400 25.600 28.600 26.600 27 26.800L23.500 27V33.500H16Z');
const PAINTED = () => [part('cutfill', 'M22.300 17.300C23.800 15.700 26.300 15.700 27.500 17.200C26 18.200 23.900 18.300 22.300 17.300Z'), part('cut thin', 'M22.300 17.300L20.800 17.900M22 14.600C23.800 13.600 25.700 13.500 27.300 14.100')];
const CHIN = () => part('gold', 'M26.300 27.300L28.800 26.900 30.900 33.200C30.600 34.400 28.900 34.500 28.100 33.600Z'); // the false beard
const COBRA = () => part('cobra', 'M27.600 11.300C30.500 11.500 31.800 9.500 30.500 7.800C29.600 6.600 30.200 5.400 31.600 5.500');
// The four who give the orders. All have a painted eye and a broad gold collar.
const OVERSEERS = [
  () => [...COLLAR(), FACE(), CHIN(), // the pharaoh: striped headcloth with the cobra
    part('gold', 'M28.300 12.700C27.600 7 23 4 17.700 4.800C11.500 5.800 8.600 10.500 8 16.500L5.600 29.500C7.500 31.600 10.500 32 13 31L15.500 33.800C17.500 34.700 20 34.500 21.500 33.500C21.800 28 21 23.500 19.300 19.500C19.800 16 23 13.700 28.300 12.700Z'),
    part('cut', 'M12.500 8.300L18.500 16.500M17.500 5.800L22.500 13.200M9 13.300L17.800 19.200M7.900 18L18.600 22.600M7 23L19.600 26.500M6.300 27.600L20.200 30.300'), COBRA(), ...PAINTED()],
  () => [...COLLAR(), FACE(), // the queen: a tall flat crown with a ribbon
    part('body', 'M12 17L20 12V26H15V24C13 22 12.200 19.500 12 17Z'), part('teal', 'M28.500 13.300L18.500 1.200C12.500 .800 5.500 4.800 3 10L14.500 22.500C17 18 21.500 14.500 28.500 13.300Z'), part('gold', 'M25.300 9.500L21.800 5.200C16 7 10.500 11 7.600 15L11.400 19.100C14.500 14.800 19.500 11 25.300 9.500Z'), part('cut thin', 'M20 7.800L22 10.500M15.500 10.300L17.800 13M11.500 13.500L13.800 16'),
    COBRA(), part('gold', 'M17 22.500L19 27.500H15Z'), ...PAINTED()],
  () => [...COLLAR(), FACE(), CHIN(), // the king of both lands: the double crown
    part('teal', 'M10.500 13C9.500 7.500 14.500 6 16 2.500C17 .300 21 .300 21.300 2.800C21.500 6 27 7 28 12.500Z'), part('gold', 'M28.300 13.300L27.500 9.500C22 11 16.500 10.500 11.500 8L7 1.500L8 17C9 21.500 11 25.500 14.500 27.500H18.500C18 23.500 18 20 19.300 17.500C21.500 14.800 24.500 13.700 28.300 13.300Z'), part('cobra', 'M12.500 9.500C15 6 20 4.500 23.500 5.500C25.500 6.500 24.500 8.800 22.800 8'), part('cut thin', 'M11.500 16.500C14.500 15 17.500 14.500 20.500 15'), COBRA(), ...PAINTED()],
  () => [...COLLAR(), // the jackal
    part('body', 'M14 33.500V22C11.500 18 12 13.500 13.500 11L13 .800L18 7.500L20.500 1.200L22.800 9.500C25.300 10.500 27 13 29.500 14.800L38 18.300C39.300 19.300 39 21.500 37.500 21.800L29.500 23C27 24.300 25 26 24.500 28.500V33.500Z'),
    part('gold', 'M15 11C10.500 12.500 8.600 15 8 18.500L5.600 29.500C7.500 31.600 10.500 32 13 31L15.500 33.800C17.500 34.700 20 34.500 21.500 33.500C22 27.500 20.500 18.500 15 11Z'), part('cut', 'M10.300 14.500L17.300 16.800M8.300 18.500L19 21M7.200 23L20 25.500M6.300 27.600L20.200 30.300'),
    part('cutfill', 'M22.500 15.300C24 13.700 26 13.700 27.300 15.300C26 16.300 24 16.300 22.500 15.300Z'), part('cut thin', 'M22.500 15.300L20.500 16.500M30 20.500L36.500 20.200')],
];
// What the twelve workers wear on their heads: six things, in two colours.
const EAR = () => part('cut thin', 'M17.500 18.500C15.500 17.700 15.200 21.800 17.700 22.500');
const HEADGEAR = [
  (c) => [part(c, 'M12 14.500C16.500 11.300 23.500 10.300 27.500 11.200L28.300 14.500C23.500 13.500 16.500 14.700 12 17.900Z'), part(c, 'M12.500 15.500L5.500 12.500 7 16.800ZM12.500 16.500L6 21.500 10 22.300Z'), EAR()], // a band, knotted
  (c) => [part('locks', 'M28.500 13C28.500 7 24 4.500 18.500 5C10 5.800 8 12 8 19V27.500H17.500C18.500 23 18 18.500 19.300 14.500C22 13.800 25.500 13.800 28.500 13Z'), part('cut thin', 'M11 14V27M14.300 12.500V27'), part(c, 'M8.600 13.500C14 10 22 9 28 10.200L28.500 13C22 12 14.500 13 8.200 16.500Z')], // a wig
  (c) => [part(c, 'M11.500 16C10.500 7.500 15.500 4.500 21 4.700C26 5 28.500 9 28.500 13C23 12 18 13 15.500 17.500L12 20Z'), EAR()], // a skull cap
  (c) => [part('locks', 'M12.500 11.500C6.500 11 5.500 17 7.500 20C5.500 22.500 6 26.500 8.500 28C11.500 26 11.500 23 10.500 20.500C12.500 18.500 13 15 12.500 11.500Z'), part(c, 'M6 19L11.500 18.500L11.800 21.200L6.200 21.800Z'), EAR()], // shaven, with a lock at the side
  (c) => [part(c, 'M28.300 12.700C27.600 7 23 4.500 17.700 5C11.500 5.800 9 10.500 8.500 16.500L5.500 27C9 29 13.500 28.500 16 26.500C17.500 23.500 17.500 20.500 18.800 17.500C20.500 14.500 24 13.300 28.300 12.700Z'), part('cut thin', 'M27.800 10.500C21 10.500 14.500 14 8.800 15.500')], // a headcloth
  (c) => [part('locks', 'M28.500 11.500C30 8 27 4.500 23.500 5.300C21.500 2.800 17 3 15.500 5.300C11.500 4.800 8.800 8 10 11.500C7.300 13.500 7.500 17.800 10 19.300C10 21.500 12.500 22.500 14 21.500L17 17.500C18.500 15 21 12.500 28.500 11.500Z'), part(c, 'M20.500 5.500C17 2 11 1 6.500 3.500C10 4.500 13.500 8.500 17.500 9.500Z'), EAR()], // curls and a feather
];
// And what they carry on the shoulder.
const LOADS = [
  () => [part('gold', 'M-2 17L9 14.500 12 29 1 32Z'), part('cut thin', 'M3.500 15.800L6.500 30.500')], // a stone
  () => [part('teal', 'M1.500 15H9.500L8 18.500C13 22 12 31 5.500 32.500C-1.500 31 -2 22 3 18.500Z'), part('cut thin', 'M-.500 24H11.500')], // a jar
  () => [part('red', 'M4 19a3 3 0 1 0-6 0 3 3 0 1 0 6 0ZM9 17.500a3 3 0 1 0-6 0 3 3 0 1 0 6 0ZM13 19.500a3 3 0 1 0-6 0 3 3 0 1 0 6 0Z'), part('gold', 'M-3 20.500H13L10.500 32H-.500Z'), part('cut thin', 'M-2 24.500H12M-1 28.500H11.500')], // a basket of figs
  () => [part('teal', 'M9 33C4 27 1 20 1.500 10.500C9 14 13 23 11 33Z'), part('cut thin', 'M9.500 32L3.500 15M7 25.500L2.500 23M5.500 20.500L9.500 20')], // a palm leaf
  () => [part('gold', 'M5 38L2.500 21L5.500 20.500L8 37.500Z'), part('red', 'M-3 13.500L9.500 11.500L11 20L-1.500 22Z')], // a mallet
  () => [part('gold', 'M-2 21H11V25.500H-2ZM-2 27H11V31.500H-2ZM0 15H9V19.500H0Z'), part('red', 'M3 21H5.500V25.500H3ZM3 27H5.500V31.500H3ZM3.500 15H6V19.500H3.500Z')], // scrolls
  () => [part('red', 'M-3 26H4V32H-3ZM5.500 26H12.500V32H5.500ZM1 18.500H8.500V24.500H1Z')], // bricks
  () => [part('gold', 'M-6 21.500L20 31L18.500 35L-7.500 25.500Z'), part('cut thin', 'M-4 24.300L16 31.500')], // a beam
  () => [part('rope', 'M10 23.500A5.200 6.500 0 1 1 -.400 23.500A5.200 6.500 0 1 1 10 23.500'), part('rope', 'M7 29L11.500 35')], // a coil of rope
  () => [part('locks', 'M1 32.500C-1 27 1.500 22.500 4 21L3.500 12.500L6.500 14.800H9L12 12.500V19C12 21 10.500 22 10 22.500C12.500 26 12.500 29.500 12 32.500Z'), part('gold', 'M4 21.500L10.500 21L10.800 23.300L3.800 23.800Z')], // a cat, not helping
  () => [part('gold', 'M4 38L3 24H9L8 37.500Z'), part('red', 'M6 24C-1 22 .500 16 4 13C4 15 5 16 6 16C6 12.500 5.500 10.500 8 8C8.500 12 13 15 12 19.500C11.500 22.500 9 24 6 24Z')], // a torch
  () => [part('teal', 'M-3 22C1 15.500 8 16 10.500 21L14.500 16.500V29.500L10.500 25C7.500 29.500 0 29 -3 22Z'), part('cut thin', 'M3 18.500C4.500 21 4.500 24 3 26.500'), part('cutfill', 'M.800 21.500a.900.900 0 1 0-1.800 0 .900.900 0 1 0 1.800 0Z')], // a fish
];
// An agent, turned towards him: with a load on its shoulder while it works, smiling and without the iron collar when finished,
// eyes closed when nothing happens. Drawn facing right like the overseer, then mirrored.
const worker = (state, look) => [
  ...(state === 'working' ? LOADS[look % LOADS.length]() : []),
  part('body', 'M3 40C4.500 34.500 10 32.500 18.500 32.500S31.500 34.500 33 40Z'),
  part('body', 'M12 17C11.500 10 16 6.800 21 6.800C26 6.800 28 10.500 28.200 14.600L31.400 19.300C31.600 20 30.300 20.200 29.400 20.300L29.900 21.800 29 22.700 29.500 23.900C29.400 25.600 28.600 26.600 27 26.800L23.500 27.200V33.500H15V26C13 23.500 12.200 20.500 12 17Z'),
  ...HEADGEAR[look % HEADGEAR.length](look % 12 < 6 ? 'teal' : 'red'),
  ...(state === 'working' ? [part('cut thin', 'M23 17.800C24.500 17 26.300 17.200 27.600 18.200M23.300 15.900L27.300 16.900M27 24.300L29.200 24.600'), part('cutfill', 'M23.900 17.900C25 19.600 26.600 19.500 27.400 18.300Z')]
    : state === 'done' ? [part('cut thin', 'M23.300 18.600C24.500 16.900 26.500 16.900 27.500 18.300M25.500 23C26.500 24.600 28 24.500 29.200 23.500')]
    : [part('cut thin', 'M23.300 17.900C24.500 19.400 26.500 19.400 27.500 18.200M27.500 23.900L29.200 24')]),
  ...(state === 'done' ? [] : [part('iron', 'M14.300 29.800C17 32.300 21.500 32.300 24.300 29.800')]),
  ...(state === 'quiet' ? [part('zed', 'M11 4.500H6.500L11 9.500H6.500')] : []),
];
export function figure(role, state, look = 0) {
  if (state === 'failed') return engrave('0 0 32 32', 'broken', ...BROKEN);
  const shapes = role === 'boss' ? OVERSEERS[look % OVERSEERS.length]() : [el('g', { transform: 'translate(40 0) scale(-1 1)' }, ...worker(['done', 'quiet'].includes(state) ? state : 'working', look))];
  return el('svg', { viewBox: '0 0 40 40', class: 'glyph', 'aria-hidden': 'true' }, ...shapes);
}
export const eye = () => engrave('0 0 28 24', 'eye',
  'M2 6c6-4.500 17-4.500 24-.5', 'M2 12.500c5-6 16-6.500 24-1.500-6 5-17 6.500-24 1.500Z', 'M16.500 11.500a2.500 2.500 0 1 0-5 0 2.500 2.500 0 1 0 5 0Z', 'M10.500 15.500L9 22M15 15.500c1 5 6 7.500 8.500 4.500 1.200-2.500-2.500-3.500-3-1');
// What a state looks like; the others keep their dot.
const MARKS = {
  needs: eye,
  // A pyramid split down the middle, its golden top on the ground.
  failed: () => engrave('0 0 28 21', 'mark ruin', 'M10.500 2.500L1 20H10.500L8.300 15.500L11.500 12L8.800 8Z', 'M14.500 5.500L22 20H13.500L11.500 15.800L14.800 12.200L12.300 8.500Z', 'M23 20L25.500 15.500L27.700 20Z'),
  // A pyramid going up, block by block, with a golden top.
  working: () => engrave('0 0 26 21', 'mark building', 'M4.500 14.500H8.500V20H1.500Z', 'M10 14.500H16V20H10Z', 'M17.500 14.500H21.500L24.500 20H17.500Z', 'M8.300 7.800H12.250V13H5.400Z', 'M13.750 7.800H17.700L20.600 13H13.750Z', 'M13 .800L16.900 6.300H9.100Z'),
  // Crook and flail, the pharaoh's own: your word is awaited.
  idle: () => engrave('0 0 26 24', 'mark regalia', 'M19 22.500L8.800 6.500C6.500 2.600 1.500 4 2.200 8.200c.4 2 2.600 2.500 3.600 1', 'M7 22.500L17.500 5', 'M17.500 4.500l6.500 1.800M17.500 4.500l6 5.800M17.500 4.500l3 8.500'),
};
export const mark = (state) => MARKS[state]?.();
// What the pages need to know of an illustrated theme.
export const egypt = {
  figure, mark, unit: STONES_PER_PYRAMID, label: 'Pyramids', counting: 'Counting stones',
  get ornament() { return wingedSun; }, get mini() { return smallPyramid; }, get scene() { return scene; },
  count: (n) => `${n.toLocaleString('en')} ${n === 1 ? 'stone' : 'stones'} laid`, finished: (n) => `${n} ${n === 1 ? 'pyramid' : 'pyramids'} finished`,
  rule: `One stone for every 50k tokens, ${STONES_PER_PYRAMID} stones for a pyramid.`,
};
// Winged sun, the ornament in the middle of the header line.
export const wingedSun = () => engrave('0 0 120 20', 'winged',
  'M64.500 9a4.500 4.500 0 1 0-9 0 4.500 4.500 0 1 0 9 0Z',
  'M54 6.500C40 3 22 3 4 5.500c9 1.500 14 3 19 5 10 3 21 3.500 32 1.500', 'M52 9.200C38 7 26 6.500 14 7.200',
  'M66 6.500C80 3 98 3 116 5.500c-9 1.500-14 3-19 5-10 3-21 3.500-32 1.500', 'M68 9.200C82 7 94 6.500 106 7.200',
  'M57 14l-2 3.500M63 14l2 3.500');

// ---------- pyramids: one stone for every 50,000 tokens used ----------
const shape = (cls, d) => el('path', { class: cls, d });
const CAP = 0.18; // the gilded capstone, as a share of the height
// Six-sided: three faces show, with the base bending towards the viewer.
function hexagonal(cx, w, y, tone) {
  const at = (x, t) => `${(cx + (x * w) / 2).toFixed(1)} ${(y - t * w * 0.6).toFixed(1)}`;
  const base = [[-1, 0.06], [-0.46, 0], [0.46, 0], [1, 0.06]];
  const faces = (cls, k) => ['lit', 'mid', 'dark'].map((shade, i) => shape(`${cls} ${shade}`, `M${[...base.slice(i, i + 2).map(([x, t]) => at(x * k, 1 - (1 - t) * k)), at(0, 1)].join('L')}Z`));
  return { outline: `M${[...base.map(([x, t]) => at(x, t)), at(0, 1)].join('L')}Z`, body: faces(`face ${tone}`, 1), cap: faces('cap', CAP) };
}
// Round: drums stacked on each other, seen slightly from above, the top one of gold.
let drums = 0;
function round(cx, w, y, tone) {
  const h = w * 0.6;
  const tiers = [[1, 0, 0.29], [0.7, 0.29, 0.56], [0.42, 0.56, 0.8], [0.2, 0.8, 0.975]].map(([half, from, to]) => {
    const rx = (half * w) / 2;
    const ry = rx * 0.13;
    return { rx, ry, low: y - from * h - ry, high: y - to * h };
  });
  const n = (v) => v.toFixed(1);
  const drum = ({ rx, ry, low, high }, cls) => {
    const id = `drum-${++drums}`;
    return [
      el('linearGradient', { id }, ...[[0, 'mid'], [0.28, 'lit'], [0.62, 'mid'], [1, 'dark']].map(([offset, shade]) => el('stop', { offset, class: `${cls} ${shade}` }))),
      el('path', { fill: `url(#${id})`, d: `M${n(cx - rx)} ${n(high)}V${n(low)}A${n(rx)} ${n(ry)} 0 0 0 ${n(cx + rx)} ${n(low)}V${n(high)}Z` }),
      el('ellipse', { class: `${cls} top`, cx, cy: n(high), rx: n(rx), ry: n(ry) }),
    ];
  };
  const { rx, ry, low } = tiers[0];
  const left = tiers.map((t) => `V${n(t.high)}H${n(cx - (tiers[tiers.indexOf(t) + 1]?.rx ?? -t.rx))}`).join('');
  const right = [...tiers].reverse().slice(1).map((t) => `V${n(t.high)}H${n(cx + t.rx)}`).join('');
  return {
    outline: `M${n(cx - rx)} ${n(low)}${left}${right}V${n(low)}A${n(rx)} ${n(ry)} 0 0 1 ${n(cx - rx)} ${n(low)}Z`,
    body: tiers.slice(0, -1).flatMap((t) => drum(t, `stone ${tone}`)), cap: drum(tiers.at(-1), 'gold'),
  };
}
// The next four are put together from flat pieces: x runs from -1 to 1 across the base, t from 0 at the ground to 1 at the top.
const pieces = (cx, w, y) => {
  const at = ([x, t]) => `${(cx + (x * w) / 2).toFixed(1)} ${(y - t * w * 0.6).toFixed(1)}`;
  const line = (points) => `M${points.map(at).join('L')}`;
  const poly = (cls, ...points) => shape(cls, `${line(points)}Z`);
  // A block narrowing from half width a at t0 to b at t1, lit from the left.
  const block = (cls, x, a, b, t0, t1) => [poly(`${cls[0]} lit ${cls[1]}`, [x - a, t0], [x - b, t1], [x + b * 0.32, t1], [x + a * 0.32, t0]), poly(`${cls[0]} dark ${cls[1]}`, [x + a * 0.32, t0], [x + b * 0.32, t1], [x + b, t1], [x + a, t0])];
  return { line, poly, block };
};
const mirrored = (left) => [...left, ...[...left].reverse().map(([x, t]) => [-x, t])];
// Terraces with a staircase up the front and a golden shrine on top.
function temple(cx, w, y, tone) {
  const { line, poly, block } = pieces(cx, w, y);
  const tiers = [[1, 0.93], [0.79, 0.72], [0.58, 0.51], [0.37, 0.31]].map(([a, b], i) => [a, b, i * 0.2, (i + 1) * 0.2]);
  const steps = Array.from({ length: 15 }, (_, i) => (i + 1) * 0.05);
  const wide = (t) => 0.15 - t * 0.05;
  return {
    outline: `${line(mirrored([...tiers.flatMap(([a, b, t0, t1]) => [[-a, t0], [-b, t1]]), [-0.18, 0.8], [-0.18, 0.93], [-0.24, 0.93], [-0.24, 1]]))}Z`,
    body: [...tiers.flatMap(([a, b, t0, t1]) => block(['face', tone], 0, a, b, t0, t1)),
      shape('course', tiers.slice(0, -1).map(([, b, , t1]) => line([[-b, t1], [b, t1]])).join('')),
      poly('stair', [-wide(0), 0], [-wide(0.8), 0.8], [wide(0.8), 0.8], [wide(0), 0]), shape('tread', steps.map((t) => line([[-wide(t), t], [wide(t), t]])).join(''))],
    cap: [...block(['cap', ''], 0, 0.18, 0.18, 0.8, 0.93), ...block(['cap', ''], 0, 0.24, 0.24, 0.93, 1), poly('door', [-0.055, 0.8], [-0.055, 0.9], [0.055, 0.9], [0.055, 0.8])],
  };
}
// Three steep pyramids side by side, with a gate before the tallest.
function nubian(cx, w, y, tone) {
  const { line, poly, block } = pieces(cx, w, y);
  const tip = (x, a, top) => block(['cap', ''], x, a * 0.2, 0, top * 0.8, top);
  return {
    outline: `${line([[-0.96, 0], [-0.66, 0.62], [-0.437, 0.159], [0, 1], [0.437, 0.159], [0.66, 0.62], [0.96, 0]])}Z`,
    body: [...block(['face', 'pale'], -0.66, 0.3, 0, 0, 0.62), ...block(['face', 'pale'], 0.66, 0.3, 0, 0, 0.62), ...tip(-0.66, 0.3, 0.62), ...tip(0.66, 0.3, 0.62),
      ...block(['face', tone], 0, 0.52, 0, 0, 1),
      poly('stair', [-0.2, 0], [-0.17, 0.2], [-0.05, 0.2], [-0.05, 0.15], [0.05, 0.15], [0.05, 0.2], [0.17, 0.2], [0.2, 0]), poly('door', [-0.05, 0], [-0.05, 0.11], [0.05, 0.11], [0.05, 0])],
    cap: tip(0, 0.52, 1),
  };
}
// A tower with one ramp winding up around it.
function spiral(cx, w, y, tone) {
  const { line, poly } = pieces(cx, w, y);
  const turns = [0.96, 0.77, 0.58, 0.39].map((a, i) => ({ a, b: a - 0.095, low: i * 0.2, high: (i + 1) * 0.2, slant: 0.1 }));
  const id = `drum-${++drums}`;
  const wall = ({ a, b, low, high, slant }, i) => [[-a, low], [-a, high], [b, high + slant], [b, i ? low + slant : 0]];
  const last = turns.at(-1);
  return {
    outline: `${line([...turns.flatMap(({ a, low, high }) => [[-a, low], [-a, high]]), [-0.2, last.high + 0.02], [-0.13, 0.92], [0, 1], [0.13, 0.92], [0.2, last.high + 0.06], ...[...turns].reverse().flatMap(({ b, low, high, slant }, i) => [[b, high + slant], [b, i === 3 ? 0 : low + slant]])])}Z`,
    body: [el('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: cx - w / 2, x2: cx + w / 2, y1: 0, y2: 0 }, ...[[0, 'mid'], [0.3, 'lit'], [0.6, 'mid'], [0.92, 'dark']].map(([offset, shade]) => el('stop', { offset, class: `stone ${tone} ${shade}` }))),
      ...[...turns].reverse().flatMap((t) => { const i = turns.indexOf(t); const node = poly('', ...wall(t, i)); node.setAttribute('fill', `url(#${id})`); return [node, poly('stair', [-t.a, t.high - 0.035], [-t.a, t.high], [t.b, t.high + t.slant], [t.b, t.high + t.slant - 0.035])]; })],
    cap: [poly('cap lit', [-0.2, 0.82], [-0.13, 0.92], [0, 1], [0.04, 0.92], [0.06, 0.845]), poly('cap dark', [0.06, 0.845], [0.04, 0.92], [0, 1], [0.13, 0.92], [0.2, 0.86])],
  };
}
// An obelisk on a broad base, between two small ones.
function obelisk(cx, w, y, tone) {
  const { line, block } = pieces(cx, w, y);
  return {
    outline: `${line(mirrored([[-1, 0], [-0.84, 0.26], [-0.75, 0.26], [-0.72, 0.52], [-0.68, 0.58], [-0.64, 0.52], [-0.61, 0.26], [-0.46, 0.26], [-0.38, 0.4], [-0.15, 0.4], [-0.1, 0.87], [0, 1]]))}Z`,
    body: [...block(['face', tone], 0, 1, 0.84, 0, 0.26), ...block(['face', tone], 0, 0.46, 0.38, 0.26, 0.4),
      ...[-0.68, 0.68].flatMap((x) => [...block(['face', 'pale'], x, 0.07, 0.04, 0.26, 0.52), ...block(['cap', ''], x, 0.04, 0, 0.52, 0.58)]),
      ...block(['face', 'pale'], 0, 0.15, 0.1, 0.4, 0.87), shape('course', line([[-0.12, 0.7], [0.12, 0.7]]) + line([[-0.135, 0.55], [0.135, 0.55]]))],
    cap: block(['cap', ''], 0, 0.1, 0, 0.87, 1),
  };
}
// A smooth pyramid with something in front of it.
const plain = (cx, w, y, tone) => {
  const { line, block } = pieces(cx, w, y);
  return { outline: `${line([[-1, 0], [0, 1], [1, 0]])}Z`, body: block(['face', tone], 0, 1, CAP, 0, 1 - CAP), cap: block(['cap', ''], 0, CAP, 0, 1 - CAP, 1) };
};
// The sphinx, resting at its foot.
function sphinx(cx, w, y, tone) {
  const { poly } = pieces(cx, w, y);
  const { outline, body, cap } = plain(cx, w, y, tone);
  return { outline, cap, body: [...body,
    poly('stair', [-0.72, 0], [-0.73, 0.04], [-0.69, 0.06], [-0.43, 0.065], [-0.4, 0.15], [-0.43, 0.185], [-0.47, 0.2], [-0.46, 0.235], [-0.48, 0.25], [-0.45, 0.31], [-0.38, 0.35], [-0.28, 0.34], [-0.21, 0.27], [-0.14, 0.15], [0.02, 0.17], [0.28, 0.16], [0.4, 0.12], [0.44, 0.05], [0.5, 0.04], [0.5, 0]),
    poly('face dark pale', [-0.4, 0.065], [-0.38, 0.13], [-0.16, 0.13], [0.02, 0.05], [0.24, 0.05], [0.3, 0.11], [0.39, 0.1], [0.44, 0.05], [0.5, 0.04], [0.5, 0], [-0.72, 0], [-0.72, 0.02], [-0.4, 0.025]),
    poly('cap lit', [-0.45, 0.31], [-0.38, 0.35], [-0.28, 0.34], [-0.21, 0.27], [-0.14, 0.15], [-0.29, 0.13], [-0.33, 0.27], [-0.4, 0.31]), poly('door', [-0.43, 0.262], [-0.39, 0.268], [-0.385, 0.248], [-0.42, 0.244])] };
}
// Seen behind the gate of its temple: two towers with flags.
function gated(cx, w, y, tone) {
  const { line, poly, block } = pieces(cx, w, y);
  const { body, cap } = plain(cx, w, y, tone);
  const tower = (x) => [...block(['face', 'pale'], x, 0.24, 0.2, 0, 0.34), poly('stair', [x - 0.23, 0.34], [x - 0.23, 0.375], [x + 0.23, 0.375], [x + 0.23, 0.34])];
  return { outline: `${line([[-1, 0], [0, 1], [1, 0]])}Z`, cap, body: [...body, ...[-0.44, 0.44].map((x) => shape('tread', line([[x, 0.37], [x, 0.52]]))), ...[-0.44, 0.44].map((x) => poly('cap lit', [x, 0.52], [x + 0.13, 0.49], [x, 0.455])),
    ...tower(-0.34), ...tower(0.34), poly('stair', [-0.12, 0], [-0.12, 0.27], [0.12, 0.27], [0.12, 0]), poly('door', [-0.07, 0], [-0.07, 0.2], [0.07, 0.2], [0.07, 0])] };
}
// A temple gate: two towers with golden tops.
function gate(cx, w, y, tone) {
  const { line, poly, block } = pieces(cx, w, y);
  const both = (f) => [-0.6, 0.6].flatMap(f);
  return {
    outline: `${line(mirrored([[-0.98, 0], [-0.9, 0.88], [-0.94, 0.88], [-0.94, 1], [-0.26, 1], [-0.26, 0.88], [-0.3, 0.88], [-0.257, 0.5]]))}Z`,
    body: [...block(['face', 'pale'], 0, 0.32, 0.32, 0, 0.44), poly('stair', [-0.32, 0.44], [-0.32, 0.5], [0.32, 0.5], [0.32, 0.44]), poly('door', [-0.13, 0], [-0.13, 0.33], [0.13, 0.33], [0.13, 0]),
      ...both((x) => block(['face', tone], x, 0.38, 0.3, 0, 0.88)), shape('course', both((x) => [line([[x - 0.32, 0.66], [x + 0.32, 0.66]]), line([[x - 0.355, 0.28], [x + 0.355, 0.28]])]).join(''))],
    cap: both((x) => block(['cap', ''], x, 0.34, 0.34, 0.88, 1)),
  };
}
// A colossal head of the pharaoh.
function colossus(cx, w, y, tone) {
  const { line, poly, block } = pieces(cx, w, y);
  const cloth = [[-0.6, 0.2], [-0.57, 0.42], [-0.45, 0.8], [-0.26, 0.95]];
  const stripe = (t, a, b) => [[-1, 1], [1, -1]].map(([d]) => line([[d * a, t], [d * b, t + 0.035]])).join('');
  return {
    outline: `${line(mirrored([[-1, 0], [-0.93, 0.15], [-0.6, 0.22], ...cloth.slice(1), [-0.06, 1]]))}Z`,
    body: [poly(`face lit ${tone}`, [-1, 0], [-0.93, 0.15], [-0.6, 0.22], [0.2, 0.22], [0.32, 0]), poly(`face dark ${tone}`, [0.32, 0], [0.2, 0.22], [0.6, 0.22], [0.93, 0.15], [1, 0]),
      poly('face lit pale', ...cloth, [0, 0.985], [0.26, 0.95], [0.3, 0.2]), poly('face dark pale', [0.3, 0.2], [0.26, 0.95], [0.45, 0.8], [0.57, 0.42], [0.6, 0.2]),
      shape('course', [stripe(0.28, 0.59, 0.33), stripe(0.39, 0.57, 0.35), stripe(0.5, 0.54, 0.35), stripe(0.61, 0.5, 0.35)].join('')),
      poly('stair', [-0.32, 0.74], [-0.31, 0.4], [-0.16, 0.24], [0.16, 0.24], [0.31, 0.4], [0.32, 0.74]), poly(`face dark ${tone}`, [0.12, 0.74], [0.09, 0.24], [0.16, 0.24], [0.31, 0.4], [0.32, 0.74]),
      ...[-0.155, 0.155].map((x) => poly('door', [x - 0.09, 0.585], [x, 0.62], [x + 0.09, 0.585], [x, 0.56])), poly('door', [-0.1, 0.385], [0.1, 0.385], [0.06, 0.36], [-0.06, 0.36]), poly(`face dark ${tone}`, [0, 0.58], [-0.05, 0.45], [0.05, 0.45])],
    cap: [poly('cap lit', [-0.37, 0.74], [-0.35, 0.83], [0.12, 0.83], [0.12, 0.74]), poly('cap dark', [0.12, 0.74], [0.12, 0.83], [0.35, 0.83], [0.37, 0.74]), poly('cap lit', [-0.055, 0.83], [-0.075, 0.95], [0, 1], [0.075, 0.95], [0.055, 0.83]), ...block(['cap', ''], 0, 0.06, 0.08, 0.06, 0.28)],
  };
}
// A round tomb of ring upon ring, like a beehive.
function beehive(cx, w, y, tone) {
  const { line, poly, block } = pieces(cx, w, y);
  const arc = (k) => Array.from({ length: 19 }, (_, i) => { const q = (i / 18) * (Math.PI / 2); return [0.94 * k * Math.cos(q), 0.9 * Math.sin(q)]; }); // from the ground to the top
  const at = (t) => 0.94 * Math.sqrt(1 - (t / 0.9) ** 2);
  return {
    outline: `${line([...arc(-1).slice(0, -1), [-0.09, 0.9], [0, 1], [0.09, 0.9], ...arc(1).reverse().slice(1)])}Z`,
    body: [poly(`face lit ${tone}`, ...arc(-1), ...arc(0.34).reverse()), poly(`face dark ${tone}`, ...arc(0.34), ...arc(1).reverse()), shape('course', [0.16, 0.32, 0.48, 0.63, 0.76].map((t) => line([[-at(t), t], [at(t), t]])).join('')),
      poly('stair', [-0.21, 0], [-0.21, 0.32], [0, 0.46], [0.21, 0.32], [0.21, 0]), poly('door', [-0.12, 0], [-0.12, 0.27], [0.12, 0.27], [0.12, 0])],
    cap: [...block(['cap', ''], 0, 0.26, 0.17, 0.84, 0.9), ...block(['cap', ''], 0, 0.09, 0, 0.9, 1)],
  };
}
// A hall of columns with the sun on its roof.
function hall(cx, w, y, tone) {
  const { line, poly, block } = pieces(cx, w, y);
  const sun = Array.from({ length: 24 }, (_, i) => { const q = (i / 24) * 2 * Math.PI; return [0.145 * Math.cos(q), 0.88 + 0.12 * Math.sin(q)]; });
  return {
    outline: `${line(mirrored([[-1, 0], [-1, 0.08], [-0.9, 0.08], [-0.9, 0.58], [-0.98, 0.58], [-0.94, 0.74], [-0.13, 0.76], [-0.145, 0.88], [-0.1, 0.965], [0, 1]]))}Z`,
    body: [...block(['face', tone], 0, 1, 1, 0, 0.08), poly('door', [-0.86, 0.08], [-0.86, 0.6], [0.86, 0.6], [0.86, 0.08]),
      ...[-0.78, -0.47, -0.16, 0.16, 0.47, 0.78].flatMap((x) => [...block(['face', 'pale'], x, 0.085, 0.07, 0.08, 0.5), poly('stair', [x - 0.07, 0.48], [x - 0.12, 0.58], [x + 0.12, 0.58], [x + 0.07, 0.48])]),
      ...block(['face', tone], 0, 0.98, 0.94, 0.58, 0.74)],
    cap: [poly('cap dark', ...sun), poly('cap lit', ...sun.map(([x, t]) => [x * 0.78 - 0.02, 0.88 + (t - 0.88) * 0.78 + 0.01])), poly('cap lit', [-0.15, 0.8], [-0.52, 0.86], [-0.42, 0.77], [-0.12, 0.76]), poly('cap dark', [0.15, 0.8], [0.52, 0.86], [0.42, 0.77], [0.12, 0.76])],
  };
}
// Which design a building gets, in the order they are built: never one that is still standing in the banner (see `standing`),
// and of the others the one not built for longest. `looks` names designs that differ only in detail: a building that will stay
// is unlike all the others there as long as that is possible, and so is one that makes way again. Once every
// design is standing, they take turns.
const roomFor = (finished) => Math.max(4, Math.floor(finished / 10)); // how many finished buildings the banner shows
const chosen = new Map(); // looks, or the number of designs -> { picks, stack, latest }
export function turn(number, designs, looks) {
  const key = looks?.join() ?? designs;
  if (!chosen.has(key)) chosen.set(key, { picks: [], stack: [], latest: Array(designs).fill(-1) });
  const { picks, stack, latest } = chosen.get(key);
  for (let n = picks.length; n <= number; n++) {
    const makesWay = stack.length === roomFor(n + 1); // the newest one goes when this one is finished
    const full = stack.length >= designs; // nothing left to choose from: simply take turns
    const cost = (d) => {
      if (full) return latest[d];
      if (stack.includes(d)) return 1e9;
      return (looks ? stack.filter((x) => looks[x] === looks[d]).length * 1e4 : 0) + latest[d];
    };
    let best = 0;
    for (let d = 1; d < designs; d++) if (cost(d) < cost(best)) best = d;
    picks.push(best);
    latest[best] = n;
    if (makesWay) stack.pop();
    stack.push(best);
  }
  return picks[number];
}
// The lighthouse of Alexandria: three towers on top of each other, a golden fire on the last.
function lighthouse(cx, w, y, tone) {
  const { line, poly, block } = pieces(cx, w, y);
  const windows = [[0, 0.2], [0, 0.32], [0, 0.44], [0, 0.63]].map(([x, t]) => poly('door', [x - 0.025, t], [x - 0.025, t + 0.055], [x + 0.025, t + 0.055], [x + 0.025, t]));
  return {
    outline: `${line(mirrored([[-0.96, 0], [-0.93, 0.15], [-0.42, 0.15], [-0.36, 0.52], [-0.4, 0.52], [-0.4, 0.56], [-0.25, 0.56], [-0.22, 0.75], [-0.26, 0.75], [-0.26, 0.79], [-0.13, 0.79], [-0.12, 0.87], [-0.17, 0.9], [-0.07, 0.92], [0, 1]]))}Z`,
    body: [...block(['face', tone], 0, 0.96, 0.93, 0, 0.15), shape('course', line([[-0.94, 0.1], [0.94, 0.1]])), ...[-0.72, 0.72].map((x) => poly('door', [x - 0.05, 0], [x - 0.05, 0.075], [x + 0.05, 0.075], [x + 0.05, 0])),
      ...block(['face', 'pale'], 0, 0.42, 0.36, 0.15, 0.52), ...block(['face', tone], 0, 0.25, 0.22, 0.56, 0.75), ...block(['face', 'pale'], 0, 0.13, 0.12, 0.79, 0.87),
      poly('stair', [-0.4, 0.52], [-0.4, 0.56], [0.4, 0.56], [0.4, 0.52]), poly('stair', [-0.26, 0.75], [-0.26, 0.79], [0.26, 0.79], [0.26, 0.75]),
      poly('stair', [-0.13, 0], [-0.09, 0.15], [0.09, 0.15], [0.13, 0]), ...windows],
    cap: [poly('cap dark', [-0.17, 0.9], [-0.12, 0.87], [0.12, 0.87], [0.17, 0.9]), poly('cap lit', [-0.1, 0.9], [-0.11, 0.94], [-0.05, 0.96], [0, 1], [0.03, 0.96], [0.1, 0.95], [0.09, 0.9])],
  };
}
// Terraces of columns below a cliff, with a long ramp.
function terraces(cx, w, y, tone) {
  const { line, poly, block } = pieces(cx, w, y);
  const cliff = [[-1, 0], [-0.97, 0.48], [-0.82, 0.7], [-0.63, 0.66], [-0.42, 0.9], [-0.18, 0.86], [0.04, 1], [0.3, 0.83], [0.52, 0.89], [0.76, 0.6], [0.95, 0.5], [1, 0]];
  const floors = [[0.95, 0, 0.2, 8], [0.76, 0.2, 0.39, 6], [0.54, 0.39, 0.56, 4]];
  const gaps = floors.flatMap(([a, low, high, n]) => [-1, 1].flatMap((side) => Array.from({ length: n }, (_, i) => { const x = side * (0.17 + ((i + 0.5) * (a - 0.2)) / n); const half = ((a - 0.2) / n) * 0.3; return poly('door', [x - half, low + 0.01], [x - half, high - 0.065], [x + half, high - 0.065], [x + half, low + 0.01]); })));
  return {
    outline: `${line(cliff)}Z`,
    body: [poly(`face lit ${tone}`, ...cliff), poly(`face dark ${tone}`, [0.04, 1], [0.3, 0.83], [0.52, 0.89], [0.76, 0.6], [0.95, 0.5], [1, 0], [0.42, 0], [0.3, 0.6]), poly(`face dark ${tone}`, [-0.63, 0.66], [-0.42, 0.9], [-0.44, 0.6], [-0.56, 0.56]),
      ...floors.flatMap(([a, low, high]) => [...block(['face', 'pale'], 0, a, a, low, high), poly('stair', [-a - 0.02, high - 0.035], [-a - 0.02, high], [a + 0.02, high], [a + 0.02, high - 0.035])]), ...gaps,
      poly('stair', [-0.13, 0], [-0.075, 0.39], [0.075, 0.39], [0.13, 0]), shape('tread', Array.from({ length: 9 }, (_, i) => line([[-0.12 + i * 0.005, (i + 1) * 0.038], [0.12 - i * 0.005, (i + 1) * 0.038]])).join('')), poly('door', [-0.05, 0.39], [-0.05, 0.5], [0.05, 0.5], [0.05, 0.39])],
    cap: [...block(['cap', ''], 0, 0.17, 0.17, 0.56, 0.6), ...block(['cap', ''], 0, 0.14, 0, 0.6, 0.7)],
  };
}
// Four seated kings cut out of the rock.
function cliff(cx, w, y, tone) {
  const { line, poly, block } = pieces(cx, w, y);
  const king = (x) => [poly('door', [x - 0.145, 0], [x - 0.13, 0.7], [x + 0.13, 0.7], [x + 0.145, 0]),
    ...block(['face', 'pale'], x, 0.12, 0.12, 0, 0.09), ...[-0.055, 0.055].flatMap((d) => block(['face', 'pale'], x + d, 0.045, 0.045, 0.09, 0.3)), poly('stair', [x - 0.12, 0.27], [x - 0.12, 0.33], [x + 0.12, 0.33], [x + 0.12, 0.27]),
    ...block(['face', 'pale'], x, 0.095, 0.125, 0.33, 0.52), poly('stair', [x - 0.1, 0.5], [x - 0.09, 0.62], [x - 0.05, 0.69], [x + 0.05, 0.69], [x + 0.09, 0.62], [x + 0.1, 0.5]), poly(`face dark ${tone}`, [x - 0.045, 0.52], [x - 0.05, 0.63], [x + 0.05, 0.63], [x + 0.045, 0.52]),
    ...block(['cap', ''], x, 0.05, 0.035, 0.69, 0.79)];
  return {
    outline: `${line(mirrored([[-1, 0], [-0.88, 0.92], [-0.92, 0.92], [-0.92, 1]]))}Z`,
    body: [...block(['face', tone], 0, 1, 0.88, 0, 0.92), shape('course', line([[-0.89, 0.85], [0.89, 0.85]])), ...[-0.68, -0.36, 0.36, 0.68].flatMap(king),
      poly('stair', [-0.13, 0], [-0.13, 0.36], [0.13, 0.36], [0.13, 0]), poly('door', [-0.085, 0], [-0.085, 0.3], [0.085, 0.3], [0.085, 0])],
    cap: block(['cap', ''], 0, 0.92, 0.92, 0.92, 1),
  };
}
// The falcon Horus on his pedestal, with a golden crown.
function falcon(cx, w, y, tone) {
  const { line, poly, block } = pieces(cx, w, y);
  const bird = [[-0.26, 0.24], [-0.27, 0.29], [-0.15, 0.31], [-0.25, 0.43], [-0.29, 0.56], [-0.26, 0.66], [-0.37, 0.67], [-0.4, 0.71], [-0.3, 0.77], [-0.2, 0.83], [-0.04, 0.83], [0.06, 0.76], [0.1, 0.66], [0.24, 0.54], [0.36, 0.4], [0.52, 0.24]];
  return {
    outline: `${line([[-0.96, 0], [-0.94, 0.1], [-0.72, 0.1], [-0.7, 0.24], ...bird.slice(0, 10), [-0.24, 0.9], [-0.14, 1], [0.06, 0.97], [-0.04, 0.83], ...bird.slice(11), [0.7, 0.24], [0.72, 0.1], [0.94, 0.1], [0.96, 0]])}Z`,
    body: [...block(['face', tone], 0, 0.96, 0.94, 0, 0.1), ...block(['face', tone], 0, 0.72, 0.7, 0.1, 0.2), poly('stair', [-0.74, 0.2], [-0.74, 0.24], [0.74, 0.24], [0.74, 0.2]),
      poly('face lit pale', ...bird), poly('face dark pale', [0.06, 0.76], [0.1, 0.66], [0.24, 0.54], [0.36, 0.4], [0.52, 0.24], [0.2, 0.24], [0.02, 0.38], [-0.08, 0.56], [-0.04, 0.68]),
      shape('course', [[0.02, 0.6, 0.3, 0.34], [0, 0.53, 0.25, 0.29], [0.02, 0.45, 0.2, 0.26]].map(([a, t, b, u]) => line([[a, t], [b, u]])).join('')), poly('stair', [-0.26, 0.66], [-0.37, 0.67], [-0.4, 0.71], [-0.3, 0.75]),
      poly('door', [-0.24, 0.735], [-0.18, 0.76], [-0.12, 0.735], [-0.18, 0.715]), poly('door', [-0.19, 0.715], [-0.2, 0.65], [-0.165, 0.65], [-0.155, 0.715])],
    cap: [poly('cap lit', [-0.26, 0.8], [-0.24, 0.9], [-0.14, 1], [-0.09, 0.92], [-0.05, 0.82]), poly('cap dark', [-0.05, 0.82], [-0.09, 0.92], [0.06, 0.97], [0, 0.82])],
  };
}
// The boat of the sun, set on a plinth.
function barque(cx, w, y, tone) {
  const { line, poly, block } = pieces(cx, w, y);
  const keel = [[-0.98, 0.66], [-0.92, 0.46], [-0.7, 0.3], [-0.4, 0.22]];
  const deck = [[-0.45, 0.38], [-0.74, 0.44], [-0.87, 0.55]];
  const sun = (from, to) => Array.from({ length: 13 }, (_, i) => { const q = from + ((to - from) * i) / 12; return [0.13 * Math.cos(q), 0.892 + 0.108 * Math.sin(q)]; });
  return {
    outline: `${line(mirrored([[-0.7, 0], [-0.66, 0.22], [-0.7, 0.3], [-0.92, 0.46], [-0.98, 0.66], ...[...deck].reverse(), [-0.26, 0.38], [-0.24, 0.7], [-0.3, 0.7], [-0.27, 0.78], [-0.07, 0.8], [-0.13, 0.89], [-0.09, 0.97], [0, 1]]))}Z`,
    body: [...block(['face', tone], 0, 0.7, 0.66, 0, 0.18), poly('stair', [-0.7, 0.18], [-0.7, 0.22], [0.7, 0.22], [0.7, 0.18]), ...[-0.5, 0.5].map((x) => poly('door', [x - 0.06, 0], [x - 0.06, 0.11], [x + 0.06, 0.11], [x + 0.06, 0])),
      poly('face lit pale', ...mirrored(keel), ...mirrored([...deck].reverse()).reverse()),
      poly('face dark pale', [0.98, 0.66], [0.92, 0.46], [0.7, 0.3], [0.4, 0.22], [-0.4, 0.22], [-0.7, 0.3], [0.5, 0.31], [0.8, 0.44]), shape('course', line([[-0.8, 0.43], [-0.45, 0.33], [0.45, 0.33], [0.8, 0.43]])),
      ...block(['face', tone], 0, 0.24, 0.24, 0.37, 0.7), poly('door', [-0.09, 0.38], [-0.09, 0.6], [0.09, 0.6], [0.09, 0.38]), shape('tread', [-0.62, -0.5, 0.5, 0.62].map((x) => line([[x, 0.42], [x * 1.25, 0.12]])).join(''))],
    cap: [...block(['cap', ''], 0, 0.3, 0.27, 0.7, 0.78), poly('cap lit', ...sun(0, 2 * Math.PI)), poly('cap dark', ...sun(-1.2, 1.2)), ...[-1, 1].map((d) => poly(d < 0 ? 'cap lit' : 'cap dark', [d * 0.98, 0.66], [d * 0.945, 0.54], [d * 0.87, 0.55]))],
  };
}
// `draw` makes its own shape. For the others `side` lists [half width, height] from the ground up, both as shares of the whole.
const smooth = [[1, 0], [0, 1]];
const stepped = [...Array.from({ length: 5 }, (_, i) => [[1 - i * 0.18, i * 0.164], [1 - i * 0.18, (i + 1) * 0.164]]).flat(), [CAP, 1 - CAP], [CAP, 1]]; // flat on top
const DESIGNS = [
  { side: smooth, tone: 'sand', sign: ['M12 11C7.500 8 8 2.500 12 2.500S16.500 8 12 11ZM12 11v11M6 13.500h12'] }, // ankh, life
  { draw: gate, tone: 'sand', signAt: [-0.63, 0.47, 0.13], sign: ['M2.500 10C7 5.500 16 5 22 9.500 16 13.500 7 14 2.500 10ZM2.500 6.500C8 2.500 16 2.500 21.500 5.500M10 13L8 20M14 13c.5 4.500 4 6.500 7.500 4.500', 'M14.200 9.500a2.200 2.200 0 1 0-4.400 0 2.200 2.200 0 1 0 4.400 0Z'] }, // eye of Horus
  { draw: temple, tone: 'sand', signAt: [-0.52, 0.1, 0.085], sign: ['M12 21V12M12 12C8 10 7 6 7 3c3 1 5 4 5 9 0-5 2-8 5-9 0 3-1 7-5 9M12 12C8 13 4 11 2.500 7.500M12 12c4 1 8-1 9.500-4.500'] }, // lotus, rebirth
  { draw: hall, tone: 'rose', signAt: [-0.62, 0.66, 0.075], sign: ['M17 8a5 5 0 1 0-10 0 5 5 0 1 0 10 0ZM12 15.500V22M7.500 14.500l-3.500 6M16.500 14.500l3.500 6'] }, // sun with its rays
  { draw: spiral, tone: 'sand', signAt: [-0.3, 0.115, 0.095], sign: ['M12 11V2M12 11l8.500-3M12 11l5.500 10M12 11L6.500 21M12 11L3.500 8'] }, // star
  { draw: round, tone: 'sand', signAt: [-0.1, 0.375, 0.125], sign: ['M18 9a6 6 0 1 0-12 0 6 6 0 1 0 12 0ZM4.500 19.500h15M8.800 14.200L7 19.500M15.200 14.200l1.800 5.300'] }, // shen ring, eternity
  { draw: hexagonal, tone: 'pale', signAt: [0, 0.27, 0.15], sign: ['M8 22L10 10h4l2 12M5 22h14M6 3h12M6 6.500h12M6 10h12M10 3v7M14 3v7'] }, // djed pillar, stability
  { draw: beehive, tone: 'sand', signAt: [-0.5, 0.24, 0.1], sign: ['M12 8c4 0 5.500 3 5.500 6.500S15 21.500 12 21.500 6.500 18 6.500 14.500 8 8 12 8ZM12 12v9.500M6.800 12h10.400M9 8c0-2.500 1.200-3.500 3-3.500S15 5.500 15 8M6.500 12L2.500 8.500M6.500 16.500l-4 2.500M17.500 12l4-3.500M17.500 16.500l4 2.500'] }, // scarab
  { draw: nubian, tone: 'rose', signAt: [-0.09, 0.42, 0.1], sign: ['M5 3v9c0 4 3 6 7 6s7-2 7-6V3M3 3h4M17 3h4M12 18v4'] }, // raised arms, the ka
  { side: stepped, tone: 'sand', sign: ['M2 8l3.300-4 3.400 4L12 4l3.300 4 3.400-4L22 8M2 14l3.300-4 3.400 4 3.300-4 3.300 4 3.400-4 3.300 4M2 20l3.300-4 3.400 4 3.300-4 3.300 4 3.400-4 3.300 4'] }, // water
  { draw: obelisk, tone: 'rose', signAt: [-0.3, 0.13, 0.115], sign: ['M9 22V8a4 4 0 1 1 8 0v2.500M6 22h6'] }, // crook, kingship
  { draw: colossus, tone: 'rose', signAt: [-0.78, 0.08, 0.075], sign: ['M12 22.500V7M12 2c4.500 2.500 5.500 8 4.300 15-1.800 1.300-6.800 1.300-8.600 0C6.500 10 7.500 4.500 12 2ZM12 10.500L8 8M12 14.500l-4.500-2.500M12 10.500L16 8M12 14.500l4.500-2.500'] }, // feather of Maat
  { side: [[1, 0], [0.64, 0.5], [0, 1]], tone: 'sand', sign: ['M12 3v18M5 7c0 5 3 7 7 7s7-2 7-7M8 21h8M12 3l-2 3M12 3l2 3'] }, // the bent pyramid, with a trident
  { draw: sphinx, tone: 'rose', signAt: [-0.12, 0.52, 0.12], sign: ['M17 9a5 5 0 1 0-10 0 5 5 0 1 0 10 0ZM2 9c2 4 5 6 10 6s8-2 10-6'] }, // sun in its boat
  { draw: gated, tone: 'sand', signAt: [-0.09, 0.55, 0.12], sign: ['M3 9c4-4 7-1 9 1 2-2 5-5 9-1M12 10v10M9 20h6'] }, // vulture
  { draw: lighthouse, tone: 'sand', signAt: [-0.4, 0.075, 0.075], sign: ['M12 2.500c1 4 5.500 6 5.500 11a5.500 5.500 0 1 1-11 0c0-3 2-4 2.500-6.500 1.500 1 2.200 2 2.300 3.500C12.500 8 12.700 5.500 12 2.500ZM6 22h12'] }, // fire
  { draw: terraces, tone: 'rose', signAt: [-0.4, 0.71, 0.1], sign: ['M2 19c1.500-8.500 5-10 7.200-5.500 1.500 2.800 4.100 2.800 5.600 0C17 9 20.500 10.500 22 19ZM15.500 7a3.500 3.500 0 1 0-7 0 3.500 3.500 0 1 0 7 0Z'] }, // the horizon
  { draw: cliff, tone: 'sand', signAt: [0, 0.6, 0.105], sign: ['M9 2.500h6a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4v-8a4 4 0 0 1 4-4ZM5 22h14M9 7.500h6M9 13.500l3-2.500 3 2.500'] }, // a name in its ring
  { draw: falcon, tone: 'sand', signAt: [-0.5, 0.15, 0.06], sign: ['M12.500 6L10 22M7.500 22l2.500-3 2.500 3M12.500 6L6 7.500 8 3h7.500L19 7.500'] }, // sceptre, power
  { draw: barque, tone: 'rose', signAt: [0, 0.095, 0.085], sign: ['M2 17c3-5 5 2 8-1.500S8.500 8 12.500 6 19 7.500 18 11M18 11l3.500 1M12.500 6C11 3 15 1.500 16.500 4'] }, // cobra
];
const TRIANGLES = [sphinx, gated, hexagonal, nubian];
const LOOKS = DESIGNS.map(({ side, draw }, i) => (TRIANGLES.includes(draw) || side?.length < 4 ? 'triangle' : i)); // two or three corners: smooth and bent
const design = (number) => DESIGNS[turn(number, DESIGNS.length, LOOKS)];
const RIDGE = 0.32; // where the lit side meets the shaded one, as a share of the half width
const SIGN_AT = 0.33;
function widthAt(side, t) {
  let k = side.findIndex(([, at]) => at > t);
  if (k < 1) k = side.length - 1;
  const [[w0, t0], [w1, t1]] = [side[k - 1], side[k]];
  return w0 + ((w1 - w0) * (t - t0)) / (t1 - t0);
}
function outline(cx, w, y, { side, draw, tone }) {
  if (draw) return draw(cx, w, y, tone).outline;
  const at = ([half, t], dir) => `${(cx + (dir * half * w) / 2).toFixed(1)} ${(y - t * w * 0.6).toFixed(1)}`;
  return `M${[...side.map((p) => at(p, -1)), ...[...side].reverse().map((p) => at(p, 1))].join('L')}Z`;
}
const carve = (sign, x, y, size) => el('g', { class: 'sign', transform: `translate(${(x - size / 2).toFixed(1)} ${(y - size / 2).toFixed(1)}) scale(${(size / 24).toFixed(3)})` }, ...sign.map((d) => el('path', { d })));
function pyramid(cx, w, y, number) {
  const { side, tone, sign, draw, signAt } = design(number);
  if (draw) {
    const [dx, t, scale] = signAt;
    const { body, cap } = draw(cx, w, y, tone);
    return [...body, carve(sign, cx + (dx * w) / 2, y - t * w * 0.6, w * scale), ...cap];
  }
  const at = (half, t, dir) => `${(cx + (dir * half * w) / 2).toFixed(1)} ${(y - t * w * 0.6).toFixed(1)}`;
  const face = (points, from, to) => `M${[...points.map(([half, t]) => at(half, t, from)), ...[...points].reverse().map(([half, t]) => at(half, t, to))].join('L')}Z`;
  const cap = [[widthAt(side, 1 - CAP), 1 - CAP], side.at(-1)];
  const lines = side === stepped ? [1, 2, 3, 4].map((i) => i * 0.164) : []; // the edges of the steps
  const size = w * 0.155;
  const half = widthAt(side, SIGN_AT);
  const x = cx - (half * w * (1 - RIDGE)) / 4;
  return [
    shape(`face lit ${tone}`, face(side, -1, RIDGE)), shape(`face dark ${tone}`, face(side, RIDGE, 1)),
    ...(lines.length ? [shape('course', lines.map((t) => `M${at(widthAt(side, t), t, -1)}L${at(widthAt(side, t), t, 1)}`).join(''))] : []),
    carve(sign, x, y - SIGN_AT * w * 0.6, size),
    shape('cap lit', face(cap, -1, RIDGE)), shape('cap dark', face(cap, RIDGE, 1)),
  ];
}
// The same pyramid, built up from the ground as far as `count` stones reach, over a faint outline of the whole.
let clips = 0;
function rising(cx, w, y, count, number, fresh) {
  const h = w * 0.6;
  const built = (h * count) / STONES_PER_PYRAMID;
  const id = `built-${++clips}`;
  const level = el('rect', { x: cx - w / 2, y: y - built, width: w, height: built });
  if (fresh) { level.setAttribute('class', 'rise'); level.style.setProperty('--step', `${h / STONES_PER_PYRAMID}px`); }
  return [
    shape('plan', outline(cx, w, y, design(number))),
    el('clipPath', { id }, level),
    el('g', { 'clip-path': `url(#${id})` }, ...pyramid(cx, w, y, number)),
  ];
}
export const gradient = (id, a, ...stops) => el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1, ...a }, ...stops.map(([o, c]) => el('stop', { offset: o, class: c })));

export function smallPyramid(total) {
  const now = total % STONES_PER_PYRAMID || (total ? STONES_PER_PYRAMID : 0);
  return el('svg', { viewBox: '0 0 80 50', class: 'mini', 'aria-hidden': 'true' }, ...rising(40, 80, 49, now, Math.max(0, Math.ceil(total / STONES_PER_PYRAMID) - 1)));
}

// Which finished pyramids stand in the banner: one for every ten finished, and at least four (`roomFor`). Last in, first out: a new one
// takes the place of the one before it, and when there is room for one more, that one stays for good.
export function standing(done) {
  const stack = [];
  for (let n = 0; n < done; n++) {
    if (stack.length === roomFor(n + 1)) stack.pop();
    stack.push(n);
  }
  return stack;
}
// Where each place in that stack is. How much of the scene the banner shows, and how much of that the text covers, depends on
// the width of the board, so there are several layouts, and egypt.css picks one: from 1235 px, up to 1049, up to 764, from 1440,
// from 1740, and from 1050 to 1234. `big` is where the ones too tall to stand below the text may begin, `from` where the others may;
// only a few of those go below the text, to keep it calm there.
const CENTRE = { x: 960, w: 270 }; // the pyramid being built
export const LAYOUTS = [{ from: 200, to: 1570, big: 610, size: 1 }, { from: 580, to: 1570, big: 922, size: 0.8 }, { from: 650, to: 1270, big: 650, size: 0.6 },
  { from: -130, to: 1570, big: 305, size: 1 }, { from: -300, to: 1570, big: 105, size: 1 }, { from: 375, to: 1570, big: 780, size: 0.8 }];
const WIDTHS = [270, 200, 150, 116, 176, 92, 132, 76, 104, 66];
export const widthOf = (i) => WIDTHS[i] ?? 38 + 40 * 0.93 ** (i - WIDTHS.length) + (i % 3) * 6;
const BELOW_TEXT = 3;
const places = LAYOUTS.map(() => []);
export function placeOf(layout, i) {
  const { from, to, big, size } = LAYOUTS[layout];
  const taken = places[layout];
  while (taken.length <= i) {
    const w = widthOf(taken.length) * size;
    const below = taken.filter((o) => o.x - o.w / 2 < big).length;
    let best = { score: -Infinity };
    for (let x = (w > 80 || below >= BELOW_TEXT ? big : from) + w / 2; x <= to - w / 2; x += 4) {
      // How far its tip is clear of the others: 0 is just hidden, 1 is not touching.
      const score = Math.min(...[CENTRE, ...taken].map((o) => (Math.abs(x - o.x) - Math.abs(o.w - w) / 2) / Math.min(o.w, w)));
      if (score > best.score) best = { x, w, score };
    }
    taken.push(best);
  }
  return taken[i];
}
const palm = (x, y, s) => el('g', { class: 'palm', transform: `translate(${x} ${y}) scale(${s})` },
  shape('trunk', 'M0 0C2-16 1-30 6-46'), shape('frond', 'M6-46C-4-54-14-52-20-42M6-46C-2-60-12-62-20-58M6-46C6-60 0-68-6-70M6-46C10-60 18-66 24-66M6-46C16-56 26-56 32-48M6-46C16-48 24-42 26-34M6-46C0-46-8-40-10-32'));

export function scene(total, fresh) {
  const done = Math.floor(total / STONES_PER_PYRAMID);
  const far = standing(done).map((number, i) => ({ number, i, w: widthOf(i) })).sort((a, b) => a.w - b.w).map(({ number, i, w }) => {
    const node = el('g', { class: 'far' }, ...pyramid(0, w, 0, number));
    LAYOUTS.forEach((l, k) => node.style.setProperty(`--x${k}`, `${placeOf(k, i).x}px`));
    node.style.setProperty('--y', `${(206 + w / 27).toFixed(1)}px`); // the farther, the nearer to the horizon
    return node;
  });
  // Pyramids, moon and palms are drawn at three quarters of their size, standing on the same ground.
  const small = (...kids) => el('g', { transform: 'translate(330 57.7) scale(.74)' }, ...kids);
  const stars = [[610, 40], [668, 92], [724, 26], [790, 66], [846, 22], [900, 48], [1010, 18], [1030, 62], [1290, 30], [1345, 74], [1392, 24], [1450, 58], [1518, 34], [1560, 84], [520, 22], [470, 70]];
  return el('svg', { viewBox: '0 62 1600 198', class: 'scene', preserveAspectRatio: 'xMaxYMax slice', 'aria-hidden': 'true' },
    el('defs', {},
      gradient('sky', {}, [0, 'sky-a'], [0.62, 'sky-b'], [1, 'sky-c']),
      gradient('sand', {}, [0, 'sand-a'], [1, 'sand-b']),
      gradient('haze', {}, [0, 'haze-a'], [1, 'haze-b']),
      el('radialGradient', { id: 'glow' }, el('stop', { offset: 0, class: 'glow-a' }), el('stop', { offset: 1, class: 'glow-b' }))),
    el('rect', { y: 62, width: 1600, height: 198, fill: 'url(#sky)' }),
    ...stars.map(([cx, cy], i) => el('circle', { cx, cy: 70 + cy * 0.7, r: i % 4 ? 0.9 : 1.5, class: 'star' })),
    small(el('circle', { cx: 1130, cy: 88, r: 165, fill: 'url(#glow)' }), el('circle', { cx: 1130, cy: 88, r: 46, class: 'orb' })),
    shape('ridge', 'M0 204c130-22 250-10 380-14s250-20 400-10 270 10 420-2 280-6 400 6v76H0Z'),
    small(...far),
    el('rect', { y: 162, width: 1600, height: 62, fill: 'url(#haze)' }),
    shape('ground', 'M0 214c220-12 420 2 640 0s420-8 960 2v44H0Z'),
    small(...rising(960, 270, 222, total % STONES_PER_PYRAMID, done, fresh), palm(768, 226, 0.85), palm(790, 230, 0.62), palm(1556, 226, 1)),
    shape('front', 'M0 232c260-14 470 4 760-4s500-6 840 6v26H0Z'));
}
