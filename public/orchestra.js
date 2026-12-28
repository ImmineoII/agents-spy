// Artwork for the Orchestra look: a night at the opera. The session is the conductor, its agents are the players,
// and the tokens a project uses build concert halls.
import { LAYOUTS, el, gradient, placeOf, standing, turn, widthOf } from '/egypt.js';

const UNIT = 42; // notes for one hall
export const part = (cls, d, more) => el('path', { class: cls, d, ...more });
export const group = (attrs, ...kids) => el('g', attrs, ...kids);

// ---------- portraits, in profile ----------
export const HEAD = 'M12 17C11.500 10 16 6.800 21 6.800C26 6.800 28 10.500 28.200 14.600L31.400 19.300C31.600 20 30.300 20.200 29.400 20.300L29.900 21.800 29 22.700 29.500 23.900C29.400 25.600 28.600 26.600 27 26.800L23.500 27.200V33.500H15V26C13 23.500 12.200 20.500 12 17Z';
const coat = () => [part('coat', 'M1 40C3 34.500 9.500 32 16 31L23.500 31C29.500 32 34.500 35 36 40Z'), part('shirt', 'M17.500 31.500L24 31.300 27.500 40H21Z')];
export const EYE = 'M23.700 17.800C24.700 16.700 26.500 16.700 27.500 17.900C26.500 18.700 24.700 18.700 23.700 17.800Z';
// The twelve people who work in every illustrated theme, each in the clothes of the theme: nobody looks like anybody else.
const HAIR = [
  ['M12 18.500C9.500 9 15.500 4.300 21.500 5C26 5.500 28.500 8.500 28.300 11.800C23.500 12.300 20.500 13.500 18.800 17.500L15.500 20.500Z', 'M12.500 11a4.800 4.800 0 1 0-9.600 0 4.800 4.800 0 1 0 9.600 0Z'], // a bun
  ['M12.500 21C10 11.500 13 5 21 5C26.500 5 28.800 8.500 28.300 11.500C24.500 10.500 20.500 11 19 13L17.800 18.500 15.500 18Z'], // short
  ['M28.500 11.500C30 8 27 4.500 23.500 5.300C21.500 2.800 17 3 15.500 5.300C11.500 4.800 8.800 8 10 11.500C7.300 13.500 7.500 17.800 10 19.300C9.800 22.500 12.500 24.500 15 23.500L17.500 18.500C18.500 15 21 12.500 28.500 11.500Z'], // curls
  ['M28.300 11.800C27.500 6.500 23.500 4.300 18.500 5C10.500 6 9 13 9.500 20C9.800 25.500 7.500 28.500 6 31C10.500 33 15.500 31.500 16.500 28C17 23.500 17 20 18.800 16.800C20.500 13.500 24 12.800 28.300 11.800Z'], // long
  ['M12 19C9.500 11 12 5.500 17 5C19 1 27 .500 30 5C30.500 8.500 29 10.500 27.500 11.500C23 10.500 20 12 18.500 16L15.500 20.500Z'], // a quiff
  ['M12.500 20C10 11 13.500 4.600 21 4.600C26 4.600 28.500 8 28.300 11.500C23.500 11.500 20.500 13 18.500 17L15.500 20.500Z', 'M12 10C5 8 1.500 13 3 18.500C4 22.500 2.500 24.500 .500 25.500C6 27.500 9.500 24.500 9.500 20C9.500 17 10 15.500 12.500 15.500Z'], // a ponytail
  ['M28.600 11.800C32 6 27 -.500 20 -.500C10 -1 3.500 5 4.500 13C4 20 8.500 25 14.500 23.500L17.500 18C19 14.500 23 12.500 28.600 11.800Z'], // an afro
  ['M28.600 13.500C29 6.500 24 4 18.500 4.500C10 5.300 7.500 12 7.800 19C8 23 7.500 25.500 7.500 27.500C11.500 28.500 15.500 28 17.500 26.500C18.300 23 18 19.500 19 14.500C21.500 14.500 25 14.500 28.600 13.500Z'], // a bob with a fringe
  ['M12.300 14C9 15.500 9 22.500 12.800 25.500L15.500 24C17 21.500 17.400 18.500 17 16.500C15.300 16.500 13.500 15.800 12.300 14Z'], // bald on top
  ['M12.400 19C10.800 10 15.500 6 21 6C26 6 28.300 8.500 28.300 11.300C24 10.500 19.500 11.500 18.500 15L17 18.500L12.800 19.500Z'], // cropped
  ['M12.500 20C10 11 13.500 4.600 21 4.600C26 4.600 28.500 8 28.300 11.500C23.500 11.500 20.500 13 18.500 17L15.500 20.500Z', 'M12.500 16C9 16.500 7 19 8 21.500C6 23 6 25.500 7.500 27C6 29 6.500 31.500 8 33L6.500 37L11 35.500C12.500 33 12 30.500 11 29C12.500 27 12 24.500 11 23C12.500 21 14 19 12.500 16Z'], // a plait
  ['M12.500 21C9 17 8 13 9 10L5.500 9L10 6.500L8.500 2.500L13.500 3.800L15 0L18.500 2.800L22 -.500L23.800 3L28.500 1.500L27.500 5.500C28.500 7.500 28.600 9.500 28.300 11.800C24 11 20 12.500 18.800 16.500L15.800 20.500Z'], // spikes
];
export const GLASSES = 'M29 17.800A3 3 0 1 1 23 17.800A3 3 0 1 1 29 17.800M23 17.500L17.500 16.700';
export const BEARD = 'M16.500 18C15.500 23 17.500 30.500 23.500 31C28 31 30.500 27.500 29.600 23.800C28 22.600 26 22.300 24.500 23C21.500 23 19 21.500 16.500 18Z';
export const MOUSTACHE = 'M30.800 21.300C28 20.500 24.500 21.500 22 25C25.500 25.800 29 24.800 31 23Z';
const PEOPLE = [ // colour of the hair, tone of the skin, and what else there is to see
  [0, 0], [1, 1, 'glasses'], [2, 0], [1, 2], [3, 0], [0, 1, 'earring'], [1, 3, 'earring'], [2, 0, 'glasses'], [4, 0, 'moustache'], [1, 3, 'beard'], [3, 1], [5, 2],
];
/** Worker number `look`: { skin: a class, tint: the class of the hair, hair, face: beard, glasses and so on }. */
export function person(look) {
  const [colour, tone, extra] = PEOPLE[look % PEOPLE.length];
  const tint = `hair-${colour}`;
  const more = { glasses: ['specs', GLASSES], beard: [tint, BEARD], moustache: [tint, MOUSTACHE], earring: ['earring', 'M17.300 23.300V23.300'] }[extra];
  return { skin: `skin tone-${tone}`, tint, hair: HAIR[look % HAIR.length].map((d) => part(tint, d)), face: more ? [part(...more)] : [] };
}
// The four conductors, all in tails and white tie with the baton raised.
const inTails = (skin, ...head) => [
  ...coat(), part(skin, HEAD), part('inkfill', EYE), part('ink', 'M23 15.300C24.500 14.200 26.300 14.200 27.700 15.200M27.300 24.200L29.300 24'), ...head,
  part('shirt', 'M20.500 31.300L25.500 29.300V34L20.500 32.500ZM25 31L29.800 29.200V34Z'), group({ class: 'beat' }, part('baton', 'M33 36L38 12.500'), part('cork', 'M32.700 37.500L33.300 34.500')),
];
const CONDUCTORS = [
  () => inTails('skin', // silver hair swept back
    part('silver', 'M28.300 11.500C27.500 6.500 22.500 3.300 16.500 4.300C9 5.500 5.500 11 6.300 17C4.800 19.500 4.500 23 6.500 26C8.300 28.300 11.500 28.800 14.500 27.500C16.500 24.500 16.200 21.500 17.800 18.500C19.300 15.500 20 13 23 12.300C25 11.800 26.800 12.300 28.300 11.500Z'),
    part('lines', 'M10 12C13 8.500 18 7.300 23 8.300M8.500 18C10.500 14.500 13.500 12 17 11M8.500 23.500C10 20.500 12 18.500 14 17')),
  () => inTails('skin tone-1', // a high chignon with a gold comb, and red lips
    part('hair-1', 'M16.500 5.500C10 6 5.500 2 9 -1C13 -3.500 20.500 -1.500 20 3.500Z'), part('hair-1', HAIR[1][0]), part('brass-line', 'M12.500 6.500L19.500 4.300'), part('rose', 'M26.300 24.300C27.300 22.800 28.800 22.600 30 23.300C29.300 25 27.800 25.500 26.300 24.300Z'), part('earring', 'M17.300 23.300V26')),
  () => inTails('skin', // bald, with a monocle and a beard to be proud of
    part('silver', HAIR[8][0]), part('silver', 'M16 18C14 25 15 34 22 37.500C27.500 36 31.500 30 29.800 23.800C28 22.300 26 22 24.500 22.800C21.500 23 18.500 21.500 16 18Z'), part('lines', 'M19 26C19 29 20 32 22 34M23.500 26.500C23.500 29 24 31 25 32.500'), part('ink', 'M25.800 24.300L29.300 24'),
    part('monocle', 'M28.700 17.800A3 3 0 1 1 22.700 17.800A3 3 0 1 1 28.700 17.800M23.300 20C22 23 21.500 27 22.500 31')),
  () => inTails('skin tone-3', // a silver cloud of hair, gold spectacles and a red scarf
    part('silver', HAIR[6][0]), part('monocle', GLASSES), part('rose', 'M14 28.500L24.500 28L25.500 31.500L20 34L18.500 40H12.500L14.500 33Z')),
];
// What the players play.
const PLAYS = [
  () => [part('wood', 'M24.500 27.500C27 24.500 31 26 31.500 28.500C33.500 27.500 37 29 36.500 32.500C36 35.500 31.500 36 30 33.800C27.500 35 23 31.500 24.500 27.500Z'), part('string', 'M27 29.500L44 36'), part('baton', 'M22 38.500L37.500 21')], // violin
  () => [part('brass-line', 'M29.800 22.800H37M33 25.500H39'), part('brass', 'M35 21.200L43 16.500V29.500L35 24.500Z'), part('brass-line', 'M31.500 20.500V27.500M34 20.500V27.500')], // trumpet
  () => [part('silver-line', 'M26.500 24.800L43 27.200'), part('inkdots', 'M32.500 25.700V25.700M35.500 26.100V26.100M38.500 26.500V26.500')], // flute
  () => [part('black-line', 'M29.800 23.300L37.500 38'), part('keys', 'M32 27.300V27.300M33.600 30.400V30.400M35.200 33.500V33.500'), part('silver-line thin', 'M36.500 39.500L39.500 38')], // clarinet
  () => [part('brass-line', 'M35.500 16.500L41 27H30.500Z'), part('string', 'M35.500 16V10'), part('silver-line thin', 'M30 32.500L33.800 28.500')], // triangle
  () => [part('brass', 'M31 38.500L38.500 12C42 12.500 44 16 43 20L39.500 38.500Z'), part('cavity', 'M33.800 36L39.300 16.500C41 17.500 41.200 19 40.900 20.500L37.800 36Z'), part('string', 'M36 29V36M38 22V35M40 18.500V25')], // harp
  () => [part('rose', 'M29 29H44V39.500H29Z'), part('string', 'M29 29H44M29 39.500H44M30 30L34 38.500L37 30L40 38.500L43.500 30'), part('baton', 'M30 18L36.500 28M43.500 17.500L38.500 28')], // drum
  () => [part('brass', 'M33.500 14.500C36.500 17 37 29 34 33C31 29 31 18 33.500 14.500Z'), part('brass', 'M41 14.500C38.500 18 38.500 29 41.500 33C44 29 44 18 41 14.500Z'), part('string', 'M31.500 24H28.500M43.300 24H45')], // cymbals
  () => [part('brass-line', 'M29.800 23C32 22 34 22 36 23.500M41.500 28.500A5 5 0 1 1 31.500 28.500A5 5 0 1 1 41.500 28.500'), part('brass', 'M33.500 31.500L43.500 32.500L37 40.500Z')], // horn
  () => [part('sax', 'M29.500 23H33L35.500 34C36.500 38 40.500 37 40.500 33'), part('brass', 'M38.500 33.500L37 25.500L44.500 26.500L42.500 33.500Z'), part('keys', 'M34.500 27V27M35.300 30.500V30.500')], // saxophone
  () => [part('baton', 'M31 39.500L34.500 27M38 39.500L40 24'), part('rose', 'M38.500 22.500a3.800 4.600 0 1 0-7.600 0 3.800 4.600 0 1 0 7.600 0Z'), part('brass', 'M44.500 18.500a3.800 4.600 0 1 0-7.600 0 3.800 4.600 0 1 0 7.600 0Z')], // maracas
  () => [part('rose', 'M27.500 26.500H32V39H27.500Z'), part('shirt', 'M32 27.500H39.500V38H32Z'), part('rose', 'M39.500 26.500H44V39H39.500Z'), part('snapped-line', 'M34 27.500V38M36 27.500V38M38 27.500V38')], // accordion
];
export const pick = (id, n, salt) => { let x = salt; for (const c of String(id ?? '')) x = (x * 31 + c.charCodeAt(0)) >>> 0; return ((x ^ (x >>> 7)) >>> 0) % n; };
const player = (state, look, { skin, hair, face } = person(look)) => [
  ...coat(), part(skin, HEAD), ...hair, ...face,
  ...(state === 'done' ? [part('ink', 'M23.500 18.300C24.600 16.800 26.500 16.800 27.500 18.200M25.500 23C26.500 24.600 28 24.500 29.200 23.500'), part('stem', 'M33.500 40L34.500 30'), part('rose', 'M38.800 27.500a4.300 4.300 0 1 0-8.600 0 4.300 4.300 0 1 0 8.600 0Z'), part('petal', 'M33 28.500C33 26 36.500 26 36.500 28C36.500 29.500 34.500 29.700 34.500 28.300')]
    : state === 'quiet' ? [part('ink', 'M23.500 17.700C24.600 19.200 26.500 19.200 27.500 18M27.500 23.900L29.200 24')]
      : [part('inkfill', EYE), part('ink', 'M23.300 15.200L27.500 15.400'), ...PLAYS[look % PLAYS.length]()]),
  part('shirt', 'M19.500 31.300L24 29.500V33.800ZM23.500 31.300L28 29.500V33.800Z'),
];
function figure(role, state, look = 0) {
  if (state === 'failed') return el('svg', { viewBox: '0 0 40 40', class: 'bust boss', 'aria-hidden': 'true' }, part('snapped', 'M9 32L18.500 21.500M22 19L31 9M18.500 21.500L20.500 24.500M22 19L19.800 16'), part('cork', 'M8 33.500L11 30'));
  if (role === 'boss') return el('svg', { viewBox: '-1 -3 43 43', class: 'bust boss', 'aria-hidden': 'true' }, ...CONDUCTORS[look % CONDUCTORS.length]());
  const shown = ['done', 'quiet'].includes(state) ? state : 'working';
  return el('svg', { viewBox: '-4 0 44 44', class: 'bust player', 'aria-hidden': 'true' }, group({ transform: 'translate(40 1.5) scale(-1 1)' }, ...player(shown, look)), ...(shown === 'quiet' ? [part('zed', 'M4 6H8.500L4 11.500H8.500')] : []));
}

