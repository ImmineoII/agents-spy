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
  () => [ // the racer: a closed helmet with a fin, and the flag of the finish
    part('ne-suit', 'M-2 40C-1 35 5 32 12 31H26C33 32 37 35 38 40Z'), ...glowing('ne-l-lit', 'M7 40L11 33M12 40L16 33M30 40L27 34', 1.300), part('ne-suit-lit', 'M11 34L12 28H25L27 34L19 37Z'),
    part('ne-fin', 'M9 14L-1 2L12 2.500L16 8Z'), part('ne-shell', 'M7 20C5 8 11 0 20 0C28 0 33 6 33 14L32 25L27 30H12C9 28 7.500 24 7 20Z'),
    part('ne-glass', 'M33.200 11.500L20 10L16 15L19 21L32.800 21Z'), ...glowing('ne-l-lit', 'M31 13.500L21 12.500L18.500 15.300', 1.300), line('ne-l-seam', 'M10 24L17 26.500H31', 1),
    group({ class: 'ne-plan' }, line('ne-l-steel', 'M36 39V3', 1.600), part('ne-cloth', 'M36.500 3H46V13H36.500Z'), part('ne-check', 'M36.500 3H39.700V6.300H36.500ZM42.900 3H46V6.300H42.900ZM39.700 6.300H42.900V9.600H39.700ZM36.500 9.600H39.700V13H36.500ZM42.900 9.600H46V13H42.900Z'))],
  () => [ // the DJ: a mirror ball for a head, headphones and a record
    part('ne-suit', 'M-2 40C-1 35 5 32 12 31H25C32 32 36 35 37 40Z'), ...glowing('ne-l-blue', 'M3 40L12 33L18.500 39L25 33L32 40', 1.300), rect('ne-suit-lit', 14, 27, 9, 6),
    circle('ne-ball', 18.500, 14, 14.500), part('ne-facet', 'M18.500 -.500L24.500 .800L26 6H18.500ZM11 6H18.500V13H9.500ZM26 13H33L32 20H25.500ZM18.500 20H25.500L23 27H18.500ZM5.500 20L11 20L13 27L9 25Z'),
    line('ne-l-seam', 'M7 6.500H30M4.700 13.500H32.300M6.700 20.500H30.300M18.500 .200V27.800M18.500 -.500C8 7 8 21 18.500 28.500M18.500 -.500C29 7 29 21 18.500 28.500', 0.8), line('ne-l-white', 'M24 4.500V9.500M21.500 7H26.500', 1.100),
    line('ne-l-dark', 'M8 14C7 -5 30 -5 29 9', 2.600), rect('ne-dark-cup', 4, 10, 8, 12, 3), ...glowing('ne-l-blue', 'M8 13V19', 1.600),
    group({ class: 'ne-plan' }, circle('ne-record', 38.500, 29, 7), circle('ne-groove', 38.500, 29, 4.600), circle('ne-label', 38.500, 29, 2.200))],
  () => [group({ transform: 'translate(1.500 3.600) scale(.91)' }, // the arcade queen: hair up to the ceiling, a crown of pixels and a joystick for a sceptre
    part('ne-violet-deep', 'M27.500 10C34 6 31 -1 24 0C19 -4 9 -3 6 3C0 5 -1 13 2 17C-2 22 0 30 6 31C11 34 17 31 17 25L18 16Z'), line('ne-l-violet', 'M8 8C4 11 5 16 8 18C4 21 5 26 9 27M14 4C10 8 11 13 14 16', 1.200),
    part('ne-suit', 'M-1 40C1 35 7 32 15 31H25C32 32 36 35 37 40Z'), ...glowing('ne-l-violet', 'M9 40L15 33L21 38L26 33L31 40', 1.300), part('skin tone-2', HEAD), part('ne-violet-deep', 'M28.500 11.500C29 6 24 3.500 18 5C12 7 12 14 13 20L17.500 18C18 13.500 22 11.500 28.500 11.500Z'),
    part('ne-crown', 'M9 5V-5H12V-2H15V-5.500H19V-2H22V-5H25V5Z'), part('ne-white', 'M12 0H14.500V2.500H12ZM19.500 0H22V2.500H19.500Z'), part('inkfill', EYE), line('ne-l-violet', 'M22.500 15.500L28.500 14.800', 1.200), part('ne-lips', 'M26 24C27 22.700 28.600 22.500 29.800 23.200C29 25 27.300 25.300 26 24Z'), circle('ne-crown', 16.800, 24.500, 1.700),
    group({ class: 'ne-plan' }, line('ne-l-steel', 'M38.500 33V16', 2.200), circle('ne-violet', 38.500, 13, 4.600), circle('ne-white', 37, 11.500, 1.200), part('ne-suit-lit', 'M32.500 39V34L35 32H42L44.500 34V39Z'), circle('ne-crown', 36, 35.500, 1.300), circle('ne-crown', 41, 35.500, 1.300)))],
];
// The programs: a suit with lines of light, and a tool of their own.
const suit = (cls) => [part('ne-suit', 'M1 40C3 34.500 9.500 32 16 31L23.500 31C29.500 32 34.500 35 36 40Z'), ...glowing(cls, 'M6 40V36.500L13 33.500L20 37L27 33.500L32 36.500V40', 1.200)];
const WORKERS = [
  { light: 'ne-l-lit', // the welder: mask pushed up, and a torch
    hat: () => [part('ne-plate', 'M13 9L16 1.500L26 -3L32.500 3.500L29 10.500L20 9.500Z'), part('ne-glass', 'M23.500 1.500L28 -.300L30.500 2.500L27.500 6L23 5Z'), line('ne-l-steel', 'M12 13L16.500 8.500', 2)],
    tool: () => [line('ne-l-steel', 'M32 40L36 27', 3.400), line('ne-l-steel', 'M36 27L41 22', 2), group({ class: 'ne-spark' }, ...glowing('ne-l-lit', 'M41 13V16.500M46 20.500H44.500M44.800 16L43.700 17.200M36.500 15.500L38.700 17.700', 1.500), circle('ne-white', 41, 20.500, 2.300))] },
  { light: 'ne-l-mint', // the courier: a helmet with a fin, and a parcel of data
    hat: () => [part('ne-shell', 'M11.500 16.500C8 7 13 .500 20.500 .500C27 .500 30.500 6 29.800 12L23 11.300L19.500 17Z'), part('ne-fin', 'M9.500 9L1 1.500L14 1.800L21 .500C15 2 12 5 9.500 9Z'), ...glowing('ne-l-mint', 'M13 12C13.500 6.500 17 4 22 4', 1.200)],
    tool: () => [part('ne-parcel', 'M31 20L39 16.500L47 20V31L39 35L31 31Z'), ...glowing('ne-l-mint', 'M31 20L39 23.500L47 20M39 23.500V35M31 20L39 16.500L47 20V31L39 35L31 31Z', 1.100)] },
  { light: 'ne-l-blue', // the hacker: a hood, and a screen in the air
    hat: () => [part('ne-hood', 'M30 11.500C29 3 21 -2 12 1.500C4 5 3 16 5 25L2 34L18 33L16.500 25C14.500 17 18 11 30 11.500Z'), line('ne-l-blue', 'M29.500 11.800C19 11.500 15.500 17 17.500 25', 1.200)],
    tool: () => [part('ne-screen', 'M32.500 13H47.500V31H32.500Z'), ...glowing('ne-l-blue', 'M32.500 13H47.500V31H32.500Z', 1.100), group({ class: 'ne-spark' }, line('ne-l-ink', 'M35 17.500H40M37 21.500H45M37 25.500H42', 1.400))] },
  { light: 'ne-l-lit', // the lamp fixer: a hard hat with a lamp, and a tube to put back
    hat: () => [part('ne-helmet', 'M9.500 12C9.500 3 14 -.500 20 -.500C26 -.500 30 4 30 9.500L34.500 11.500V13H9.500Z'), line('ne-l-dark', 'M17 0V9', 1.200), circle('ne-white', 29, 5.500, 3)],
    tool: () => [group({ class: 'ne-spark' }, ...glowing('ne-l-lit', 'M37 14V32H43V14', 2.300)), line('ne-l-steel', 'M37 12.500V10.500M43 12.500V10.500', 2.800), line('ne-l-steel', 'M34 39L40 34', 2.600)] },
  { light: 'ne-l-mint', // the glitch hunter: a scope on one eye, and a net with a bug made of pixels
    hat: () => [line('ne-l-dark', 'M11.500 14L27 13.500', 2.400), rect('ne-dark-cup', 23.500, 13.500, 8.500, 6.500, 1), circle('ne-mint', 30.500, 16.700, 1.900)], covers: true,
    tool: () => [line('ne-l-steel', 'M33 40L38.500 25', 2.400), part('ne-net', 'M33 16C33 9 47.500 9 47.500 16C47.500 22 44 26 40 26S33 22 33 16Z'), ...glowing('ne-l-mint', 'M33 16C33 9 47.500 9 47.500 16C47.500 22 44 26 40 26S33 22 33 16Z', 1.300), part('ne-white ne-spark', 'M38 14H40V16H42V14H44V18H42V20H40V18H38Z')] },
  { light: 'ne-l-violet', // the synth player: big headphones, and a keyboard on a strap
    hat: () => [line('ne-l-dark', 'M13.500 16C10 0 29 -1 27.500 9', 2.800), rect('ne-dark-cup', 9.500, 13, 8, 11, 3), ...glowing('ne-l-violet', 'M13.500 16V21', 1.700)],
    tool: () => [part('ne-keys', 'M29 33L44 13L48 16L35 38Z'), line('ne-l-dark', 'M33.500 30.500L37.500 33.500M36.200 27L40 29.700M38.800 23.500L42.300 26M41.400 20L44.700 22.300', 1.500), ...glowing('ne-l-violet', 'M29 33L44 13L48 16L35 38Z', 1.100)] },
  { light: 'ne-l-blue', // the drone pilot: an aerial on a headband, and the drone
    hat: () => [line('ne-l-steel', 'M8 6L27 10', 2.400), line('ne-l-steel', 'M12 5L8 -4.500', 1.300), circle('ne-blue', 8, -4.500, 1.800)],
    tool: () => [group({ class: 'ne-plan' }, line('ne-l-steel', 'M34 13V17M44 13V17M34 17L37.500 20H40.500L44 17', 1.500), ...glowing('ne-l-blue', 'M31.500 12.500H36.500M41.500 12.500H46.500', 1.500), part('ne-screen', 'M34.800 18.500H43.300L41.800 25H36.300Z'), circle('ne-white', 39, 21.700, 1.700)), rect('ne-dark-cup', 33, 33, 10, 5.500, 1.500), line('ne-l-blue', 'M36 33V29.500', 1.300)] },
  { light: 'ne-l-lit', // the archivist: a cap with a tassel, and a book of light
    hat: () => [part('ne-dark-cup', 'M11 9L12 4H26L28 9Z'), part('ne-suit-lit', 'M4 2.500L20 -3.500L34 2.500L19 7.500Z'), line('ne-l-lit', 'M19 2L7 4.500V12', 1.200)],
    tool: () => [part('ne-screen', 'M30.500 18L39 21L47.500 18V31.500L39 34.500L30.500 31.500Z'), ...glowing('ne-l-lit', 'M39 21V34.500M30.500 18L39 21L47.500 18V31.500L39 34.500L30.500 31.500Z', 1.100), line('ne-l-ink ne-spark', 'M33 22.500L36.500 23.700M33 26L36.500 27.200M41.500 23.700L45 22.500M41.500 27.200L45 26', 1.100)] },
  { light: 'ne-l-steel', // the clockmaker: a tall hat, and the clock of the whole city
    hat: () => [part('ne-hood', 'M11 9L12.500 -2.500H26.500L28.500 9Z'), part('ne-hood', 'M6 7.500H33.500V10.800H6Z'), ...glowing('ne-l-lit', 'M12 5.500H28', 1.300)],
    tool: () => [circle('ne-screen', 39.500, 23, 8), circle('ne-line ne-l-lit', 39.500, 23, 8), line('ne-l-ink', 'M39.500 17V23L43.500 25.500', 1.500)] },
  { light: 'ne-l-mint', // the guard of the firewall: a crested helmet, and a shield
    hat: () => [part('ne-mint-deep', 'M3 15C1 3 9 -6 21 -5.500L30 -2L27 3L13 5L9 16Z'), part('ne-plate', 'M10 15C9 5 14 1.500 20 1.500C26 1.500 30 5.500 30 11L22 11L17 20L12 22Z')],
    tool: () => [part('ne-parcel', 'M32 15L40 12L48 15V25C48 31 44 35 40 37C36 35 32 31 32 25Z'), ...glowing('ne-l-mint', 'M32 15L40 12L48 15V25C48 31 44 35 40 37C36 35 32 31 32 25Z', 1.300), group({ class: 'ne-spark' }, circle('ne-mint', 40, 21.500, 3), part('ne-mint', 'M39 22H41L42.500 30H37.500Z'))] },
  { light: 'ne-l-mint', // the gardener: a wide hat, and a plant that grows in square turns
    hat: () => [part('ne-straw', 'M12 7L14 0H25L27 7Z'), part('ne-straw', 'M2 10L12 5.500H28L37 9.500L20 11Z'), line('ne-l-mint', 'M13 5.500H27', 1.500)],
    tool: () => [...glowing('ne-l-mint', 'M39.500 31V14M39.500 26H34.500V21M39.500 22H44.500V17', 1.500), group({ class: 'ne-spark' }, circle('ne-mint', 39.500, 12.500, 2.600), circle('ne-mint', 34.500, 19.500, 2.200), circle('ne-mint', 44.500, 15.500, 2.200)), part('ne-plate', 'M34 31H45L43.500 38.500H35.500Z')] },
  { light: 'ne-l-violet', // the sign painter: a headband that flutters, and a spray can
    hat: () => [line('ne-l-violet', 'M12 12.500L28.500 10.500', 2.800), line('ne-l-violet', 'M12.500 12.500L4 10M12.500 13L5 17', 2)],
    tool: () => [rect('ne-plate', 33, 23, 8.500, 15, 1.500), rect('ne-violet', 33, 28, 8.500, 5), rect('ne-dark-cup', 35, 19, 4.500, 4), group({ class: 'ne-spark' }, ...[[42, 19, 1.200], [45, 16.500, 1.500], [45.500, 21, 1.200], [42.500, 14, 1.100], [47.500, 13, 1.200]].map((c) => circle('ne-violet', ...c)))] },
];
const program = (state, look) => {
  const { light, hat, tool, covers } = WORKERS[look % WORKERS.length];
  const { skin, hair, face } = person(look);
  return [...suit(light), part(skin, HEAD), ...hair, ...hat(), ...(covers ? [] : face), ...(state === 'done'
    ? [part('ink', `${covers ? '' : 'M23.500 18.300C24.600 16.800 26.500 16.800 27.500 18.200'}M25.500 23C26.500 24.600 28 24.500 29.200 23.500`), ...glowing(light, 'M33.500 28.500L38 33L46.500 22', 2.200)] // a tick of light
    : state === 'quiet' ? [part('ink', `${covers ? '' : 'M23.500 17.700C24.600 19.200 26.500 19.200 27.500 18'}M27.500 23.900L29.200 24`)]
      : [...(covers ? [] : [part('inkfill', EYE), part('ink', 'M23.300 15.600L27.500 15.700')]), part('ink', 'M26.500 23.800C27.500 24.500 28.500 24.400 29.300 23.800'), ...tool()])];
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
// The others: a dark shape with its outline lit. `side` is in the shade, `cool` are the faint lines and `mint` the green ones.
const lit = (plan, { side, dark, cool, bright = '', mint, more = [] }) => ({ plan, draw: () => [part('ne-wall', plan), ...(side ? [part('ne-side', side)] : []), ...(dark ? [part('ne-dark', dark)] : []), ...(cool ? [line('ne-l-cool', cool, 1)] : []),
  ...glowing('ne-l-lit', plan + bright, 1.100), ...(mint ? glowing('ne-l-mint', mint, 1.300) : []), ...more] });
const ring = (x, y, r) => `M${x} ${y - r}A${r} ${r} 0 1 1 ${x - 0.1} ${y - r}Z`;
BUILDINGS.push(
  lit('M22 0L46 -44V-54H54V-44L78 0H64L50 -26L36 0Z', { cool: 'M31 -17H41M59 -17H69M39 -31H61M50 -26V-54', mint: 'M42 -56A8 8 0 0 0 42 -45M58 -56A8 8 0 0 1 58 -45M37 -59.500A14 14 0 0 0 37 -41.500M63 -59.500A14 14 0 0 1 63 -41.500' }), // a transmitter
  lit('M5 0L50 -56L95 0Z', { side: 'M50 -56L95 0H62Z', cool: 'M16 -14H84M27 -28H73M39 -42H61M50 -56L38 0', bright: 'M50 -56L62 0', mint: 'M46 -60H54' }), // a pyramid of glass
  lit('M12 0V-22A38 36 0 0 1 88 -22V0Z', { side: 'M62 0V-55A38 36 0 0 1 88 -22V0Z', cool: 'M12 -10H88M24 0V-10M37 0V-10M63 0V-10M76 0V-10', bright: 'M12 -22H88', mint: 'M54 -34L72 -58L79 -53L61 -29Z' }), // an observatory
  lit('M12 0V-58H36V-38H64V-50H88V0H64V-26H36V0Z', { side: 'M27 0V-58H36V0ZM79 0V-50H88V0Z', cool: 'M17 -50H31M17 -42H31M17 -34H31M17 -26H31M17 -18H31M17 -10H31M69 -42H83M69 -34H83M69 -26H83M69 -18H83M69 -10H83', mint: 'M36 -32H64' }), // two towers with a bridge in the sky
  { plan: `${ring(50, -32, 28)}M50 -32L68 0H32Z`, // a big wheel
    draw: () => [line('ne-l-cool', [0, 1, 2, 3].map((i) => { const [x, y] = [28 * Math.cos(i * Math.PI / 4), 28 * Math.sin(i * Math.PI / 4)]; return `M${f1(50 - x)} ${f1(-32 - y)}L${f1(50 + x)} ${f1(-32 + y)}`; }).join('') + ring(50, -32, 20), 1), ...glowing('ne-l-lit', `${ring(50, -32, 28)}M32 0L50 -32L68 0M26 0H74`, 1.300),
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => rect('ne-mint', f1(47.5 + 28 * Math.cos(i * Math.PI / 4)), f1(-34 + 28 * Math.sin(i * Math.PI / 4)), 5, 4.5, 1)), circle('ne-white', 50, -32, 3)] },
  lit('M2 0V-20C14 -20 16 -56 30 -56S44 -14 56 -14S66 -40 78 -40S90 -16 98 -16V0Z', { cool: 'M8 0V-23M16 0V-36M23 0V-50M30 0V-55M37 0V-47M44 0V-28M56 0V-13M67 0V-28M78 0V-39M88 0V-27M2 -8H98', mint: 'M25 -58H35L37 -53' }), // a roller coaster
  lit('M16 0V-6H40V-42C40 -52 48 -60 48 -60S56 -52 56 -42V-6H66V-50H76V-6H86V0Z', { side: 'M48 -60S56 -52 56 -42V-6H48Z', cool: 'M66 -14L76 -22M66 -22L76 -14M66 -30L76 -38M66 -38L76 -30M56 -36H66M56 -20H66', mint: 'M40 -20L32 -8V-6M48 -42V-36' }), // a rocket on its pad
  lit('M4 0V-20C4 -48 96 -48 96 -20V0Z', { dark: 'M16 0V-16C16 -34 84 -34 84 -16V0Z', cool: 'M30 0L44 -20M70 0L56 -20M40 0L48 -20M60 0L52 -20M25 -4H75M33 -10H67M39 -15H61', bright: 'M16 0V-16C16 -34 84 -34 84 -16V0', mint: `${ring(50, -48, 7)}M50 -52V-48H53` }), // the railway station
  lit('M26 0L34 -12L24 -24L36 -36L30 -48L50 -60L70 -48L64 -36L76 -24L66 -12L74 0Z', { side: 'M50 -60L70 -48L64 -36L76 -24L66 -12L74 0H56L52 -12L58 -24L50 -36L54 -48Z', cool: 'M34 -12H66M24 -24H76M36 -36H64M30 -48H70', bright: 'M50 -60L54 -48L50 -36L58 -24L52 -12L56 0' }), // the twisted tower
  { plan: 'M12 0V-46H36V-58H64V-46H88V0Z', // a hotel of capsules
    draw: () => [part('ne-wall', 'M12 0V-46H36V-58H64V-46H88V0Z'), ...[[15, -43], [15, -29], [15, -15], [39, -55], [39, -43], [39, -29], [39, -15], [63, -43], [63, -29], [63, -15]].flatMap(([x, y], i) => [rect(i % 3 === 1 ? 'ne-mint' : 'ne-side', x, y, 22, 10, 5), ...glowing('ne-l-lit', `M${x + 5} ${y}H${x + 17}A5 5 0 0 1 ${x + 17} ${y + 10}H${x + 5}A5 5 0 0 1 ${x + 5} ${y}Z`, 0.900)]), line('ne-l-cool', 'M12 0V-46H36V-58H64V-46H88V0', 1)] },
  lit('M50 -60L78 -34L58 -6H68V0H32V-6H42L22 -34Z', { side: 'M50 -60L78 -34L58 -6H50Z', cool: 'M50 -60L36 -34L46 -6M50 -60L64 -34L54 -6', bright: 'M22 -34H78' }), // the diamond
  lit('M4 0C13 -16 13 -28 7 -42H39C33 -28 33 -16 42 0ZM58 0C67 -16 67 -28 61 -42H93C87 -28 87 -16 96 0Z', { side: 'M28 0V-42H39C33 -28 33 -16 42 0ZM82 0V-42H93C87 -28 87 -16 96 0Z', cool: 'M12 -30H34M12 -18H35M66 -30H88M66 -18H89M42 -4H58', mint: 'M53 -34L45 -20H54L47 -8M16 -47V-54H24V-59M70 -47V-54H78V-59' }), // the power station
  lit('M6 0V-22H20V-40H34V-56H48V-34H62V-50H76V-28H94V0Z', { cool: 'M8 -6H92M8 -12H92M8 -18H92M22 -24H92M22 -30H74M22 -36H46M36 -42H46M36 -48H46M64 -36H74M64 -42H74', mint: 'M6 -27H20M20 -45H34M34 -61H48M48 -39H62M62 -55H76M76 -33H94' }), // the club, as loud as it looks
  lit('M18 0V-14H46V-36A12 12 0 1 1 54 -36V-14H82V0Z', { side: 'M50 -14H82V0H50Z', cool: 'M18 -7H82M40 -14V-18H60V-14', mint: `${ring(72, -10.5, 2.5)}M44 -50A8 8 0 0 1 50 -54` }), // a statue of a joystick
  lit('M10 0V-6H37L42 -42H38V-54H62V-42H58L63 -6H90V0Z', { side: 'M50 -54H62V-42H58L63 -6H50Z', dark: 'M41 -52H59V-44H41Z', cool: 'M40 -32H60M39 -22H61M38 -12H62M44 -54L50 -60L56 -54', mint: 'M36 -48L8 -56M36 -46L8 -42M64 -48L92 -56M64 -46L92 -42' }), // the lighthouse
  lit('M10 0V-28A40 30 0 0 1 90 -28V0H76V-27A26 19 0 0 0 24 -27V0Z', { cool: 'M31 0V-25A19 13 0 0 1 69 -25V0M39 0V-22A11 8 0 0 1 61 -22V0', mint: 'M46 0V-18H54V0M50 -62V-54' }), // a gate to somewhere else
);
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
// A box that was just drawn again does not count as hovered for a moment, so whoever was held then stays held.
const held = new Set();
let redrawn = 0;
function holds(sid, node, now) {
  if (node.matches(':hover, :focus-visible, :has(:focus-visible)')) held.add(sid);
  else if (now - redrawn > 150) held.delete(sid);
  return held.has(sid);
}
const rounds = new Map(); // session -> { route, start, rest, sid, shown, plan: a disc is still to come, disc: when it goes }, so a redraw finds the boss where it was
// Now and then the boss throws a disc of light at the program it is with. The words around it are in banter.js: `before` says whether the
// boss could speak (if not it waits), `after` is called when the disc hits.
const THROWS = 0.45; // how many visits come with one
const WARN = 2100; // ms from the words to the throw, enough to read them
const SWING = 380; // ms the boss takes to swing
const FLY = 720; // ms until it hits, off the edge of another card if there is one
const BACK = 620; // ms until it is back
let words = { before: () => false, after: () => {} };
export const onDisc = (tell) => { words = tell; };
const struck = new Set(); // sessions whose disc has hit
/** ms since this session let go of its disc; below 0 while the boss swings. Null when there is none. */
function thrown(sid, now) {
  const r = rounds.get(sid);
  const ms = r?.sid ? now - r.disc : -Infinity;
  return ms > -SWING && ms < FLY + BACK ? ms : null;
}
/** Ordinary orders go to the program the boss is with: { wait, agent }, see banter.js. */
export const nextProgram = (sid, after) => ({ wait: after, agent: rounds.get(sid)?.sid });
const SIDE = 13; // px that it can go to the right
function visit(boss, now, passed) {
  const { sid, node, programs, low, high } = boss;
  if (still() || !boss.row) { rounds.delete(sid); return [0, 0]; }
  let r = rounds.get(sid);
  if (!r) rounds.set(sid, r = { route: [[0, 0]], start: now, rest: now + 900, sid: null, shown: [0, 0], plan: false, disc: Infinity });
  if (holds(sid, node, now)) { r.start += passed; r.rest += passed; r.disc += passed; return r.shown; } // waits, so that it can be clicked
  const go = (x, y, who) => { // out, along and in again: never diagonally
    const [x0, y0] = r.shown;
    const to = Math.min(high, Math.max(low, y));
    const back = Math.min(x0, x, 0);
    const route = [[x0, y0], [back, y0], [back, to], [x, to]];
    const there = now + (walked(route) / GLIDE) * 1000;
    const plan = !!who && Math.random() < THROWS;
    Object.assign(r, { route, sid: who, start: now, there, plan, disc: Infinity, rest: there + between(VISIT) + (plan ? 1500 : 0) });
  };
  if (!programs.length) { if (r.sid) go(0, 0, null); }
  else if (now >= r.rest || (r.sid && !programs.some((p) => p.sid === r.sid))) {
    const others = programs.filter((p) => p.sid !== r.sid);
    const next = others[Math.floor(Math.random() * others.length)] ?? programs[0];
    go(between([5, SIDE]), next.y + between([-6, 6]), next.sid);
  }
  if (r.plan && now >= r.there && now < r.rest && words.before(sid, r.sid)) {
    r.plan = false;
    r.disc = now + WARN;
    r.rest = r.disc + FLY + BACK + 3200; // stays for the answer
  }
  const [x, y] = r.shown = along(r.route, ((now - r.start) / 1000) * GLIDE);
  const ms = thrown(sid, now);
  return ms == null ? r.shown : [x + (ms < 0 ? -7 * (1 + ms / SWING) : 6 * Math.exp(-ms / 150) - 5 * Math.exp(-Math.abs(ms - FLY - BACK) / 60)), y]; // the swing, and the catch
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
      const goal = !s.moves || still() || holds(s.sid, s.node.querySelector(':scope > .box'), now) ? 0 : 1;
      const was = shares.get(s.sid) ?? goal;
      const share = was + Math.sign(goal - was) * Math.min(Math.abs(goal - was), passed / 300);
      shares.set(s.sid, share);
      s.own = share ? step(now, s.sid).map((v) => v * share) : [0, 0];
      const hit = share && s.lead && rounds.get(s.lead)?.sid === s.sid ? (thrown(s.lead, now) ?? -1) - FLY : -1;
      if (hit >= 0) s.own = [s.own[0] + 9 * Math.exp(-hit / 130) * Math.cos(hit / 45), s.own[1]];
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
        const one = { node: box.parentElement, sid: box.dataset.sid, moves: row && working, lead: owner === session ? boss.sid : null, parent: owner === session ? null : known.get(owner), at: [0, 0] };
        known.set(box, one);
        stage.push(one);
        if (owner === session && working) boss.programs.push({ sid: one.sid, y: box.getBoundingClientRect().top - r.top });
      }
      svg.append(...tracks(o, owner, boxes, link, known));
    }
    if (svg.childElementCount) tree.append(svg);
  }
  before = redrawn = Date.now();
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
  if (fan.from.boss && !stacked && fan.runs.some((run) => run.working)) fan.disc = { trail: [line('ne-trail ne-aura', 'M0 0', 6), line('ne-trail ne-top', 'M0 0', 1.8)], bits: part('ne-bits', 'M0 0'), node: group({ class: 'ne-thrown' }, circle('ne-disc-body', 0, 0, 10), circle('ne-disc-edge', 0, 0, 10), circle('ne-disc-hole', 0, 0, 4), line('ne-l-white', 'M0 -7A7 7 0 0 1 7 0', 1.6)) };
  fans.push(fan);
  return [...fan.runs.toSorted((p, q) => p.working - q.working).map((run) => group({ class: `ne-run${run.working ? ' working' : ''}` }, run.track, ...(run.working ? [run.aura, run.wall, run.foot, run.top] : []), run.port, ...(run.working ? [run.bike] : []))), fan.pin, ...(fan.disc ? [...fan.disc.trail, fan.disc.bits, fan.disc.node] : [])];
}
/** The disc on its way: off the edge of another card, against the portrait of the program, and straight back to the boss. */
function fly({ trail, bits, node }, sid, a, runs, ends, now) {
  const i = runs.findIndex((run) => run.to.sid === rounds.get(sid)?.sid);
  const ms = i < 0 ? null : thrown(sid, now);
  for (const n of [...trail, bits, node]) n.style.display = ms == null ? 'none' : '';
  if (ms == null) { struck.delete(sid); return; }
  const goal = [ends[i].x + 40, ends[i].y];
  const from = [a.x, a.y];
  const others = ends.filter((_, k) => k !== i).sort((p, q) => Math.abs(p.y - goal[1]) - Math.abs(q.y - goal[1]));
  const wall = others[0] && [others[0].x + 2, others[0].y + (others[0].y < goal[1] ? 62 : -22)]; // the edge of the card next to it
  const out = wall ? [from, wall, goal] : [from, goal];
  const long = (pts) => pts.reduce((n, p, k) => (k ? n + Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1]) : 0), 0);
  const spot = (pts, share) => { let left = long(pts) * Math.min(1, Math.max(0, share)); for (let k = 1; k < pts.length; k++) { const [p, q] = [pts[k - 1], pts[k]]; const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (left <= d && d) return [[p[0] + ((q[0] - p[0]) * left) / d, p[1] + ((q[1] - p[1]) * left) / d], k]; left -= d; } return [pts.at(-1), pts.length - 1]; };
  const [pts, t] = ms < FLY ? [out, ms / FLY] : [[goal, from], (ms - FLY) / BACK];
  const [[x, y], leg] = spot(pts, t);
  const [tail, start] = spot(pts, t - (ms < FLY ? 0.28 : 0.35));
  const grown = ms < 0 ? 0.3 + 0.7 * (1 + ms / SWING) : 1;
  node.setAttribute('transform', `translate(${f1(x)} ${f1(y)}) scale(${grown.toFixed(2)}) rotate(${f1((now / 1.4) % 360)})`);
  for (const l of trail) l.setAttribute('d', path([tail, ...pts.slice(start, leg), [x, y]]));
  const hit = ms - FLY;
  const [knock, w] = hit >= 0 ? [hit, goal] : wall ? [ms - (FLY * long(out.slice(0, 2))) / long(out), wall] : [-1, goal]; // pixels fly off where it touches something
  const life = hit >= 0 ? 560 : 240;
  bits.style.opacity = knock >= 0 ? Math.max(0, 1 - knock / life).toFixed(2) : 0;
  if (knock >= 0) bits.setAttribute('d', Array.from({ length: hit >= 0 ? 14 : 6 }, (_, k) => { const q = k * 2.4; const far = (hit >= 0 ? 12 + 30 * (0.5 + (k % 4) / 6) : 14) * (1 - (1 - Math.min(1, knock / life)) ** 2); const r = 2.6 - (k % 3) * 0.6; return `M${f1(w[0] + far * Math.cos(q) - r)} ${f1(w[1] + far * Math.sin(q) - r)}h${2 * r}v${2 * r}h${-2 * r}Z`; }).join(''));
  if (hit >= 0 && !struck.has(sid)) { struck.add(sid); words.after(sid, runs[i].to.sid); }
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
  for (const { a, from, stacked, pin, runs, disc } of fans) {
    const start = { x: a.x + from.at[0], y: a.y + from.at[1] };
    const ends = runs.map(({ b, to }) => ({ x: b.x + to.at[0], y: b.y + to.at[1] }));
    const reach = Math.max(60, ...ends.map((b) => Math.abs(b.y - start.y)));
    if (disc) fly(disc, from.sid, start, runs, ends, now);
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