// ---------- status ----------
const mark = (state) => ({
  // A note with its stem snapped.
  failed: () => el('svg', { viewBox: '0 0 22 24', class: 'mark sour', 'aria-hidden': 'true' }, el('ellipse', { cx: 7, cy: 19, rx: 5, ry: 3.700, transform: 'rotate(-20 7 19)' }), part('stem', 'M11.600 17.500V11.500L9.800 9.800M13.200 8.800L16.500 2.500C16.300 6.500 21 7 19.500 11.500'), part('crack', 'M14.800 12.800L17.500 14.300M6.500 7L8 8.500M7.500 11.800H5.300')),
  // A metronome, ticking.
  working: () => el('svg', { viewBox: '0 0 22 24', class: 'mark metronome', 'aria-hidden': 'true' }, part('case', 'M7.500 2.500H14.500L19.500 21.500H2.500Z'), part('base', 'M4 16.500H18'), part('arm', 'M11 17.500V4.500'), part('weight', 'M8.900 8H13.100V11H8.900Z')),
  // A fermata: hold until the conductor says so. That is you.
  needs: () => el('svg', { viewBox: '0 0 26 20', class: 'mark fermata', 'aria-hidden': 'true' }, part('arch', 'M3 17C3 -.5 23 -.5 23 17'), el('circle', { cx: 13, cy: 14.5, r: 3 })),
  // The baton is handed to you.
  idle: () => el('svg', { viewBox: '0 0 24 24', class: 'mark handover', 'aria-hidden': 'true' }, part('stick', 'M7.500 16.500L20 4'), el('circle', { cx: 5.8, cy: 18.2, r: 3.6 }), part('beat', 'M12 4.500C9 5 6.500 7 5.500 10M20 12.500C19.500 15.500 17.500 18 14.500 19')),
})[state]?.();

// The ornament in the header line: a fermata between two flourishes.
const ornament = () => el('svg', { viewBox: '0 0 120 20', class: 'winged flourish', 'aria-hidden': 'true' },
  part('', 'M49 14C49 2 71 2 71 14'), el('circle', { cx: 60, cy: 12.5, r: 1.9 }),
  ...[1, -1].map((s) => group({ transform: s < 0 ? 'translate(120 0) scale(-1 1)' : 'translate(0 0)' }, part('', 'M46 11C38 11 35 5 28 5C22.500 5 20.500 11.500 25 12.500C28.500 13 29.500 8.500 26.500 8.500M46 11C36 14.500 22 15.500 2 11'))));

// ---------- concert halls ----------
// Each one is drawn on 100 units of width, from the ground (0) up to about -60.
const rect = (cls, x, y, w, h, r = 0) => el('rect', { class: cls, x, y, width: w, height: h, rx: r });
const arches = (from, step, n, y, w, h) => part('lit-window', Array.from({ length: n }, (_, i) => { const x = from + i * step; return `M${x} ${y}V${y - h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y}Z`; }).join(''));
const HALLS = [
  { // a temple of music: columns and a pediment
    plan: 'M3 0V-4H8V-38H14L50-57 86-38H92V-4H97V0Z',
    draw: () => [rect('wall', 8, -38, 84, 34), arches(16.5, 12.600, 6, -5, 6, 20), rect('dark', 66, -38, 26, 34), ...Array.from({ length: 7 }, (_, i) => rect('pillar', 10.500 + i * 12.600, -34, 4, 30)), rect('trim', 6, -39, 88, 5), part('wall', 'M12 -39L50 -57 88 -39Z'), part('dark', 'M50 -57L88 -39H62Z'), el('circle', { class: 'gilt', cx: 50, cy: -45, r: 3.4 }), rect('trim', 3, -4, 94, 4), part('gilt-line', 'M50 -57V-61')],
  },
  { // white sails by the water
    plan: 'M2 0V-9H9C11-30 21-42 34-46L35-40C41-49 48-54 57-57L58-38C64-42 71-44 79-45L80-29C84-31 88-31 93-31L90-9H98V0Z',
    draw: () => [part('sail', 'M9 -9C11 -30 21 -42 34 -46C37 -32 35 -20 30 -9Z'), part('dark', 'M34 -46C37 -32 35 -20 30 -9H25C31 -20 34 -32 34 -46Z'), part('sail', 'M27 -9C29 -36 42 -52 57 -57C61 -38 57 -22 50 -9Z'), part('dark', 'M57 -57C61 -38 57 -22 50 -9H43C52 -22 57 -38 57 -57Z'), part('sail', 'M52 -9C55 -28 66 -41 79 -45C82 -30 79 -18 73 -9Z'), part('dark', 'M79 -45C82 -30 79 -18 73 -9H67C75 -18 79 -30 79 -45Z'), part('sail', 'M74 -9C77 -20 84 -28 93 -31C95 -21 93 -14 90 -9Z'), part('lit-window', 'M29 -9C30 -14 32 -17 35 -19L39 -9ZM54 -9C55 -13 57 -16 60 -18L64 -9Z'), rect('trim', 2, -9, 96, 9), rect('lit-window', 8, -5.500, 84, 1.600)],
  },
  { // the great opera: arcades, corner domes and a crown of copper
    plan: 'M4 0V-33H9C9-41 19-41 19-33H28C28-56 72-56 72-33H81C81-41 91-41 91-33H96V0Z',
    draw: () => [part('copper', 'M28 -32C28 -56 72 -56 72 -32Z'), part('dark', 'M56 -49.500C66 -47 72 -41 72 -32H58Z'), part('gilt-line', 'M50 -50V-53M46.500 -59C45 -54.500 47 -53 50 -53C53 -53 55 -54.500 53.500 -59M50 -53V-58'), part('gilt', 'M9 -32C9 -42 19 -42 19 -32ZM81 -32C81 -42 91 -42 91 -32Z'), rect('wall', 4, -33, 92, 31), rect('dark', 68, -33, 28, 31), arches(9.500, 12.300, 7, -2, 7.500, 13), arches(10.300, 12.300, 7, -19, 5.800, 9.500), rect('trim', 3, -18, 94, 2.200), rect('trim', 3, -34, 94, 2.600), rect('trim', 1, -2, 98, 2)],
  },
  { // glass waves on a brick warehouse
    plan: 'M14 0V-52C20-45 27-45 33-54C39-46 46-43 53-51C60-43 68-45 75-58C79-52 83-51 86-53V0Z',
    draw: () => [part('glass', 'M14 -23V-52C20 -45 27 -45 33 -54C39 -46 46 -43 53 -51C60 -43 68 -45 75 -58C79 -52 83 -51 86 -53V-23Z'), part('dark', 'M62 -23V-46.500C67 -48 71 -51 75 -58C79 -52 83 -51 86 -53V-23Z'), part('glazing', Array.from({ length: 5 }, (_, r) => `M16 ${-26 - r * 4.500}H84`).join('')), rect('brick', 14, -21, 72, 21), rect('dark', 62, -21, 24, 21), part('lit-window', Array.from({ length: 24 }, (_, i) => `M${19 + (i % 8) * 8.400} ${-17 + Math.floor(i / 8) * 6}h2.600v2.800h-2.600Z`).join('')), part('lit-window', 'M20 -31h5v3h-5ZM37 -36h5v3h-5ZM50 -27h5v3h-5ZM67 -40h5v3h-5ZM74 -31h5v3h-5ZM29 -45h4v3h-4Z')],
  },
  { // the round hall under its glass dome
    plan: 'M6 0V-31H13C20-54 80-54 87-31H94V0Z',
    draw: () => [part('glass', 'M13 -31C20 -54 80 -54 87 -31Z'), part('glazing', 'M50 -48.300V-31M36 -47C32 -42 30 -37 29 -31M64 -47C68 -42 70 -37 71 -31M18 -39.500H82'), part('gilt', 'M46 -48H54L52 -53H48Z'), rect('brick', 6, -31, 88, 31), part('dark', 'M70 -31H94V0H70Z'), arches(11, 11.700, 7, -13, 7, 12), arches(11.500, 11.700, 7, 0, 6, 9), rect('trim', 4, -32, 92, 5), rect('trim', 5, -12, 90, 2)],
  },
  { // folded steel
    plan: 'M5 0L12-33C24-25 33-23 39-44C49-29 58-28 67-56C76-36 86-32 96-38L91 0Z',
    draw: () => [part('steel', 'M5 0L12 -33C24 -25 33 -23 39 -44C41 -28 38 -12 34 0Z'), part('sail', 'M30 0C36 -12 40 -28 39 -44C49 -29 58 -28 67 -56C69 -34 65 -14 60 0Z'), part('steel', 'M56 0C64 -16 68 -36 67 -56C76 -36 86 -32 96 -38L91 0Z'), part('dark', 'M39 -44C41 -28 38 -12 34 0H26C35 -12 40 -28 39 -44ZM67 -56C69 -34 65 -14 60 0H50C61 -14 67 -34 67 -56ZM96 -38L91 0H78C88 -10 94 -24 96 -38Z'), part('lit-window', 'M41 0L45 -12 53 -9 51 0Z')],
  },
  { // the open-air shell
    plan: 'M8 0C8-68 92-68 92 0Z',
    draw: () => [part('sail', 'M8 0C8 -68 92 -68 92 0Z'), part('shell-1', 'M17 0C17 -56 83 -56 83 0Z'), part('shell-2', 'M26 0C26 -44 74 -44 74 0Z'), part('shell-1', 'M34 0C34 -32 66 -32 66 0Z'), part('lit-window', 'M41 0C41 -21 59 -21 59 0Z'), part('dark', 'M50 -51C78 -51 92 -30 92 0H83C83 -26 72 -43 50 -51Z'), rect('trim', 3, -3.500, 94, 3.500)],
  },
  { // the golden hall: a tall middle between two wings
    plan: 'M2 0V-28H25V-43H22L50-58 78-43H75V-28H98V0Z',
    draw: () => [rect('brick', 2, -26, 96, 26), rect('brick', 25, -42, 50, 42), rect('dark', 75, -26, 23, 26), rect('dark', 62, -42, 13, 42), arches(6, 9.500, 2, -2, 5.500, 16), arches(79.500, 9.500, 2, -2, 5.500, 16), arches(29, 11.500, 4, 0, 7, 17), arches(30, 11.500, 4, -23, 5, 12),
      ...[26, 37.700, 49.200, 60.700, 72].map((x) => rect('pillar', x, -40, 2, 20)), rect('trim', 1, -28, 98, 3), rect('trim', 23, -21, 54, 2.200), part('gilt', 'M22 -43L50 -58 78 -43Z'), part('brick', 'M29 -44.200L50 -55.400 71 -44.200Z'), rect('trim', 22, -44, 56, 3), el('circle', { class: 'gilt', cx: 50, cy: -48.500, r: 2.600 }), ...[5, 95].map((cx) => el('circle', { class: 'gilt', cx, cy: -30, r: 2 }))],
  },
  { // a lotus
    plan: 'M4 0V-22C10-23 15-23 20-21C19-26 20-30 22-34C27-34 31-33 35-31C37-43 42-53 50-58C58-53 63-43 65-31C69-33 73-34 78-34C80-30 81-26 80-21C85-23 90-23 96-22V0Z',
    draw: () => { const both = (cls, d) => [part(cls, d), group({ transform: 'translate(100 0) scale(-1 1)' }, part(cls, d))]; return [part('steel', 'M50 -58C34 -48 30 -24 36 -4H64C70 -24 66 -48 50 -58Z'), part('dark', 'M50 -58C66 -48 70 -24 64 -4H54C60 -24 58 -46 50 -58Z'), ...both('sail', 'M22 -34C17 -20 22 -8 34 -4H50C51 -22 38 -35 22 -34Z'), part('dark', 'M78 -34C83 -20 78 -8 66 -4H56C68 -10 77 -20 78 -34Z'), ...both('steel', 'M4 -22C4 -12 10 -5 18 -4H42C37 -17 20 -25 4 -22Z'), part('dark', 'M96 -22C96 -12 90 -5 82 -4H70C83 -7 92 -13 96 -22Z'),
      part('sail', 'M50 -31C39 -24 36 -13 40 -4H60C64 -13 61 -24 50 -31Z'), part('lit-window', 'M50 -20C45 -15 44 -9 45 -4H55C56 -9 55 -15 50 -20Z'), rect('trim', 2, -4, 96, 4)]; },
  },
  { // the old arena, with what is left of its outer ring
    plan: 'M3 0V-28H9V-41H42V-37H47V-28H97V0Z',
    draw: () => [rect('wall', 9, -40, 33, 40), rect('wall', 40, -36, 7, 36), rect('wall', 3, -27, 94, 27), rect('dark', 70, -27, 27, 27), arches(12.500, 7.500, 4, -29.500, 4.500, 8), arches(7, 8, 11, -15.500, 5, 9), arches(6.500, 8, 11, 0, 6, 12), rect('trim', 2, -28.500, 96, 2.200), rect('trim', 2, -14.500, 96, 2), rect('trim', 8, -41.500, 35, 2)],
  },
  { // a pagoda of three roofs
    plan: 'M18 0V-16H7C14-19 18-22 20-27H26V-34H17C24-37 28-40 30-45H36V-49H31C42-50 47-54 50-61C53-54 58-50 69-49H64V-45H70C72-40 76-37 83-34H74V-27H80C82-22 86-19 93-16H82V0Z',
    draw: () => [rect('brick', 18, -16, 64, 16), rect('brick', 26, -34, 48, 8), rect('brick', 36, -49, 28, 5), arches(24, 11.600, 5, 0, 6, 12), rect('lit-window', 31, -32, 38, 4), rect('lit-window', 41, -48, 18, 2.400), ...[20, 31.500, 43, 54.600, 66.200, 77].map((x) => rect('pillar', x, -16, 2.400, 16)),
      part('copper', 'M7 -16C14 -19 18 -22 20 -27H80C82 -22 86 -19 93 -16ZM17 -34C24 -37 28 -40 30 -45H70C72 -40 76 -37 83 -34ZM31 -49C42 -50 47 -54 50 -61C53 -54 58 -50 69 -49Z'), part('dark', 'M60 -16C64 -20 64 -24 64 -27H80C82 -22 86 -19 93 -16ZM58 -34C61 -38 61 -41 61 -45H70C72 -40 76 -37 83 -34ZM50 -61C53 -54 58 -50 69 -49H55C54 -53 52 -57 50 -61Z'), part('gilt-line', 'M8 -16H92M18 -34H82M32 -49H68')],
  },
  { // a great egg, its curtain of glass parted
    plan: 'M2 0C4-58 96-58 98 0Z',
    draw: () => [part('steel', 'M2 0C4 -58 96 -58 98 0Z'), part('dark', 'M50 -43.500C78 -43.500 97 -26 98 0H82C81 -24 70 -39 50 -43.500Z'), part('glass', 'M50 -43.500C36 -34 29 -17 28 0H72C71 -17 64 -34 50 -43.500Z'), part('lit-window', 'M50 -22C42 -17 38 -8 38 0H62C62 -8 58 -17 50 -22Z'), part('glazing', 'M50 -43V0M40.500 -34C36 -23 34.500 -11 34 0M59.500 -34C64 -23 65.500 -11 66 0M36 -28H64M31 -15H69'), rect('trim', 0, -2, 100, 2)],
  },
  { // a grand piano, its lid up
    plan: 'M5 0V-31H9L18-59C46-58 72-51 92-34V-31H95V0Z',
    draw: () => [part('gilt', 'M11 -31L20 -50C46 -49 70 -44 88 -31Z'), part('dark', Array.from({ length: 9 }, (_, i) => `M${18 + i * 7} -31L${24 + i * 6.400} ${-49 + i * 1.500}h1L${19.500 + i * 7} -31Z`).join('')), part('ebony', 'M9 -31L18 -59C46 -58 72 -51 92 -34L90 -32C70 -47 46 -53 22 -54L14 -31Z'), rect('lit-window', 11, -17, 78, 15), part('glazing', 'M24 -17V-2M37 -17V-2M63 -17V-2M76 -17V-2'),
      rect('ebony', 5, -31, 90, 15), rect('keys-white', 9, -26.500, 82, 7), part('ebony', Array.from({ length: 19 }, (_, i) => (i % 7 === 2 || i % 7 === 6 ? '' : `M${12 + i * 4.100} -26.500h2.200v4.200h-2.200Z`)).join('')), rect('ebony', 9, -17, 4.500, 16), rect('ebony', 47.700, -17, 4.500, 16), rect('ebony', 86.500, -17, 4.500, 16), rect('trim', 3, -2, 94, 2)],
  },
  { // the pipes of an organ
    plan: 'M7 0V-31H19V-43H31V-52H43V-61H57V-52H69V-43H81V-31H93V0Z',
    draw: () => { const tops = [30, 30, 42, 42, 51, 51, 60, 60, 51, 51, 42, 42, 30, 30]; return [...tops.map((h, i) => el('rect', { class: 'pipe', x: 8.400 + i * 6, y: -h, width: 5, height: h - 14, rx: 2.400 })), part('ebony', tops.map((h, i) => `M${9.500 + i * 6} ${-24 - (i % 2) * 2}h2.800l-1.400 -4Z`).join('')), part('dark', 'M68.400 -17V-42H80V-30H92.400V-17Z'), rect('brick', 7, -17, 86, 17), rect('dark', 70, -17, 23, 17), arches(12, 10.300, 3, -2, 6, 10), arches(63, 10.300, 3, -2, 6, 10), arches(44, 20, 1, 0, 12, 13), rect('gilt', 5, -19.500, 90, 3), rect('trim', 4, -2, 39, 2), rect('trim', 57, -2, 39, 2)]; },
  },
  { // a theatre with its curtain just opening
    plan: 'M5 0V-46H11C16-61 84-61 89-46H95V0Z',
    draw: () => [part('copper', 'M11 -45C16 -61 84 -61 89 -45Z'), part('dark', 'M50 -57C72 -57 86 -54 89 -45H66C65 -51 60 -56 50 -57Z'), rect('wall', 5, -45, 90, 45), rect('dark', 83, -45, 12, 45), rect('lit-window', 17, -39, 66, 34), part('velvet', 'M17 -39H51C49 -24 36 -12 24 -9V-5H17ZM83 -39H49C51 -24 64 -12 76 -9V-5H83Z'), part('folds', 'M25 -36C25 -25 23 -16 19 -10M34 -36C33 -25 29 -17 22 -11M43 -36C41 -27 35 -19 28 -13M75 -36C75 -25 77 -16 81 -10M66 -36C67 -25 71 -17 78 -11M57 -36C59 -27 65 -19 72 -13'),
      part('gilt', `M17 -39H83V-35${'a5.500 4 0 0 1 -11 0'.repeat(6)}Z`), rect('pillar', 9, -43, 5, 38), rect('pillar', 86, -43, 5, 38), rect('trim', 4, -46.500, 92, 3.500), ...Array.from({ length: 9 }, (_, i) => el('circle', { class: 'bulb', cx: 14 + i * 9, cy: -44.700, r: 1.100 })), rect('trim', 3, -5, 94, 2.500), rect('trim', 1, -2.500, 98, 2.500)],
  },
  { // a gramophone
    plan: 'M16 0V-20H68C68 -31 58 -33 47 -30C40 -28 28 -29 23 -39C18 -50 23 -61 32 -61C60 -61 80 -48 78 -20H84V0Z',
    draw: () => [part('gilt', 'M68 -19C68 -31 58 -33 47 -30L32 -61C60 -61 80 -48 78 -19Z'), part('dark', 'M68 -19C68 -31 58 -33 47 -30L42 -40C62 -44 76 -36 78 -19Z'), part('glazing', 'M66 -51C60 -44 53 -39 44 -36M50 -58C47 -51 43 -46 39 -43'),
      el('ellipse', { class: 'copper', cx: 34, cy: -45, rx: 11.500, ry: 16.500, transform: 'rotate(-20 34 -45)' }), el('ellipse', { class: 'gilt', cx: 34.500, cy: -45, rx: 9.300, ry: 14, transform: 'rotate(-20 34 -45)' }), el('ellipse', { class: 'ebony', cx: 36.500, cy: -44, rx: 5.500, ry: 9, transform: 'rotate(-20 34 -45)' }),
      rect('ebony', 25, -21.500, 36, 2.500, 1), rect('brick', 18, -17, 64, 17), rect('dark', 64, -17, 18, 17), rect('trim', 16, -20, 68, 3.500), arches(23, 9, 4, 0, 5.500, 12), arches(66, 7.500, 2, 0, 4.500, 10), part('gilt-line', 'M84 -10H91V-15')],
  },
  { // a drum, its sticks crossed on top
    plan: 'M11 -45V-9C14 3 86 3 89 -9V-45C87 -49 80 -51 72 -52.500L84 -60L82 -62L62 -53.500H38L18 -62L16 -60L28 -52.500C20 -51 13 -49 11 -45Z',
    draw: () => [part('brick', 'M12 -45V-9C16 2 84 2 88 -9V-45Z'), part('dark', 'M66 -38V-1.500C78 -3 87 -5.500 88 -9V-45Z'), arches(20, 10.500, 6, -4, 6, 15),
      part('zigzag', 'M12 -37L22 -14L33 -33L44 -11L56 -33L67 -12L78 -34L88 -15'), part('gilt', 'M11 -13C16 -2 84 -2 89 -13V-8C84 3 16 3 11 -8ZM11 -45C16 -34 84 -34 89 -45V-40C84 -29 16 -29 11 -40Z'),
      el('ellipse', { class: 'gilt', cx: 50, cy: -45, rx: 39, ry: 8.500 }), el('ellipse', { class: 'sail', cx: 50, cy: -45.500, rx: 35.500, ry: 6.800 }), part('sticks', 'M30 -43.500L82 -60M70 -43.500L18 -60'), ...[30, 70].map((x) => el('circle', { class: 'gilt', cx: x, cy: -43.500, r: 2.600 }))],
  },
  { // onion domes
    plan: 'M5 0V-26H10C5 -35 13 -39 17.500 -46C22 -39 30 -35 25 -26H36V-34H39C31 -47 44 -52 50 -62C56 -52 69 -47 61 -34H64V-26H75C70 -35 78 -39 82.500 -46C87 -39 95 -35 90 -26H95V0Z',
    draw: () => {
      const onion = (cls, x, y, r) => [part(cls, `M${x - r * 0.75} ${y}C${x - r * 1.45} ${y - r * 0.9} ${x - r * 0.3} ${y - r * 1.4} ${x} ${y - r * 2.300}C${x + r * 0.3} ${y - r * 1.4} ${x + r * 1.45} ${y - r * 0.9} ${x + r * 0.75} ${y}Z`), part('dark', `M${x + r * 0.2} ${y}C${x + r * 0.9} ${y - r * 0.9} ${x + r * 0.2} ${y - r * 1.4} ${x} ${y - r * 2.300}C${x + r * 0.3} ${y - r * 1.4} ${x + r * 1.45} ${y - r * 0.9} ${x + r * 0.75} ${y}Z`)];
      return [rect('brick', 5, -20, 90, 20), rect('wall', 10, -26, 15, 26), rect('wall', 75, -26, 15, 26), rect('wall', 36, -34, 28, 34), rect('dark', 84, -26, 6, 26), rect('dark', 55, -34, 9, 34), rect('dark', 90, -20, 5, 20),
        rect('trim', 8, -27, 19, 2.500), rect('trim', 73, -27, 19, 2.500), rect('trim', 34, -35, 32, 3), rect('trim', 5, -21, 31, 1.800), rect('trim', 64, -21, 31, 1.800),
        ...onion('copper', 17.500, -27, 8.300), ...onion('copper', 82.500, -27, 8.300), ...onion('gilt', 50, -35, 11.500), arches(14.500, 65, 2, -9, 6, 11), arches(28, 40.500, 2, 0, 5, 13), arches(41, 7, 3, -17, 4.500, 10), arches(45, 1, 1, 0, 10, 13)];
    },
  },
  { // a big top
    plan: 'M9 0L5 -27C26 -31 43 -39 49 -53V-61H60L56 -58L60 -55H51V-53C57 -39 74 -31 95 -27L91 0Z',
    draw: () => [part('sail', 'M5 -27C26 -31 44 -39 50 -53C56 -39 74 -31 95 -27L91 0H9Z'), part('velvet', 'M50 -53C45 -39 36 -31 26 -27L28 0H9L5 -27C26 -31 44 -39 50 -53ZM50 -53C48 -40 46 -32 42 -27V0H58V-27C54 -32 52 -40 50 -53ZM50 -53C55 -39 64 -31 74 -27L72 0H91L95 -27C74 -31 56 -39 50 -53Z'),
      part('dark', 'M50 -53C56 -39 74 -31 95 -27L91 0H70L72 -27C62 -33 54 -41 50 -53Z'), part('gilt', `M5 -28H95V-24.500${'a5 4.500 0 0 1 -10 0'.repeat(9)}Z`), part('lit-window', 'M50 -20C44 -14 41 -7 40 0H60C59 -7 56 -14 50 -20Z'), part('folds', 'M50 -20C44 -14 41 -7 40 0M50 -20C56 -14 59 -7 60 0'),
      part('gilt-line', 'M50 -52V-61'), part('copper', 'M50.500 -61.500H60L56.500 -58.500L60 -55.500H50.500Z'), ...Array.from({ length: 9 }, (_, i) => el('circle', { class: 'bulb', cx: 10 + i * 10, cy: -26.500, r: 1.100 }))],
  },
  { // a bandstand in the park
    plan: 'M4 0V-5H10V-10H14V-34H5C24 -38 39 -44 43 -51V-55H46L50 -61L54 -55H57V-51C61 -44 76 -38 95 -34H86V-10H90V-5H96V0Z',
    draw: () => [rect('lit-window', 15, -34, 70, 24), part('shell-1', 'M15 -34H85V-28C70 -22 30 -22 15 -28Z'),
      part('ebony', 'M29 -10V-17L26 -20.500L34 -22.500L31.500 -17V-10ZM49 -10V-18L45.500 -21.500L54.500 -21.500L51 -18V-10ZM69 -10V-17L66 -22.500L74 -20.500L71 -17V-10Z'),
      ...[14, 27.500, 40.500, 55.500, 68.500, 82].map((x) => rect('pillar', x, -34, 4, 24)), part('rail', 'M16 -15H40M60 -15H84M21 -15V-10M25 -15V-10M33 -15V-10M37 -15V-10M63 -15V-10M67 -15V-10M75 -15V-10M79 -15V-10'),
      part('copper', 'M5 -34C24 -38 39 -44 43 -51H57C61 -44 76 -38 95 -34Z'), part('dark', 'M54 -51H57C61 -44 76 -38 95 -34H70C62 -39 56 -45 54 -51Z'), part('glazing', 'M48 -51C46 -44 38 -38 30 -34M52 -51C54 -44 62 -38 70 -34'), rect('trim', 5, -35.500, 90, 3), rect('pillar', 43.500, -55, 13, 4), part('gilt', 'M42.500 -54.500L50 -61L57.500 -54.500Z'),
      rect('brick', 10, -10, 80, 5), rect('trim', 9, -11, 82, 2), rect('wall', 4, -5, 92, 5), rect('dark', 74, -10, 16, 10), part('trim', 'M40 0V-3.300H42V-6.600H44V-10H56V-6.600H58V-3.300H60V0Z')],
  },
];
const at = (cx, w, y) => `translate(${(cx - w / 2).toFixed(1)} ${y}) scale(${(w / 100).toFixed(4)})`;
const hall = (cx, w, y, number) => group({ transform: at(cx, w, y) }, ...HALLS[turn(number, HALLS.length)].draw());
let clips = 0;
// Built from the ground up as far as its notes reach, over an outline of the whole.
function rising(cx, w, y, count, number, fresh) {
  const h = w * 0.61;
  const id = `raised-${++clips}`;
  const level = el('rect', { x: cx - w / 2, y: y - (h * count) / UNIT, width: w, height: (h * count) / UNIT });
  if (fresh) { level.setAttribute('class', 'rise'); level.style.setProperty('--step', `${h / UNIT}px`); }
  return [group({ transform: at(cx, w, y) }, part('plan', HALLS[turn(number, HALLS.length)].plan)), el('clipPath', { id }, level), group({ 'clip-path': `url(#${id})` }, hall(cx, w, y, number))];
}
function mini(total) {
  const now = total % UNIT || (total ? UNIT : 0);
  return el('svg', { viewBox: '0 0 80 50', class: 'mini hall', 'aria-hidden': 'true' }, ...rising(40, 78, 49, now, Math.max(0, Math.ceil(total / UNIT) - 1)));
}

// ---------- the night of the concert ----------
const lamp = (x, y, s) => group({ class: 'lamp', transform: `translate(${x} ${y}) scale(${s})` }, el('circle', { class: 'halo', cy: -44, r: 22 }), part('post', 'M0 0V-38M-4 0H4M-5 -38H5'), el('circle', { class: 'bulb', cy: -44, r: 5 }));
// The music: a stave that drifts across the sky.
const RIBBON = [[[540, 96], [690, 30], [800, 132], [980, 74]], [[980, 74], [1160, 12], [1330, 110], [1640, 34]]];
const along = (t) => {
  const [a, b, c, d] = RIBBON[t < 1 ? 0 : 1];
  const u = t < 1 ? t : t - 1;
  const f = (k) => (1 - u) ** 3 * a[k] + 3 * u * (1 - u) ** 2 * b[k] + 3 * u * u * (1 - u) * c[k] + u ** 3 * d[k];
  return [f(0), f(1)];
};
// Drawn twice: on boards of medium width a shorter one is shown, which starts after the text.
const stave = (cls, from) => group({ class: `stave ${cls}` },
  ...[-2, -1, 0, 1, 2].map((k) => part('', RIBBON.map(([a, b, c, d], i) => `${i ? '' : `M${a[0]} ${a[1] + k * 7}`}C${b[0]} ${b[1] + k * 7} ${c[0]} ${c[1] + k * 7} ${d[0]} ${d[1] + k * 7}`).join(''))),
  ...[[0.4, 1], [0.58, 0, 1], [0.8, 2], [0.95, 0], [1.12, -1, 1], [1.33, 1], [1.5, 0], [1.66, -2, 1], [1.82, 1]].filter(([t]) => along(t)[0] > from).map(([t, k, pair], i) => {
    const [x, y] = along(t);
    return group({ transform: `translate(${x.toFixed(1)} ${(y + k * 7).toFixed(1)})` }, group({ class: 'note', style: `--d: ${(-i * 0.7).toFixed(1)}s` }, el('ellipse', { rx: 5, ry: 3.700, transform: 'rotate(-20)' }), part('', pair ? 'M4.500 -1V-22L22 -26V-5' : 'M4.500 -1V-22C5.500 -17 10.500 -16 10 -10'), ...(pair ? [el('ellipse', { cx: 17.500, cy: -4, rx: 5, ry: 3.700, transform: 'rotate(-20 17.5 -4)' })] : [])));
  }));

function scene(total, fresh) {
  const done = Math.floor(total / UNIT);
  const far = standing(done).map((number, i) => ({ number, i, w: widthOf(i) })).sort((a, b) => a.w - b.w).map(({ number, i, w }) => {
    const node = group({ class: 'far' }, hall(0, w, 0, number));
    LAYOUTS.forEach((l, k) => node.style.setProperty(`--x${k}`, `${placeOf(k, i).x}px`));
    node.style.setProperty('--y', `${(206 + w / 27).toFixed(1)}px`);
    return node;
  });
  const small = (...kids) => group({ transform: 'translate(330 57.7) scale(.74)' }, ...kids);
  const roofs = Array.from({ length: 58 }, (_, i) => { const x = i * 28; const h = 14 + ((i * 37) % 23); return `M${x} 226V${214 - h}${i % 3 ? 'h28' : 'l14 -9 14 9'}V226Z`; }).join('');
  const windows = Array.from({ length: 70 }, (_, i) => `M${(i * 97) % 1600} ${196 + ((i * 53) % 14)}h2.200v3h-2.200Z`).join('');
  return el('svg', { viewBox: '0 62 1600 198', class: 'scene concert', preserveAspectRatio: 'xMaxYMax slice', 'aria-hidden': 'true' },
    el('defs', {}, gradient('dusk', {}, [0, 'dusk-a'], [0.6, 'dusk-b'], [1, 'dusk-c']), gradient('beam', {}, [0, 'beam-a'], [1, 'beam-b']), gradient('mist', {}, [0, 'mist-a'], [1, 'mist-b']), gradient('ribbon', { x1: 540, x2: 760, y2: 0, gradientUnits: 'userSpaceOnUse' }, [0, 'ribbon-a'], [1, 'ribbon-b']), gradient('ribbon-short', { x1: 940, x2: 1080, y2: 0, gradientUnits: 'userSpaceOnUse' }, [0, 'ribbon-a'], [1, 'ribbon-b'])),
    el('rect', { y: 62, width: 1600, height: 198, fill: 'url(#dusk)' }),
    ...[[610, 80], [724, 74], [846, 78], [1010, 82], [1210, 76], [1392, 90], [1518, 100], [520, 90], [470, 130], [1290, 130]].map(([cx, cy], i) => el('circle', { cx, cy, r: i % 3 ? 0.9 : 1.500, class: 'spark' })),
    group({ transform: 'translate(0 58)' }, stave('long', 0), stave('short', 1010)),
    group({ transform: 'translate(905 222)' }, part('beam one', 'M-5 0L-150 -190H-70L5 0Z')), group({ transform: 'translate(1190 222)' }, part('beam two', 'M-5 0L70 -190H150L5 0Z')),
    part('roofs', roofs), part('town', windows),
    small(...far),
    el('rect', { y: 170, width: 1600, height: 54, fill: 'url(#mist)' }),
    part('plaza', 'M0 215C300 209 700 217 1000 213S1400 211 1600 215V260H0Z'),
    small(...rising(960, 270, 222, total % UNIT, done, fresh), lamp(772, 228, 1), lamp(1548, 228, 1.050)),
    part('carpet', 'M1020 222H1060L1092 262H988Z'), part('street', 'M0 236C300 229 700 239 1010 235L988 262H0ZM1070 235C1250 231 1450 233 1600 236V262H1092Z'));
}

// ---------- the players on the board: a stave from the conductor to each of them, and everybody moving to the music ----------
const STEPS = 28;
const SPEED = 42; // px a second, for the notes
export const f1 = (x) => x.toFixed(1);
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wave = (now, seconds, phase = 0) => Math.sin((now / (seconds * 1000) + phase) * 2 * Math.PI);
// The conductor draws a slow lying eight; every player sways a little in a rhythm of its own.
const conducting = (now) => [7 * wave(now, 4.5), 11 * wave(now, 9)];
const swaying = (now, sid) => { const k = pick(sid, 1000, 11) / 1000; return [3.5 * wave(now, 7 + k * 3, k), 4.5 * wave(now, 5.5 + k * 2.5, k * 7)]; };

// Where a cord runs: in one curve, or, where boxes are stacked (phones), down beside them with a turn at each player.
export function course(a, b, bend, stacked) {
  const pts = [];
  if (stacked) {
    const r = Math.min(b.x - a.x, 16);
    const down = Math.max(1, b.y - r - a.y);
    for (let i = 0; i < STEPS; i++) pts.push([a.x, a.y + (down * i) / STEPS]);
    for (let i = 0; i <= 8; i++) { const q = (i / 8) * (Math.PI / 2); pts.push([a.x + r * (1 - Math.cos(q)), b.y - r + r * Math.sin(q)]); }
    pts.push([b.x, b.y]);
    return pts;
  }
  const mid = a.x + (b.x - a.x) * bend;
  const mix = (t, p, q, r, z) => { const u = 1 - t; return u ** 3 * p + 3 * u * u * t * q + 3 * u * t * t * r + t ** 3 * z; };
  for (let i = 0; i <= STEPS; i++) pts.push([mix(i / STEPS, a.x, mid, mid, b.x), mix(i / STEPS, a.y, a.y, b.y, b.y)]);
  return pts;
}
// Five lines along it: a tight cord at the conductor, opening up to a stave at the player.
function strings(pts, wide) {
  const last = pts.length - 1;
  const across = pts.map((_, i) => {
    const [p, q] = [pts[Math.max(0, i - 1)], pts[Math.min(last, i + 1)]];
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const open = Math.min(1, Math.max(0, (i / last - 0.25) / 0.6));
    const gap = 0.9 + (wide - 0.9) * open * open * (3 - 2 * open);
    return [(-(q[1] - p[1]) / len) * gap, ((q[0] - p[0]) / len) * gap];
  });
  return [-2, -1, 0, 1, 2].map((k) => pts.map(([x, y], i) => [x + across[i][0] * k, y + across[i][1] * k]));
}
export const lengthOf = (pts) => pts.reduce((n, p, i) => (i ? n + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
export function pointAt(pts, share) { // the point at a share of the length
  let left = lengthOf(pts) * share;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (left <= d && d) return [pts[i - 1][0] + ((pts[i][0] - pts[i - 1][0]) * left) / d, pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * left) / d];
    left -= d;
  }
  return pts.at(-1);
}
const NOTES = [
  () => [part('stem', 'M3.600 -.8V-15')],
  () => [part('stem', 'M3.600 -.8V-15C4.300 -11.500 8 -11 7.600 -6.500')],
  () => [part('stem', 'M3.600 -.8V-15L14.600 -17V-3'), el('ellipse', { cx: 11.200, cy: -2.200, rx: 3.900, ry: 2.900, transform: 'rotate(-20 11.2 -2.2)' })],
];

// ---------- the baton ----------
// A conductor with players holds a baton at the edge of its box. While they work it beats four to the bar, pointing at the next
// working player with every bar; otherwise it is held still.
const BEAT = 1150; // ms
const LIFT = [17, 12, 16, 28]; // degrees it rises after each beat; the most before the first beat of a bar
const TRAIL = 0.13; // beats the tip follows behind the hand, as from a loose wrist
const HELD = -52; // degrees, when nobody plays
const ABOVE = 26; // px from the pin of the staves up to the hand
const aims = new Map(); // sid -> [the direction it points in, the one it is turning to], each following the next so that a turn starts and ends softly; kept, so that a redraw changes nothing
// Along the x axis, the hand at 0: a slender ivory shaft with a gilded tip, and a turned rosewood handle with gold rings.
const GRIP = 'M-11 0C-11 -3.800 -7.500 -5.600 -3.500 -5.400C1.500 -5.100 3.500 -2.500 8 -2.300C10.500 -2.200 12 -2.700 14 -2.500V2.500C12 2.700 10.500 2.200 8 2.300C3.500 2.500 1.500 5.100 -3.500 5.400C-7.500 5.600 -11 3.800 -11 0Z';
const baton = () => group({ class: 'wand' },
  el('defs', {}, gradient('wand-wood', {}, [0, 'wood-a'], [0.5, 'wood-b'], [1, 'wood-c']), gradient('wand-gold', {}, [0, 'gold-a'], [0.5, 'gold-b'], [1, 'gold-c']), gradient('wand-ivory', {}, [0, 'ivory-a'], [1, 'ivory-b'])),
  part('edge', `M16 -1.700L84 -.6A.6 .6 0 0 1 84 .6L16 1.700Z${GRIP}`),
  part('shaft', 'M16 -1.700L84 -.6A.6 .6 0 0 1 84 .6L16 1.700Z'), part('gold', 'M77 -.75L84 -.6A.6 .6 0 0 1 84 .6L77 .75Z'),
  part('grip', GRIP), part('shine', 'M-7.500 -2.900C-5 -4.200 -1.500 -4 1.500 -2.500'),
  part('gold', 'M13.500 -2.900H15.200V2.900H13.500ZM16 -2.300H18.500L19.500 -1.600V1.600L18.500 2.300H16Z'), el('ellipse', { class: 'gold', cx: -11, cy: 0, rx: 1.500, ry: 2.100 }),
  el('circle', { class: 'glint', cx: 84, cy: 0, r: 1.700 }));
// How many degrees it is up: it slows into every turn, so there is no jolt on the beat or between beats.
const rise = (beats) => LIFT[Math.floor(beats) % 4] * (1 - Math.cos(beats * 2 * Math.PI)) / 2;
// Now and then the baton slips out of the hand, spins round over the players and comes back.
const PAUSE = [16000, 30000]; // ms between two flights
const WINDUP = 420; // ms the arm goes back
const AIRBORNE = 2600; // ms
const CATCH = 500; // ms the hand gives way
const SPINS = 5;
const MIDDLE = 34; // where it balances, from the hand: it spins around that point
const flights = new Map(); // sid -> when it leaves the hand, kept so that a redraw finds it in the air
const soon = ([a, b]) => a + Math.random() * (b - a);
/** ms since the baton left the hand: below 0 while the arm goes back. Null when it is held. */
function flight(sid, now, ready) {
  if (still()) return null;
  let t = flights.get(sid);
  if (t == null || now - t > AIRBORNE + CATCH) flights.set(sid, t = now + (t == null ? soon([5000, 10000]) : soon(PAUSE)));
  else if (now < t - WINDUP && !ready) flights.set(sid, t = Math.max(t, now + 3000)); // nobody plays: later
  return now >= t - WINDUP ? now - t : null;
}
/** Where its middle is on the way: out below, back above. */
const loop = (t, far, high) => [far * (1 - Math.cos(t * 2 * Math.PI)) / 2, high * Math.sin(t * 2 * Math.PI)];
function conduct(wand, now, passed) {
  const { node, trail, far, lead, hand, players } = wand;
  const part = swing.get(lead.sid) ?? 0;
  const x = hand.x + lead.at[0];
  const y = hand.y + lead.at[1];
  const beats = now / BEAT;
  let [aim, ahead] = aims.get(lead.sid) ?? [0, 0];
  if (players.length) {
    const { b, to } = players[Math.floor(beats / 4) % players.length];
    const goal = Math.max(-50, Math.min(50, (Math.atan2(b.y + to.at[1] - y, b.x + to.at[0] - x) * 180) / Math.PI));
    if (!aims.has(lead.sid)) aim = ahead = goal;
    const share = 1 - Math.exp(-passed / 480);
    ahead += (goal - ahead) * share;
    aim += (ahead - aim) * share;
    aims.set(lead.sid, [aim, ahead]);
  }
  let angle = HELD + (aim + 6 - rise(beats - TRAIL) - HELD) * part;
  const at = [x + 3.5 * wave(now, (BEAT * 4) / 1000) * part, y - 0.32 * rise(beats) * part];
  const ms = flight(lead.sid, now, players.length && part === 1);
  let grip = 0; // how far the point it turns around is from the hand
  trail.style.opacity = 0;
  if (ms != null && ms < 0) angle -= 38 * Math.sin(((ms + WINDUP) / WINDUP) * Math.PI / 2); // the arm goes back
  else if (ms != null && ms < AIRBORNE) {
    const t = ms / AIRBORNE;
    const free = Math.min(1, t / 0.08, (1 - t) / 0.08);
    grip = MIDDLE * free;
    angle += -38 * (1 - t) + 360 * SPINS * t;
    // From the hand to its middle, wherever that points at the moment, so that it neither jumps off nor back.
    const spot = (u, turned) => { const [dx, dy] = loop(u, far, 64); const k = MIDDLE * Math.min(1, u / 0.08, (1 - u) / 0.08); return [at[0] + dx + k * Math.cos(turned), at[1] + dy + k * Math.sin(turned)]; };
    const turned = (angle * Math.PI) / 180;
    [at[0], at[1]] = (() => { const s = spot(t, turned); trail.setAttribute('d', `M${[0, 1, 2, 3, 4, 5, 6].map((i) => spot(Math.max(0, t - i * 0.012), turned).map(f1).join(' ')).join('L')}`); return s; })();
    trail.style.opacity = (0.55 * free).toFixed(2);
  } else if (ms != null) { // caught, and the hand gives way a little
    const into = (ms - AIRBORNE) / CATCH;
    angle += 16 * Math.sin(into * 2 * Math.PI) * (1 - into);
    at[0] -= 7 * Math.sin(into * Math.PI) * (1 - into);
  }
  node.setAttribute('transform', `translate(${at[0].toFixed(2)} ${at[1].toFixed(2)}) rotate(${angle.toFixed(2)})${grip ? ` translate(${-grip.toFixed(2)} 0)` : ''}`);
}

let stage = []; // what moves: { node, sid, boss, moves, parent, at: [x, y] }
let edges = [];
let wands = []; // the batons: { node, lead, hand, players: the edges to those at work }
let playing = false;
const swing = new Map(); // sid -> how much of its movement it makes, so that starting and stopping are gentle
let before = 0;
/** Draws the staves of every session on the board. Needs the board to be on the page, as it measures the boxes. */
export function drawStaves(live) {
  live.querySelectorAll('.score').forEach((s) => s.remove());
  stage = [];
  edges = [];
  wands = [];
  if (!live.isConnected || document.documentElement.dataset.theme !== 'orchestra') return;
  for (const tree of live.querySelectorAll('.tree')) {
    const session = tree.querySelector(':scope > .box.session');
    for (const n of [session, ...tree.querySelectorAll('li')]) n.style.translate = ''; // measured at rest
    const o = tree.getBoundingClientRect();
    const link = parseFloat(getComputedStyle(tree).getPropertyValue('--link-y')) || 34;
    const svg = el('svg', { class: 'score', width: Math.ceil(o.width), height: Math.ceil(o.height), 'aria-hidden': 'true' });
    const row = getComputedStyle(tree).flexDirection === 'row';
    const lead = { node: session, sid: session.dataset.sid, boss: true, moves: row && !!tree.querySelector('.box.agent.working'), parent: null };
    stage.push(lead);
    const known = new Map([[session, lead]]);
    for (const list of tree.querySelectorAll('.branch')) { // every box that has agents of its own, parents first
      const owner = list.parentElement.querySelector(':scope > .box');
      const boxes = [...list.querySelectorAll(':scope > li > .box.agent')];
      if (!owner || !boxes.length) continue;
      for (const box of boxes) {
        const actor = { node: box.parentElement, sid: box.dataset.sid, moves: row && box.classList.contains('working'), parent: owner === session ? null : known.get(owner) };
        known.set(box, actor);
        stage.push(actor);
      }
      svg.append(...staves(o, owner, boxes, link, known));
    }
    const own = edges.filter((e) => e.from === lead);
    if (row && own.length) { // where boxes are stacked (phones) there is no room beside the conductor
      const node = baton(); // last, so that it lies over the staves
      const trail = part('wand-trail', 'M0 0');
      const hand = { x: own[0].a.x - 5, y: own[0].a.y - ABOVE };
      svg.append(trail, node);
      wands.push({ node, trail, lead, hand, far: Math.min(560, Math.max(180, o.width - hand.x - 70)), players: own.filter((e) => e.notes.length) });
    }
    if (svg.childElementCount) tree.append(svg);
  }
  before = Date.now();
  draw(before, 0);
  if (edges.length && !playing && !still()) { playing = true; requestAnimationFrame(frame); }
}
function staves(o, owner, boxes, link, known) {
  const from = owner.getBoundingClientRect();
  const rects = boxes.map((b) => b.getBoundingClientRect());
  const stacked = rects[0].left < from.right;
  const lead = owner.classList.contains('session');
  const a = stacked ? { x: Math.max(from.left - o.left + 8, rects[0].left - o.left - 20), y: from.bottom - o.top + 4 }
    : { x: from.right - o.left + 5, y: from.top - o.top + (lead ? from.height / 2 : link) };
  const ends = rects.map((r) => ({ x: r.left - o.left - 5, y: r.top - o.top + link }));
  const reach = Math.max(1, ...ends.map((b) => Math.abs(b.y - a.y)));
  const wide = stacked ? 1.700 : 5.200; // between two lines at the player
  const rows = boxes.map((box, i) => {
    const state = ['working', 'done', 'quiet'].find((x) => box.classList.contains(x));
    const edge = { a, b: ends[i], stacked, wide, from: known.get(owner), to: known.get(box), notes: [],
      // The further away a player sits, the closer to the conductor its stave turns, so that they do not cross.
      bend: 0.6 - 0.32 * (Math.abs(ends[i].y - a.y) / reach) };
    edge.lines = [0, 1, 2, 3, 4].map(() => part('line', 'M0 0'));
    edge.bars = group({}, part('bar', `M0 ${-wide * 2}V${wide * 2}`), part('bar thick', `M3.200 ${-wide * 2}V${wide * 2}`));
    const length = lengthOf(course(a, ends[i], edge.bend, stacked));
    edge.time = (length / SPEED) * 1000;
    if (state === 'working') {
      const count = Math.max(stacked ? 1 : 2, Math.round(length / (stacked ? 110 : 62)));
      const { sid } = box.dataset;
      edge.notes = Array.from({ length: count }, (_, k) => ({ line: 1 + (pick(sid, 97, k * 29 + 3) % 4), shift: k / count,
        node: group({ class: 'crotchet' }, el('ellipse', { rx: 3.900, ry: 2.900, transform: 'rotate(-20)' }), ...NOTES[pick(sid, 97, k * 13 + 5) % NOTES.length]()) }));
    }
    edges.push(edge);
    return group({ class: `strand ${state}` }, ...edge.lines, edge.bars, ...edge.notes.map((n) => n.node));
  });
  const pin = el('circle', { class: 'pin', r: stacked ? 4 : 5 });
  edges.at(-1).pin = pin;
  return [...rows, pin];
}
/** Small talk (banter.js) stays with whoever says it. `actors` have a sid, and in `at` how far they are from their place at rest. */
export function carryBubbles(actors) {
  for (const b of document.getElementsByClassName('bubble')) {
    const s = actors.find((x) => x.sid === b.dataset.sid);
    if (s) b.style.translate = `${s.at[0].toFixed(2)}px ${s.at[1].toFixed(2)}px`;
  }
}
/** Puts everything where it belongs at this moment. All of it follows from the clock, so redrawing the board changes nothing. */
function draw(now, passed) {
  for (const s of stage) {
    const goal = s.moves && !still() ? 1 : 0;
    const was = swing.get(s.sid) ?? goal;
    const part = was + Math.max(-1, Math.min(1, (goal - was) * 1e6)) * Math.min(Math.abs(goal - was), passed / 1200);
    swing.set(s.sid, part);
    const [x, y] = part ? (s.boss ? conducting(now) : swaying(now, s.sid)) : [0, 0];
    const mine = [x * part, y * part];
    s.node.style.translate = part ? `${mine[0].toFixed(2)}px ${mine[1].toFixed(2)}px` : '';
    s.at = s.parent ? [mine[0] + s.parent.at[0], mine[1] + s.parent.at[1]] : mine; // agents of an agent move along with it
  }
  for (const e of edges) {
    const a = { x: e.a.x + e.from.at[0], y: e.a.y + e.from.at[1] };
    const b = { x: e.b.x + e.to.at[0], y: e.b.y + e.to.at[1] };
    const rows = strings(course(a, b, e.bend, e.stacked), e.wide);
    rows.forEach((pts, i) => e.lines[i].setAttribute('d', `M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}`));
    e.bars.setAttribute('transform', `translate(${f1(b.x)} ${f1(b.y)})`);
    e.pin?.setAttribute('cx', f1(e.stacked ? a.x : a.x - 5));
    e.pin?.setAttribute('cy', f1(e.stacked ? a.y - 4 : a.y));
    for (const n of e.notes) {
      const t = still() ? 0.3 + n.shift * 0.7 : (now / e.time + n.shift) % 1;
      const [x, y] = pointAt(rows[n.line], t);
      const seen = Math.min(1, t / 0.2, (1 - t) / 0.13);
      n.node.setAttribute('transform', `translate(${f1(x)} ${f1(y)}) scale(${(0.55 + 0.45 * Math.min(1, t / 0.2)).toFixed(2)})`);
      n.node.setAttribute('opacity', seen.toFixed(2));
    }
  }
  for (const w of wands) conduct(w, now, passed);
  carryBubbles(stage);
}
function frame() {
  if (!edges.length || !stage[0].node.isConnected || document.documentElement.dataset.theme !== 'orchestra') { playing = false; return; }
  const now = Date.now();
  draw(now, now - before);
  before = now;
  requestAnimationFrame(frame);
}

export const orchestra = {
  figure, mark, ornament, mini, scene, unit: UNIT, label: 'Concert halls', counting: 'Tuning up',
  count: (n) => `${n.toLocaleString('en')} ${n === 1 ? 'note' : 'notes'} played`, finished: (n) => `${n} ${n === 1 ? 'concert hall' : 'concert halls'} opened`,
  rule: `One note for every 50k tokens, ${UNIT} notes for a concert hall.`,
};
