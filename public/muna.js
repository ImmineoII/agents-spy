// Artwork for the Muna the Mangaka look: a manga studio on deadline. The session is Muna or one of three other mangaka, its agents
// are the assistants, and the tokens a project uses build what is on the pages. New class names start with mu-, as all stylesheets
// are loaded. Everything is drawn in ink: a dark outline around flat colour, with dots (screentone) for the shadows.
import { LAYOUTS, el, gradient, placeOf, standing, turn, widthOf } from '/egypt.js';
import { carryBubbles, course, f1, group, lengthOf, pick, pointAt, still } from '/orchestra.js';
import { PLANS } from '/muna-plans.js';

const UNIT = 42; // panels for one chapter
const [INK, PAPER, PINK, GREEN, BLUE, YELLOW, ORANGE, VIOLET, STEEL, RED, WOOD, SKY] = ['#16141a', '#fffdf6', '#e8306f', '#3aa35c', '#4b87d1', '#ffd45c', '#f2903a', '#7d5bb5', '#b9c1cc', '#d3303c', '#a8703f', '#cfe6f7'];
const TONE = 'url(#mu-tone)';
/** A shape in ink. Without a width it has no outline. */
const ink = (fill, d, width = 1.5, stroke = INK) => el('path', { fill, d, ...(width && { stroke, 'stroke-width': width, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }) });
const pen = (d, width = 1.5, stroke = INK) => ink('none', d, width, stroke);
const flat = (fill, d) => ink(fill, d, 0);
const dot = (fill, cx, cy, r, width = 1.5) => el('circle', { fill, cx, cy, r, ...(width && { stroke: INK, 'stroke-width': width }) });
const oval = (fill, cx, cy, rx, ry, width = 1.5, turned = 0) => el('ellipse', { fill, cx, cy, rx, ry, ...(width && { stroke: INK, 'stroke-width': width }), ...(turned && { transform: `rotate(${turned} ${cx} ${cy})` }) });
const box = (fill, x, y, w, h, width = 1.5) => ink(fill, `M${x} ${y}h${w}v${h}h${-w}Z`, width);
const tones = (size = 4, r = 1.05) => el('pattern', { id: 'mu-tone', width: size, height: size, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, el('circle', { cx: size / 2, cy: size / 2, r, fill: INK }));
const spark = (x, y, r, fill = YELLOW, width = 1.5) => ink(fill, `M${x} ${y - r}Q${x + r * 0.15} ${y - r * 0.15} ${x + r} ${y}Q${x + r * 0.15} ${y + r * 0.15} ${x} ${y + r}Q${x - r * 0.15} ${y + r * 0.15} ${x - r} ${y}Q${x - r * 0.15} ${y - r * 0.15} ${x} ${y - r}Z`, width);

// ---------- portraits ----------
// Drawn on 110 units, looking to the right. Lines are thick, so that they are still lines at 42 px.
const L = 3;
const eye = (x, y, colour, h = 7.5) => [oval('#fff', x, y, 5.2, h, 0), oval(INK, x + 0.8, y + 0.4, 4.2, h - 0.6, 0), oval(colour, x + 0.8, y + h * 0.42, 2.9, h * 0.4, 0), dot('#fff', x + 2.3, y - h * 0.4, 1.9, 0), dot('#fff', x - 0.9, y + h * 0.45, 1, 0),
  pen(`M${x - 6} ${y - h * 0.5}Q${x} ${y - h * 1.45} ${x + 6} ${y - h * 0.55}`, L)];
const narrow = (x, y, colour) => [flat('#fff', `M${x - 5} ${y + 3}Q${x - 4} ${y - 4} ${x} ${y - 4}Q${x + 5} ${y - 4} ${x + 5} ${y + 2.5}Q${x} ${y + 6} ${x - 5} ${y + 3}Z`), oval(INK, x + 0.8, y + 0.6, 3.4, 4.4, 0), oval(colour, x + 0.8, y + 2.4, 2.1, 1.7, 0), dot('#fff', x + 2, y - 1, 1.3, 0), pen(`M${x - 6} ${y - 1.5}Q${x} ${y - 6} ${x + 6} ${y - 1.5}`, 2.8)];
const happy = (x, y) => pen(`M${x - 6} ${y + 2.5}Q${x} ${y - 7} ${x + 6} ${y + 2.5}`, L);
const asleep = (x, y) => pen(`M${x - 6} ${y}Q${x} ${y + 6} ${x + 6} ${y}`, L);
const HEAD = 'M35 44C34 64 44 76 56 80C68 76 77 63 76 44C74 28 37 28 35 44Z';
const head = (skin) => [ink(skin, 'M35 58C29 53 28 64 35 66', L), ink(skin, HEAD, L)];
const neck = (skin) => [ink(skin, 'M46 72V90H63V74Z', L), flat(TONE, 'M47.500 78Q55 84 61.500 77V84Q54 88 47.500 84Z')];
const shirt = (colour) => [ink(colour, 'M10 114C11 96 28 90 45 87Q54 96 64 87C82 90 98 96 99 114Z', L), flat(TONE, 'M12.500 112C14 99 21 95 29 92.500L34 112Z')];
const blush = () => pen('M41 71.500l2.500-3M45 72.500l2.500-3M67 72.500l2.500-3M71 70.500l2-3', 1.8, PINK);
const curls = (colour, list) => list.map(([x, y, r]) => dot(colour, x, y, r, L));

const HAIR = '#3f2c2a';
/** Muna: long wavy hair, stubble, ink on his cheek, and on some days a green winter hat. */
function himself() {
  return [
    ink(HAIR, 'M54 16C32 14 20 30 24 44C14 50 15 61 22 65C12 72 15 84 23 86C18 93 24 99 33 98C42 96 45 90 45 82H64C65 91 69 97 78 97C87 97 91 91 86 85C95 81 96 70 87 65C95 58 93 48 85 44C88 28 76 15 54 16Z', L),
    pen('M27 50C21 55 24 60 29 64C22 71 23 78 30 83C26 88 28 92 32 93M82 50C88 55 86 60 81 64C88 71 87 78 81 83C84 88 82 91 78 92', 2, '#b08a72'),
    ink('#eec4a2', 'M43 74V92H66V76Z', L), ink('#fff', 'M4 114C5 95 22 89 42 86L54 98L67 86C86 89 101 95 102 114Z', L), ink('#4a5b7d', 'M4 114C5 95 22 89 40 86.500L44 114ZM102 114C101 95 86 89 69 86.500L64 114Z', L), ink('#4a5b7d', 'M42 86L36 92L48 104L54 97L60 104L73 92L67 86', L),
    ink('#eec4a2', 'M34 57C28 52 27 63 34 66', L), ink('#eec4a2', 'M34 43C33 58 35 68 40 75L50 84Q56 86.500 62 84L72 74C76 67 77 56 76 43C74 28 36 28 34 43Z', L),
    ...narrow(49, 57, '#4c9a62'), ...narrow(67, 57, '#4c9a62'), pen('M41.500 49.500L55 48.500M62 48.500L74.500 49.500', 4.6, HAIR), pen('M59 58L62.500 67.500L58 68', 2.2), pen('M51 74.500Q58 77 65 73', 2.6), pen('M54 80.500L55 82M58.500 80.500V82.200M62.500 80L62 81.500M49 78.500L50.500 80M67 77.500L66 79', 1.6, HAIR), pen('M41 67L46 65.500', 3),
    ink(HAIR, 'M60 18C38 14 26 30 28 47C24 56 31 60 28 68C36 65 36 58 36 53C44 50 54 43 60 32C64 42 72 44 75 52C76 58 74 63 81 69C80 62 86 57 82 46C82 28 74 19 60 18Z', L), pen('M46 24C38 28 34 36 34 45M66 25C74 29 77 36 78 44', 2, '#b08a72'),
    ...(hatDay() ? [ink(GREEN, 'M27 34C24 16 38 7 56 7C74 7 87 16 83 34Z', L), flat(TONE, 'M70 10C82 14 87 24 83 34H72C76 26 75 17 70 10Z'), pen('M36 26L42 19L48 26L54 19L60 26L66 19L72 26', 2.6, '#d9f5e0'), ink('#2b8248', 'M25 30Q55 21 85 30Q88 35 85 41Q55 32 25 41Q22 35 25 30Z', L), pen('M35 29.500V37M45 27.500V35M55 26.500V34M65 27V34.500M75 29V36.500', 2), dot('#fff', 56, 3, 7, L)] : []),
    ink(PINK, 'M78 110L92 76L98 79L85 112Z', L), ink(YELLOW, 'M92 76L98 62L98 79Z', 2.4),
  ];
}
// The hat comes and goes with the clock, about one day in three, where a day has five minutes. It changes when the board is drawn again.
const hatDay = () => { const x = Math.sin(Math.floor(Date.now() / 300000) * 12.9898) * 43758.5453; return x - Math.floor(x) < 0.36; };
const MANGAKA = [
  himself,
  () => [ // the horror artist: straight black hair over one eye, and a brush that drips
    ink('#2a2638', 'M55 14C28 13 22 36 24 60L15 114H95L87 60C90 34 80 14 55 14Z', L), ink('#f3f0e6', 'M46 72V92H63V74Z', L), ink('#4b4560', 'M12 114C14 98 28 92 44 88V80H65V88C82 92 94 98 97 114Z', L), pen('M46 86H63', 2),
    ink('#f3f0e6', HEAD, L), oval('#c9bfd6', 48, 62, 7, 9, 0), dot('#fff', 48.500, 57, 6.300, 2.600), dot(INK, 49.500, 57, 2.400, 0), pen('M42 68Q48 71 54 68', 2), pen('M47 75L50 72.500L53 75L56 72.500L59 75L62 72.500', 2.4),
    ink('#2a2638', 'M46 20C30 22 28 40 31 62C36 54 40 44 45 34C50 56 60 72 76 86C86 66 86 40 78 28C70 16 56 16 46 20Z', L), pen('M54 28C58 46 66 60 74 70M66 26C72 38 76 50 77 62', 2, '#7d74a3'),
    ink('#fff', 'M34 22a7 7 0 1 1 12 4.500V31H36V27A7 7 0 0 1 34 22Z', 2.4), dot(INK, 38.500, 22.500, 1.700, 0), dot(INK, 43.500, 22.500, 1.700, 0),
    pen('M84 112L95 78', 7), pen('M84 112L95 78', 3, WOOD), ink(RED, 'M91 78C90 70 96 66 98 58C103 66 104 74 99 81Z', 2.4), ink(RED, 'M99 86c3 4 3 7 0 7s-3-3 0-7Z', 2)],
  () => [ // the romance artist: pink ringlets, a rose, and stars in the eyes
    ...curls('#f59ac0', [[22, 48, 11], [88, 48, 11], [18, 64, 11], [92, 64, 11], [22, 81, 11], [88, 81, 11], [30, 30, 13], [80, 30, 13], [42, 17, 13], [68, 17, 13], [55, 13, 12]]), ink('#f59ac0', 'M26 40H84V70H26Z', 0),
    ...neck('#a06a48'), ink('#fff', 'M10 114C11 98 26 92 42 88L54 97L66 88C84 92 98 98 99 114Z', L), ...curls('#fff', [[36, 94, 6], [46, 98, 6], [62, 98, 6], [72, 94, 6]]), dot(PINK, 54, 100, 4.500, 2.400), ...head('#a06a48'),
    ...eye(47, 58, '#b04cc0', 10), ...eye(67, 58, '#b04cc0', 10), spark(48.500, 54, 4, '#fff', 0), spark(68.500, 54, 4, '#fff', 0), pen('M40 50L36.500 47M41 47L39 43.500M74 48L77.500 45', 2), blush(), pen('M52 74Q57 78 62 74', 2.6),
    ink('#f59ac0', 'M56 24C38 20 30 34 33 50C42 48 50 42 55 33C61 42 69 48 78 50C80 34 74 22 56 24Z', L), pen('M42 30C38 34 37 39 37 43M68 29C73 33 75 38 75 43', 2, '#ffd9e8'),
    dot(RED, 78, 25, 8.500, L), pen('M78 25a2.500 2.500 0 1 1 3 2.500a5 5 0 0 1-7-3', 2, '#ffb3b8'), ink(GREEN, 'M85 31Q93 31 95 38Q87 39 85 31Z', 2.2),
    ink('#fff', 'M80 112L88 86C82 74 92 62 104 58C106 74 102 86 91 88L85 112Z', 2.6), pen('M86 104L99 68', 2), spark(12, 24, 8), spark(103, 102, 6)],
  () => [ // the old master: no hair on top, a long beard, and a kimono
    ...curls('#fff', [[29, 48, 9], [82, 46, 8], [27, 60, 8]]), ink('#eab98f', 'M46 72V92H63V74Z', L), ink('#35508f', 'M6 114C8 96 26 90 42 86L56 104L70 86C86 90 100 96 102 114Z', L), ink('#fff', 'M42 86L58 108L64 100L48 84ZM70 86L50 112H60L76 88Z', 2.400), ...[[20, 104], [30, 98], [86, 102], [94, 108], [26, 110]].map(([x, y]) => dot('#cfe0ff', x, y, 2.200, 0)),
    ink('#eab98f', 'M35 58C27 52 26 66 35 68', L), ink('#eab98f', 'M34 46C33 66 44 78 56 80C68 78 78 64 77 44C76 20 36 18 34 46Z', L), pen('M44 34Q56 29 68 33M47 39Q56 35.500 65 38.500', 1.8), pen('M42 60Q48 56 54 60M62 60Q67 56 73 60', L), pen('M41 65L38.500 67M42.500 67L41 69.500', 1.6),
    ink('#fff', 'M38 53C38 44 50 44 56 51C50 50 45 52 42 57ZM60 51C66 43 78 43 78 52C74 50 69 50 66 52Z', 2.4), pen('M58 60Q63 66 58 67', 2.2),
    ink('#fff', 'M37 66C38 84 44 96 56 108C68 96 76 82 76 64C70 70 64 70 58 69C50 70 43 70 37 66Z', L), pen('M50 82C51 90 53 96 56 101M62 82C62 88 60 94 58 98', 2, '#a9a4b5'), pen('M52 74Q57 78 63 73', 2.4),
    pen('M82 112L95 74', 8), pen('M82 112L95 74', 3.600, RED), ink('#fff', 'M91 74C90 66 96 60 99 50C104 60 105 70 99 77Z', 2.6), flat(INK, 'M95 62C97 58 98 55 99 50C102 57 103.500 62 103 67Q98 66 95 62Z')],
];
// What an assistant draws with, held out towards the mangaka.
const TOOLS = [
  () => [ink('#fff', 'M74 90H98V112H74Z', L), flat(INK, 'M75.500 99H96.500V110.500H75.500Z'), ink(PINK, 'M79 82H93V90H79Z', L)], // a bottle of ink
  () => [ink('#fff', 'M72 84H100L95 112H77Z', L), flat(PINK, 'M74.500 91H97.500L96 100H76Z'), pen('M80 78C78 73 84 73 82 67M91 78C89 73 95 73 93 67', 2.4, '#8a8594'), pen('M70 82.500H102', 3.600)], // noodles
  () => [ink('#fff', 'M72 76L100 70L106 104L78 110Z', L), flat(TONE, 'M76 80L97 75.500L101.500 101L81 105.500Z'), ink('#fff', 'M100 70L93 71.500L102 79Z', 2.4)], // a sheet of screentone
  () => [ink('#39424f', 'M68 82L102 76L106 104L72 110Z', L), ink('#9be0ea', 'M73 86L98.500 81.500L101.500 100.500L76 105Z', 2), pen('M80 99C84 88 90 100 95 88', 2.4, PINK)], // a drawing tablet
  () => [ink(YELLOW, 'M72 110L102 110L102 68Z', L), ink(PAPER, 'M85 104H96V88Z', 2.4), pen('M102 76H98.500M102 83H98.500M102 90H98.500M102 97H98.500', 2)], // a set square
  () => [ink('#fff', 'M74 88L92 76L102 90L84 103Z', L), ink(BLUE, 'M83 82L92 76L102 90L93 96.500Z', L), pen('M72 108h4M80 110h3M88 107h4', 2.6)], // an eraser and its crumbs
  () => [ink(YELLOW, 'M76 112L90 82L98 86L84 114Z', L), ink('#dfe5ea', 'M90 82L99 64L101 80L98 86Z', 2.600), pen('M93 76L99.500 79', 1.800)], // a cutter
  () => [ink('#fff', 'M76 90H96V112H76Z', L), pen('M80 99H92M80 104H88', 2.4, BLUE), ink(BLUE, 'M80 74H92V90H80Z', L), pen('M83 78V86M89 78V86', 1.800, '#fff')], // correction fluid
  () => [ink('#3b3b46', 'M80 112L93 82L100 85L88 114Z', L), ink(STEEL, 'M92 83L102 58L101 86Z', 2.600), pen('M98 74L99 80', 1.800)], // a G-pen
  () => [ink('#54505f', 'M68 84H106V110H68Z', L), ink('#fff3b0', 'M73 88.500H101V105.500H73Z', 2.2), pen('M79 101C81 91 86 92 87 97S93 100 95 92', 2.4, '#b09a50')], // a light box
  () => [ink(RED, 'M74 88H95V108Q95 112 91 112H78Q74 112 74 108Z', L), pen('M95 93C105 91 105 105 95 104', 3.4), pen('M80 82C78 77 84 77 82 71M90 82C88 77 94 77 92 71', 2.4, '#8a8594')], // coffee
  () => [pen('M82 112L93 80', 7.4), pen('M82 112L93 80', 3.2, WOOD), ink(INK, 'M89 80C88 72 94 67 97 58C102 67 103 76 97 83Z', 2)], // a brush
];
const LOOKS = [ // skin, shirt, eyes, what is behind the head, and what is in front of it
  ['#ffe3d0', '#ff8fb4', '#c24a7c', () => [ink('#33304d', 'M55 17C30 16 22 34 24 54C24 66 22 72 20 78C30 82 40 80 44 76H68C72 81 82 82 92 77C88 71 87 64 87 54C88 32 78 17 55 17Z', L)],
    () => [ink('#33304d', 'M55 19C36 18 28 32 30 53C38 52 42 48 44 42C45 48 47 50 49 51C54 48 57 44 58 40C60 46 64 50 71 51C71 48 71 45 70 42C73 48 77 52 82 53C84 32 74 19 55 19Z', L), flat('#8d86c9', 'M38 30C44 24 52 23 60 24C54 27 46 28 40 34Z'), ink(PINK, 'M74 24L86 14L90 29ZM74 24L64 11L61 25Z', 2.6)]], // a black bob with a bow
  ['#c98a5e', BLUE, '#7a4a1c', () => [], () => [pen('M59 58A9.500 9.500 0 1 1 40 58A9.500 9.500 0 1 1 59 58M77 58A9.500 9.500 0 1 1 58 58', 2.6),
    ink('#f0a93a', 'M31 50L20 46L28 38L16 28L31 27L27 12L42 18L50 4L59 16L74 6L75 20L91 19L83 31L93 40L82 44L80 52L74 42L36 42Z', L), ink('#fff', 'M33 38Q55 31 79 38L78.500 45Q55 38 34 45Z', L), dot(PINK, 57, 38.500, 3, 0)]], // spikes, a headband and round glasses
  ['#ffe0c8', '#8ad0c0', '#2f8f9a', () => [ink('#f277a8', 'M30 34C12 32 2 50 8 72C10 84 20 86 22 76C22 62 26 52 34 48ZM80 32C98 28 108 46 104 68C102 80 92 82 90 74C90 60 86 50 78 46Z', L), ink('#f277a8', 'M55 16C32 15 26 34 28 56H84C86 32 78 17 55 16Z', L)],
    () => [ink('#f277a8', 'M55 18C34 17 28 32 30 53C37 51 40 46 41 40L50 42L55 38L61 42L71 40C73 46 77 51 82 52C84 32 76 19 55 18Z', L), pen('M40 28C44 24 50 23 55 23.500', 2.4, '#ffc4da'), dot(YELLOW, 28, 38, 5, 2.4), dot(YELLOW, 83, 36, 5, 2.4)]], // pink pigtails
  ['#f2c7a0', '#4a4a5c', '#3f8f4a', () => [], () => [ink('#6fbf5b', 'M30 52C22 30 34 13 52 16C60 8 74 12 75 20C87 22 90 38 82 52L76 40L68 47L62 36L54 47L46 36L40 49L34 42Z', L), pen('M30 54C22 4 90 4 82 54', 7), pen('M30 54C22 4 90 4 82 54', 2.6, STEEL), ink(PINK, 'M23 50H34V68H23ZM78 50H89V68H78Z', L)]], // green hair and headphones
  ['#b87a50', '#e9e4d6', '#5a3a20', () => [], () => [ink('#2f2530', 'M36 60C37 80 47 89 56 89C66 89 76 78 76 58C70 66 66 68 58 67C48 68 42 66 36 60Z', L), pen('M52 74Q58 78 64 73.500', 3, '#f3c9b0'), ink(BLUE, 'M31 45C30 22 42 15 56 15C71 15 82 24 80 45C64 37 46 37 31 45Z', L), ink(BLUE, 'M32 40L16 34L20 48Z', L), ...[[42, 30], [54, 24], [66, 31], [56, 33]].map(([x, y]) => dot('#fff', x, y, 2.300, 0))]], // a bandana and a full beard
  ['#7c4c33', '#f6c445', '#3a2210', () => [dot('#38262b', 55, 36, 35, L)], () => [ink('#38262b', 'M34 50C36 38 44 35 55 35S74 38 77 50C84 30 72 20 55 20S26 32 34 50Z', 0), pen('M34 50C36 38 44 35 55 35S74 38 77 50', L), pen('M36 14Q44 7 54 6M28 26Q29 21 32 18', 2.6, '#83605f'), dot(YELLOW, 31, 70, 3.600, 2.2)]], // an afro and an earring
  ['#f6d8c0', '#5a6f9c', '#5b73c9', () => [ink('#d8dbe8', 'M34 30C12 28 4 48 12 66C18 82 8 94 4 102C24 104 34 88 29 68C26 54 30 46 38 44Z', L), pen('M20 46C14 58 24 70 18 88', 2, '#9a9fb8')], () => [ink('#d8dbe8', 'M33 58C26 36 36 17 58 17C77 17 85 32 80 54C77 45 72 40 66 30C58 40 45 42 39 48C37 52 35 54 33 58Z', L), pen('M44 27C50 23 56 22 62 23', 2, '#9a9fb8'), ink(RED, 'M29 28L40 24L38 40L28 42Z', 2.6)]], // a long silver ponytail
  ['#d9a27a', '#2d7f8c', '#6b4a2a', () => [ink('#3fb0b5', 'M55 13C28 13 20 34 23 56C24 74 14 84 12 100C40 110 72 110 98 100C96 84 86 74 88 56C90 32 82 13 55 13Z', L)], () => [ink('#3fb0b5', 'M55 13C28 13 20 34 23 56C25 76 38 90 56 90S86 76 88 56C90 32 82 13 55 13ZM56 80C44 78 35 66 36 48C38 34 74 34 76 48C77 66 68 78 56 80Z', L), pen('M30 44C30 30 38 22 50 20M36 84Q56 98 78 82', 2.4, '#a9e4e2')]], // a headscarf
  ['#ffe3d0', '#f08a4a', '#2c5fb0', () => [], () => [ink('#3c6fc4', 'M55 15C28 14 21 36 25 62L36 60L37 45H75L76 60L86 61C90 34 80 15 55 15Z', L), pen('M36 30C42 23 50 21 58 22', 2.6, '#a9c8ff'), ...[[43, 68], [47, 70], [68, 69], [72, 67]].map(([x, y]) => dot('#c9805a', x, y, 1.300, 0))]], // a blue bowl cut and freckles
  ['#f5cda8', '#3f7a58', '#4a7a3a', () => curls('#d9522e', [[28, 46, 9], [84, 44, 9], [25, 60, 8], [87, 58, 8], [30, 72, 7]]), () => [...curls('#d9522e', [[39, 40, 7], [50, 38, 7], [62, 38, 7], [73, 40, 7]]), ink('#8a4fc0', 'M28 36C28 17 41 10 56 10C73 10 84 19 84 36Q56 28 28 36Z', L), ink('#8a4fc0', 'M30 36Q14 40 8 34Q14 24 30 25Z', L), dot('#fff', 58, 21, 5, 2.4)]], // red curls and a cap back to front
  ['#f1cfb0', '#a98bc4', '#5d6a7a', () => [dot('#c4c2cc', 52, 11, 11, L), pen('M46 8Q52 3 58 9', 2, '#86838f')], () => [ink('#c4c2cc', 'M55 19C33 18 26 32 30 54C36 48 40 40 52 35C64 36 74 42 81 54C85 32 76 19 55 19Z', L), pen('M40 28C36 32 34 37 34 42M68 27C73 31 76 36 77 41', 2, '#86838f'), ink('none', 'M40 52H57V65H40ZM61 52H76V65H61ZM57 57H61', 2.6), pen('M40 72L42.500 74M72 71L70 73.500', 1.8)]], // a grey bun and square glasses
  ['#eec3a0', '#e7a6c8', '#8c5a2c', () => [], () => [ink('#4a3a68', 'M55 10C26 10 19 36 23 62C26 82 40 92 56 92S87 82 89 62C93 34 84 10 55 10ZM56 80C44 78 35 66 36 48C38 32 74 32 76 48C77 66 68 78 56 80Z', L), ink('#4a3a68', 'M27 26L24 2L44 13ZM68 13L88 2L86 27Z', L), ink('#f2a6c0', 'M30 18L29 9L37 14ZM76 14L83 9L82 18Z', 0), ink('#6a4a30', 'M37 48C38 36 74 36 75 48L68 43L62 47L55 42L48 47L43 43Z', 2.4)]], // a hood with cat's ears
];
function assistant(state, look) {
  const [skin, colour, iris, back, front] = LOOKS[look % LOOKS.length];
  const [a, b] = [48.5, 67];
  const face = state === 'done' ? [happy(a, 59), happy(b, 59), blush(), ink(PINK, 'M50 70.500H65Q63 79 57 79T50 70.500Z', 2.4)]
    : state === 'quiet' ? [asleep(a, 59), asleep(b, 59), pen('M55 74Q58 71.500 61 74', 2.6)]
      : [...eye(a, 58.5, iris, 8), ...eye(b, 58.5, iris, 8), pen(look % 3 === 1 ? 'M52 73.500Q58 70.500 64 74' : 'M53 72.500Q58 76.500 63 72', 2.8), ...(look % 2 ? [ink('#7fc4ee', 'M80 26c4 6 4 9 0 9s-4-3 0-9Z', 2)] : [blush()])];
  return [...back(), ...neck(skin), ...shirt(colour), ...head(skin), ...face, ...front(),
    ...(state === 'done' ? [ink('#fff', 'M70 76L98 70L105 106L77 112Z', L), ink(SKY, 'M75.500 80L95 76L97 87L77.500 91Z', 2), ink(YELLOW, 'M78.500 95L87 93.300L89 105L81 106.700ZM91 92.500L98.300 91L100.500 102.500L93 104Z', 2), spark(99, 62, 9, YELLOW, 2.4)] : state === 'quiet' ? [] : TOOLS[look % TOOLS.length]())];
}
let shown = 0;
function figure(role, state, look = 0) {
  const id = `mu-cut-${++shown}`;
  // Cut off below, along a curve.
  const bust = (cls, ...kids) => el('svg', { viewBox: '0 -4 110 114', class: `bust mu-bust ${cls}`, 'aria-hidden': 'true' }, el('defs', {}, tones(), el('clipPath', { id }, el('path', { d: 'M-30 -30H140V88Q136 109.500 104 109.500H16Q-14 109.500 -18 88V-30Z' }))), ...kids);
  // A pen that broke, in the ink it lost.
  if (state === 'failed') return bust('mu-broken-pen', ink(INK, 'M20 92C6 92 6 80 18 79C14 68 28 64 36 71C46 60 64 66 62 76C76 70 88 80 78 88C90 92 84 104 70 101C60 110 44 106 42 99C34 106 20 102 20 92Z', L), pen('M27 80Q32 76 38 78', 3, '#8a8594'), ink(PINK, 'M12 34L26 24L54 58L49 62L46 58L43 67Z', L), ink('#fff', 'M16 38L29 28L32.500 32L19.500 41.500Z', 2.4), ink(PINK, 'M66 50L62 42L68 42L88 14L98 22L74 52Z', L), ink(STEEL, 'M88 14L104 2L98 22Z', L), pen('M54 40L50 32M61 34V25M70 34L73 29', 3, INK));
  if (role === 'boss') return bust('', group({ 'clip-path': `url(#${id})` }, ...MANGAKA[look % MANGAKA.length]()));
  const now = ['done', 'quiet'].includes(state) ? state : 'working';
  return bust('', group({ 'clip-path': `url(#${id})`, transform: 'matrix(-1 0 0 1 110 0)' }, ...assistant(now, look)), ...(now === 'quiet' ? [pen('M4 14H18L4 32H18', 4.4, 'var(--dim)'), pen('M22 2H31L22 13H31', 3.4, 'var(--dim)')] : []));
}

// ---------- status ----------
const icon = (view, cls, ...kids) => el('svg', { viewBox: view, class: `mark ${cls}`, 'aria-hidden': 'true' }, ...kids);
const line = (cls, d, width) => el('path', { class: cls, d, fill: 'none', stroke: 'currentColor', 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
const solid = (d, cls = '') => el('path', { class: cls, d, fill: 'currentColor' });
const mark = (state) => ({
  // A bottle of ink that fell over.
  failed: () => icon('0 0 26 22', 'mu-spilled', solid('M1.500 6.500L4 3.500H6.500V12.500H4L1.500 9.500Z'), solid('M7.500 2H15.500Q18 2 18 4.500V11.500Q18 14 15.500 14H7.500Z'), solid('M3 17.500C3 14.500 9 15.500 12 15.500C16 15.500 24.500 14 24.500 17.800C24.500 21 19 19.800 16.500 20.800S11 21.500 9.500 20.500S3 20.500 3 17.500Z')),
  // A pen that draws a line.
  working: () => icon('0 0 28 22', 'mu-drawing', line('mu-stroke', 'M2.500 18C6 11.500 8.500 12 9.500 15.500S13 20 16 16.500S21 15.500 25 18.500', 2.2), group({ class: 'mu-nib' }, solid('M2.500 18L4.500 10.500L14 1.500L19 6.500L10 16Z'))),
  // Look here!
  needs: () => icon('0 0 26 26', 'mu-look', solid('M13 .5L15.500 5.500L20 2.500L20 7.800L25.500 8.500L21.500 13L25.500 17.500L20 18.200L20 23.500L15.500 20.500L13 25.500L10.500 20.500L6 23.500L6 18.200L.5 17.500L4.500 13L.5 8.500L6 7.800L6 2.500L10.500 5.500Z'), el('path', { class: 'mu-bang', d: 'M11.300 6.500H14.700L14 14.500H12ZM11.500 16.300H14.500V19.300H11.500Z' })),
  // Tea, while the pages dry.
  idle: () => icon('0 0 24 24', 'mu-tea', line('mu-steam', 'M8 8C6.500 6 9.500 5 8 2.500M13.500 8C12 6 15 5 13.500 2.500', 1.700), solid('M3 10.500H18.500V14C18.500 18.500 16 21 13.500 21H8C5.500 21 3 18.500 3 14Z'), line('', 'M18.500 12.500C22.500 12 22.500 17.500 17.500 17.300M2 23H19.500', 1.800)),
})[state]?.();

// The ornament in the header line: a nib between two strokes of ink.
const ornament = () => el('svg', { viewBox: '0 0 120 20', class: 'winged mu-flourish', 'aria-hidden': 'true' },
  solid('M4 10Q24 6.500 44 9.300Q24 9.500 4 10ZM116 10Q96 6.500 76 9.300Q96 9.500 116 10Z'), solid('M12 13.500Q28 11 42 12.700Q28 12.500 12 13.500ZM108 13.500Q92 11 78 12.700Q92 12.500 108 13.500Z'),
  el('path', { class: 'mu-gilt', d: 'M53.500 1.500H66.500L67.500 7Q66.500 13.500 60 19Q53.500 13.500 52.500 7Z' }), el('path', { d: 'M60 18.500V10.500M60 7A1.700 1.700 0 1 0 60 10.400A1.700 1.700 0 1 0 60 7', fill: 'none', stroke: 'var(--bg)', 'stroke-width': 1.200 }));

// ---------- what is on the pages ----------
// Each one is drawn on 100 units of width, from the desk (0) up to about -60. The outlines are in muna-plans.js.
const wheel = (x, y, r) => [dot('#2f2c38', x, y, r), dot(STEEL, x, y, r * 0.55, 1.2), dot(INK, x, y, r * 0.18, 0)];
const roof = (colour, y, w, h) => [ink(colour, `M${50 - w / 2} ${y}Q${50 - w / 2 + 5} ${y - 1.500} ${50 - w / 2 + 9} ${y - h}H${50 + w / 2 - 9}Q${50 + w / 2 - 5} ${y - 1.500} ${50 + w / 2} ${y}Q50 ${y - 4} ${50 - w / 2} ${y}Z`)];
const windows = (list, fill = YELLOW, w = 5, h = 6) => list.map(([x, y]) => box(fill, x, y, w, h, 1.2));
const eyes = (x1, x2, y, r = 2.6) => [x1, x2].flatMap((x) => [dot('#fff', x, y, r, 1), dot(INK, x + 0.4, y, r * 0.5, 0)]);
const PICTURES = [
  () => [ // a pile of volumes
    ...[[10, 0, 78, 11, PINK], [16, -11, 72, 10, BLUE], [8, -21, 74, 11, YELLOW], [18, -32, 68, 10, GREEN], [14, -42, 70, 10, VIOLET]].flatMap(([x, y, w, h, c]) => [box(c, x, y - h, w, h), box(PAPER, x + 8, y - h + 2.5, 16, h - 5, 1), flat(TONE, `M${x + w - 18} ${y - 1}V${y - h + 1}H${x + w - 1}V${y - 1}Z`), pen(`M${x + 30} ${y - h / 2}H${x + 44}`, 1.6, '#fff')]),
    ink(PAPER, 'M30 -52L46 -61L78 -55L62 -52Z'), ink(ORANGE, 'M30 -52L46 -61L52 -60L37 -52Z')],
  () => [ // a giant robot
    ink('#3f5fa8', 'M29 0V-6L33 -20H46V0ZM54 0V-20H67L71 -6V0Z'), ink(PAPER, 'M27 0V-6H47V0ZM53 0V-6H73V0Z'), ink(PAPER, 'M12 -34L22 -44L30 -40V-28L24 -24H14ZM88 -34L78 -44L70 -40V-28L76 -24H86Z'), ink(RED, 'M12 -24H26V-12H12ZM74 -24H88V-12H74Z'), ink(PAPER, 'M28 -44H72L68 -20H32Z'), flat(TONE, 'M60 -43H71L67.300 -21H58Z'),
    ink(RED, 'M36 -40L50 -34L64 -40L58 -26H42Z'), dot(YELLOW, 50, -32, 3.6), ink('#3f5fa8', 'M36 -20H64V-15H36Z'), ink(PAPER, 'M40 -44V-54Q50 -60 60 -54V-44Z'), ink(YELLOW, 'M50 -52L34 -62L46 -55H54L66 -62Z', 1.4), box('#8df0ff', 43, -51, 14, 3.4, 1.2)],
  () => [ // a lucky cat
    ink('#fff', 'M26 0C20 -14 24 -26 32 -31H68C76 -26 80 -14 74 0Z'), ink('#fff', 'M28 -44L28 -60L40 -54H60L72 -60V-44C74 -32 66 -26 50 -26S26 -32 28 -44Z'), flat(ORANGE, 'M61 -53L71 -58.500V-46C66 -46 62 -49 61 -53Z'), flat('#f7a6bd', 'M30.500 -50V-56L36 -53Z'), ink('#fff', 'M70 -20C78 -28 82 -38 80 -48C79 -56 90 -57 91 -48C92 -34 84 -20 74 -12Z'),
    pen('M37 -43Q41 -47 45 -43M55 -43Q59 -47 63 -43', 2), ink(PINK, 'M48 -40H52L50 -37.500Z', 1), pen('M45 -35Q47.500 -33 50 -36Q52.500 -33 55 -35', 1.5), pen('M24 -40H33M25 -35L33 -36.500M76 -40H67M75 -35L67 -36.500', 1), ink(RED, 'M31 -30Q50 -22 69 -30L68 -25Q50 -17 32 -25Z'), dot(YELLOW, 50, -21, 3.4), oval(YELLOW, 50, -8, 13, 7), pen('M50 -12V-4M46 -9.500H54', 1.4), flat(TONE, 'M68 -20C74 -14 75 -6 73 -1H64C69 -7 70 -14 68 -20Z')],
  () => [ // a bowl of noodles
    ink('#f4e2b0', 'M14 -30C18 -42 82 -42 86 -30Z'), pen('M22 -34C26 -39 30 -30 34 -35S42 -31 46 -36S54 -31 58 -36S68 -32 76 -35', 1.8, '#c79a4a'), ink('#fff', 'M58 -36C54 -46 70 -50 74 -40C74 -36 70 -34 66 -34Z'), dot(ORANGE, 65.500, -40, 3.8, 1.2), dot('#fff', 40, -40, 8), pen('M40 -40a2 2 0 1 1 2 2a4.500 4.500 0 1 1 3-4', 1.8, PINK), ink('#2d5c46', 'M20 -32L23 -51L34 -49L31 -32Z'),
    pen('M50 -36L88 -61M55 -34L94 -56', 4.4), pen('M50 -36L88 -61M55 -34L94 -56', 1.8, RED), ink(RED, 'M10 -31H90C90 -14 76 -5 68 -4V0H32V-4C24 -5 10 -14 10 -31Z'), pen('M16 -24H84', 2.4, '#fff'), pen('M22 -17h6v-4M36 -17h6v-4M50 -17h6v-4M64 -17h6v-4', 1.6, YELLOW), flat(TONE, 'M74 -30H89C88 -15 76 -6 68 -5C74 -12 76 -20 74 -30Z')],
  () => [ // a castle with four roofs
    ink('#a7a2ad', 'M10 0L18 -13H82L90 0Z'), pen('M14 -6H86M28 -13V-6M46 -13V-6M64 -13V-6M36 -6V0M56 -6V0M74 -6V0', 1), box(PAPER, 24, -25, 52, 12), ...roof('#3e5a78', -24, 66, 7), box(PAPER, 31, -39, 38, 8), ...roof('#3e5a78', -38, 52, 7), box(PAPER, 38, -51, 24, 6), ...roof('#3e5a78', -50, 40, 9), flat(TONE, 'M66 -24.500H75.500V-14H66Z'), ...windows([[30, -21], [47.500, -21], [38, -37], [57, -37]], INK, 5, 5), ink(YELLOW, 'M35 -58Q38 -63 41 -58ZM59 -58Q62 -63 65 -58Z', 1)],
  () => [ // a shrine gate in front of the moon
    dot(YELLOW, 50, -34, 26), flat(TONE, 'M60 -58A26 26 0 0 1 60 -10A34 34 0 0 0 60 -58Z'), ink(RED, 'M25 0L28 -44H36L35 0ZM75 0L72 -44H64L65 0Z'), ink(RED, 'M20 -34H80V-28H20Z'), box(PAPER, 45, -44, 10, 12), ink(RED, 'M12 -46Q50 -40 88 -46L90 -53Q50 -46 10 -53Z'), ink(INK, 'M8 -54Q50 -46 92 -54L94 -58Q50 -50 6 -58Z', 1), ink('#a7a2ad', 'M21 0V-4H39V0ZM61 0V-4H79V0Z'), pen('M30 -26Q50 -16 70 -26', 3, '#f3e3b0'), ink('#fff', 'M39 -22l3 4-3 3 3 4M50 -20l3 4-3 3 3 4M61 -22l3 4-3 3 3 4', 1.4)],
  () => [ // a sword in a rock
    ink('#e9eef4', 'M45 -14V-42H55V-14Z'), pen('M50 -40V-16', 1.4, '#8d97a6'), ink(YELLOW, 'M32 -42Q50 -46 68 -42V-47Q50 -51 32 -47Z'), box(PINK, 46.500, -57, 7, 9), pen('M46.500 -54H53.500M46.500 -51H53.500', 1), dot(YELLOW, 50, -59, 3.6), ink('#8f8a99', 'M8 0L14 -12L26 -15L36 -24L48 -19L62 -23L74 -13L88 -10L94 0Z'), flat(TONE, 'M62 -22L74 -12.500L87 -9.500L92.500 -1H60L66 -12Z'), pen('M26 -15L32 -6M48 -19L44 -8L50 -3', 1.4), ink(GREEN, 'M12 0Q14 -8 20 -3Q24 -9 27 0ZM72 0Q74 -7 79 -3Q83 -8 86 0Z', 1.3), spark(76, -40, 7), spark(25, -32, 5, '#fff')],
  () => [ // a sea serpent
    ink('#39a58c', 'M20 -4C14 -30 22 -58 42 -58C52 -60 64 -56 66 -50L54 -45C50 -48 42 -46 38 -36C34 -26 36 -14 38 -4Z'), ink('#39a58c', 'M46 -4C48 -30 74 -30 76 -4H67C65 -16 57 -16 55 -4Z'), ink('#39a58c', 'M80 -4C80 -20 84 -28 94 -32C96 -24 92 -14 90 -4Z'), ink(YELLOW, 'M22 -26L12 -32L20 -38L11 -45L24 -48L19 -57L32 -55C24 -48 21 -38 22 -26Z', 1.3), ink('#d6f3e4', 'M30 -4C28 -24 32 -42 44 -47C40 -40 36 -32 37 -4Z', 1), ...eyes(49, 49, -53, 2.6), pen('M54 -45L66 -50M57 -50.500L58 -47', 1.4), ink(PINK, 'M66 -49C74 -50 72 -44 78 -46C74 -41 68 -44 62 -47Z', 1.2), flat(TONE, 'M66 -4C65 -12 60 -16 57 -14C66 -26 74 -16 75 -4Z'),
    ink('#5fa8e0', 'M4 0C4 -8 12 -9 16 -4C20 -10 28 -9 32 -4C36 -10 44 -9 48 -4C52 -10 60 -9 64 -4C68 -10 76 -9 80 -4C84 -9 96 -9 96 0Z')],
  () => [ // a giant octopus
    ink('#e4573d', 'M24 -20C10 -20 4 -14 7 -5C9 1 18 0 16 -6C15 -10 22 -12 30 -10ZM76 -20C90 -20 96 -14 93 -5C91 1 82 0 84 -6C85 -10 78 -12 70 -10Z'), ink('#e4573d', 'M32 -18C24 -14 24 -4 28 -1C34 1 38 -2 35 -6C34 -9 38 -12 42 -12ZM68 -18C76 -14 76 -4 72 -1C66 1 62 -2 65 -6C66 -9 62 -12 58 -12Z'), ink('#e4573d', 'M44 -14C40 -6 44 0 50 0S60 -6 56 -14Z'), ink('#e4573d', 'M24 -36C22 -52 36 -61 50 -61S78 -52 76 -36C75 -26 72 -20 66 -14H34C28 -20 25 -26 24 -36Z'), flat(TONE, 'M64 -57C74 -52 77 -42 75 -34C74 -26 71 -20 66 -15H57C66 -24 70 -42 64 -57Z'), ...eyes(41, 59, -31, 5.500), pen('M33 -40L45 -36M67 -40L55 -36', 2.4), ink(PAPER, 'M45 -22Q50 -26 55 -22Q50 -17 45 -22Z', 1.4), ...[[36, -50, 3], [45, -54, 2], [32, -44, 1.6]].map(([x, y, r]) => dot('#ff9d80', x, y, r, 0)), ...[[12, -14], [88, -14], [29, -9], [71, -9]].map(([x, y]) => dot('#ffd2c0', x, y, 1.700, 0.8))],
  () => [ // an airship
    ink('#f0e2c0', 'M6 -42C10 -54 30 -61 52 -61S92 -54 94 -42C92 -30 72 -23 52 -23S10 -30 6 -42Z'), pen('M8 -45Q50 -50 92 -45M8 -38Q50 -33 92 -38', 1.3), ink(PINK, 'M42 -60.500C38 -48 38 -36 42 -23.500H58C62 -36 62 -48 58 -60.500Z'), spark(50, -42, 8, '#fff'), flat(TONE, 'M14 -33C32 -26 70 -26 87 -33C78 -26 64 -24 52 -24S24 -26 14 -33Z'), ink(BLUE, 'M10 -46L2 -56H14L20 -50ZM10 -38L2 -28H14L20 -34Z'), pen('M34 -24L36 -14M66 -24L64 -14M50 -23V-14', 1.4), ink(WOOD, 'M28 -14H72L66 -2Q50 2 34 -2Z'), ...windows([[37, -11], [47.500, -11], [58, -11]], YELLOW, 5, 5), dot(STEEL, 76, -9, 3), pen('M72 -9H76M76 -16V-2', 2)],
  () => [ // a printing press
    ink('#5c6378', 'M12 0V-52H24V0ZM76 0V-52H88V0Z'), box('#7d859c', 8, -60, 84, 9), box(PINK, 40, -58, 20, 5, 1), box('#7d859c', 8, -6, 84, 6), ink('#e8e4da', 'M24 -36H76V-28H24ZM24 -22H76V-14H24Z'), ...[[32, -40], [50, -40], [68, -40]].map(([x, y]) => dot(STEEL, x, y, 6.500)), ...[[41, -24], [59, -24]].map(([x, y]) => dot(STEEL, x, y, 6.500)), flat(TONE, 'M24.700 -21.300H75.300V-15H24.700Z'), ink('#fff', 'M4 -14L24 -20V-15L4 -8ZM76 -33H96L93 -14H76Z'), ...[[79, -30], [79, -24]].map(([x, y]) => box(SKY, x, y, 5.500, 4.500, 1)), box(YELLOW, 86.500, -30, 5.500, 4.500, 1), pen('M80 -17.500H91', 1.4), ink(RED, 'M16 -44a3 3 0 1 1 .1 0ZM84 -44a3 3 0 1 1 .1 0Z', 1.2), pen('M88 -28C95 -28 96 -40 94 -46', 2.6), dot(YELLOW, 94, -48, 3)],
  () => [ // a bookshop
    box('#d99a5b', 14, -40, 72, 40), ink('#7d4a2b', 'M10 -40L20 -56H80L90 -40Z'), pen('M24 -40L31 -56M38 -40L42 -56M50 -40V-56M62 -40L58 -56M76 -40L69 -56', 1), ink(PAPER, 'M32 -62H68V-50H32Z'), pen('M38 -56H42M46 -56H54M58 -56H62', 2.6, PINK), ...[0, 1, 2, 3, 4, 5].map((i) => ink(i % 2 ? '#fff' : PINK, `M${12 + i * 12.667} -40h12.667v7a6.300 5 0 0 1 -12.667 0Z`, 1.2)), box(SKY, 19, -24, 36, 18), ...[[21, 10, RED], [26, 12, BLUE], [30.500, 9, YELLOW], [35, 13, GREEN], [40, 10, VIOLET], [45, 12, ORANGE], [49.500, 9, PINK]].map(([x, h, c]) => box(c, x, -6.500 - h, 4, h, 1)), box('#7d4a2b', 62, -26, 18, 26), box(SKY, 65, -23, 12, 11, 1.2), dot(YELLOW, 76.500, -9, 1.4, 1), box('#8f8a99', 10, -3, 80, 3), box(PINK, 87, -30, 5, 14, 1.2)],
  () => [ // a pen in its bottle of ink
    ink('#33313f', 'M52 -30L72 -61L79 -57L62 -26Z'), ink(YELLOW, 'M58 -39.500L62.500 -46.500L70.500 -42L66.500 -35Z', 1.3), ink('#eaf3fa', 'M18 0C10 0 10 -4 10 -8V-20C10 -28 18 -30 28 -31H72C82 -30 90 -28 90 -20V-8C90 -4 90 0 82 0Z'), ink('#2a2638', 'M14 -18H86V-8C86 -5 84 -4 81 -4H19C16 -4 14 -5 14 -8Z', 1), box('#fff', 32, -20, 36, 13), pen('M38 -15.500H62M42 -11.500H58', 1.8, PINK), ink('#eaf3fa', 'M30 -39H50V-31H30Z'), ink('#eaf3fa', 'M30 -39H70V-31H30Z'), pen('M17 -24Q18 -26 24 -26.500', 2, '#fff'), pen('M52 -30L56 -38', 3, '#33313f'), ink(INK, 'M84 -36c5 7 5 11 0 11s-5-4 0-11Z', 1)],
  () => [ // a treasure chest
    ink('#8d5a30', 'M10 -30C10 -58 90 -58 90 -30Z'), ink('#5f3a1e', 'M16 -30C18 -50 82 -50 84 -30Z', 1.2), ...[[24, -33, 6], [36, -37, 7], [50, -39, 7], [64, -37, 7], [76, -33, 6], [43, -32, 6], [57, -32, 6]].map(([x, y, r]) => dot(YELLOW, x, y, r, 1.4)), ink(PINK, 'M32 -44L38 -49L44 -44L38 -36Z', 1.4), ink('#8df0ff', 'M56 -47L63 -52L69 -46L62 -38Z', 1.4), box('#a8703f', 10, -30, 80, 30), pen('M10 -20H90M10 -10H90', 1), flat(TONE, 'M74 -29.300H89.300V-.7H74Z'), box(YELLOW, 20, -30, 7, 30), box(YELLOW, 73, -30, 7, 30), box(YELLOW, 43, -32, 14, 14), dot(INK, 50, -26, 2.2, 0), pen('M50 -26V-21.500', 2), spark(20, -52, 6), spark(84, -54, 7)],
  () => [ // a motorbike
    ...wheel(22, -15, 15), ...wheel(78, -15, 15), ink(STEEL, 'M36 -24H60L64 -8H38Z'), pen('M42 -20V-11M48 -20V-11M54 -20V-11', 1.6), pen('M22 -15L38 -26M78 -15L66 -44', 5), pen('M22 -15L38 -26M78 -15L66 -44', 2.2, STEEL), ink(RED, 'M34 -26L30 -36L48 -37C54 -44 64 -46 72 -44L76 -34L62 -26Z'), ink('#33313f', 'M8 -38C16 -42 34 -42 48 -37L46 -32H22Z'), ink(RED, 'M68 -44L78 -56L84 -38L76 -32Z'), ink('#8df0ff', 'M70 -47L68 -60L79 -55Z', 1.3), dot(YELLOW, 82, -44, 4.4), pen('M66 -46L56 -53', 4.4), pen('M10 -7H38', 5.400), pen('M10 -7H38', 2.400, STEEL), pen('M52 -34H66', 2.2, '#fff')],
  () => [ // a prize for the best story
    ink('#33313f', 'M26 0V-9H74V0Z'), box(YELLOW, 40, -7, 20, 4.500, 1), ink('#54505f', 'M33 -9L36 -15H64L67 -9Z'), ink(YELLOW, 'M45 -15L47 -24H53L55 -15Z'), pen('M30 -52C12 -54 14 -30 36 -32M70 -52C88 -54 86 -30 64 -32', 6), pen('M30 -52C12 -54 14 -30 36 -32M70 -52C88 -54 86 -30 64 -32', 3, YELLOW), ink(YELLOW, 'M28 -60H72C72 -40 66 -26 50 -23C34 -26 28 -40 28 -60Z'), flat(TONE, 'M60 -59.300H71.300C71 -42 66 -28 54 -24.500C60 -34 61 -46 60 -59.300Z'), ink('#fff', 'M50 -55L53 -48L60 -47.500L54.500 -43L56.500 -36L50 -40L43.500 -36L45.500 -43L40 -47.500L47 -48Z', 1.3), pen('M33 -56C33 -48 34 -42 37 -37', 2.4, '#fff')],
  () => [ // a haunted house
    ink('#c9cfe8', 'M74 -48C74 -62 92 -62 92 -48V-36L88.500 -39L85 -36L81.500 -39L78 -36L74 -39Z'), dot(INK, 80, -50, 1.700, 0), dot(INK, 86.500, -50, 1.700, 0), ink('#6a5a86', 'M18 0V-30H82V0Z'), ink('#6a5a86', 'M36 -30V-50H62V-30Z'), ink('#33304d', 'M10 -28L24 -42H36V-30L36 -28ZM62 -28V-42H76L90 -28Z'), ink('#33304d', 'M30 -48L49 -62L68 -48Z'), box('#33304d', 68, -53, 6, 12), pen('M18 -20H82M18 -10H82', 0.9), ...windows([[24, -22], [68, -22], [45.500, -43]], YELLOW, 8, 9), pen('M28 -22V-13M24 -17.500H32M72 -22V-13M68 -17.500H76', 1.2), ink(INK, 'M42 0V-16Q50 -25 58 -16V0Z'), dot(RED, 47, -11, 1.500, 0), dot(RED, 53, -11, 1.500, 0), ink('#8f8a99', 'M4 0V-8Q8 -13 12 -8V0ZM88 0V-7Q92 -12 96 -7V0Z')],
  () => [ // a book that opens into a story
    ink(BLUE, 'M4 -2L10 -18H90L96 -2Q74 2 50 0Q26 2 4 -2Z'), ink(PAPER, 'M8 -4L13 -19Q34 -26 50 -18Q66 -26 87 -19L92 -4Q70 -9 50 -3Q30 -9 8 -4Z'), pen('M50 -18V-3', 1.6), ink(GREEN, 'M16 -16Q30 -34 48 -18Q32 -22 16 -16Z'), ink(PAPER, 'M36 -18V-40H46V-34H54V-40H64V-18Q56 -20 50 -16Q44 -20 36 -18Z'), ink(PINK, 'M33 -40L41 -56L49 -40ZM51 -40L59 -56L67 -40Z'), ink(INK, 'M46 -18V-24Q50 -30 54 -24V-18L50 -16Z', 1), pen('M41 -56V-61M59 -56V-61', 1.4), ink(YELLOW, 'M41 -62L48 -59.500L41 -57.500ZM59 -62L66 -59.500L59 -57.500Z', 1.1), ink('#fff', 'M70 -30C66 -38 76 -42 79 -36C86 -38 90 -30 84 -27H73Q70 -27 70 -30Z'), ink(ORANGE, 'M74 -17C74 -26 84 -26 86 -18L80 -19Z', 1.3), spark(22, -42, 8), spark(82, -52, 5, PINK)],
  () => [ // a monster in a small town
    ink('#6d9c4a', 'M40 -8C24 -6 14 -10 5 -20C8 -4 20 2 40 0Z'), ink('#6d9c4a', 'M34 0C28 -12 30 -28 40 -38C38 -52 46 -61 60 -60C72 -59 76 -52 76 -46C70 -44 64 -43 62 -42C70 -30 72 -12 66 0Z'), ink(ORANGE, 'M44 -56L34 -59L39 -49L28 -48L35 -39L24 -35L31 -27L22 -21L31 -14C29 -26 34 -36 41 -40C40 -48 41 -52 44 -56Z', 1.3), ink('#dcecb4', 'M46 0C42 -14 44 -28 54 -36C62 -28 64 -12 59 0Z', 1.2), pen('M46 -20H60M45.500 -12H61.500', 1), ...eyes(60, 60, -52, 3), pen('M56 -57L64 -55', 2), ink('#fff', 'M62 -44.500L65 -40L67 -45.500L70 -42L72 -46.500Z', 1), ink('#6d9c4a', 'M62 -34L74 -36L73 -30L63 -28Z', 1.4), ink(PAPER, 'M70 0V-22H82V0ZM84 0V-15H95V0Z'), ...windows([[72.500, -19], [77, -19], [72.500, -12], [77, -12], [86.500, -11.500], [90.500, -11.500]], YELLOW, 2.8, 4), ink(ORANGE, 'M75 -47C80 -54 86 -52 88 -60C92 -56 92 -54 91 -51C95 -53 97 -52 98 -50C97 -42 90 -37 82 -39C78 -40 76 -43 75 -47Z', 1.4), flat(YELLOW, 'M79 -46.500C84 -49 87 -49 89 -52C90 -46 88 -41.500 83 -42C81 -42.500 79.500 -44 79 -46.500Z'), pen('M46 -34L43 -38', 1.2)],
  () => [ // a whale in the clouds
    ink('#fff', 'M6 0C-2 -8 8 -14 14 -10C18 -18 32 -16 34 -8C42 -14 54 -12 56 -5C66 -12 78 -10 80 -5C90 -9 98 -4 94 0Z'), ink('#4f7fc0', 'M12 -34C14 -54 38 -58 56 -50C68 -44 74 -38 82 -40C80 -48 82 -54 88 -56C90 -52 90 -49 89 -46C92 -46 95 -45 98 -42C94 -34 88 -32 84 -32C78 -18 60 -11 42 -11C22 -11 12 -20 12 -34Z'), ink('#e6eef7', 'M12.500 -28C28 -22 50 -22 66 -28C58 -16 48 -11.500 40 -11.500C24 -12 14 -18 12.500 -28Z', 1.2), pen('M22 -24.500L25 -14M32 -23L34 -12.500M43 -23V-12.500M53 -24.500L50 -14', 1), ...eyes(25, 25, -36, 3), pen('M14 -30Q20 -28 24 -30', 1.6), ink('#3f68a3', 'M44 -26C44 -18 52 -14 58 -14C58 -22 54 -28 48 -30Z'), pen('M36 -53V-59M36 -58C34 -63 29 -62 28 -58M36 -58C38 -63 43 -62 44 -58', 2, '#8fc4ee'), ...[[40, -45], [48, -44], [56, -41]].map(([x, y]) => dot('#a9c8f0', x, y, 1.500, 0)), spark(70, -56, 5), spark(6, -52, 4)],
];
export const pictures = PICTURES; // for the script that makes the outlines
const at = (cx, w, y) => `translate(${(cx - w / 2).toFixed(1)} ${y}) scale(${(w / 100).toFixed(4)})`;
const picture = (cx, w, y, number) => group({ transform: at(cx, w, y) }, ...PICTURES[turn(number, PICTURES.length)]());
let clips = 0;
// Inked from the bottom up as far as its panels reach, over an outline of the whole.
function rising(cx, w, y, count, number, fresh) {
  const h = w * 0.62;
  const id = `inked-${++clips}`;
  const level = el('rect', { x: cx - w / 2 - 4, y: y - (h * count) / UNIT, width: w + 8, height: (h * count) / UNIT });
  if (fresh) { level.setAttribute('class', 'rise'); level.style.setProperty('--step', `${h / UNIT}px`); }
  return [group({ class: 'mu-draft', transform: at(cx, w, y) }, el('path', { class: 'plan', d: PLANS[turn(number, PICTURES.length)] })), el('clipPath', { id }, level), group({ 'clip-path': `url(#${id})` }, picture(cx, w, y, number))];
}
function mini(total) {
  const now = total % UNIT || (total ? UNIT : 0);
  return el('svg', { viewBox: '0 0 80 50', class: 'mini', 'aria-hidden': 'true' }, el('defs', {}, tones(3, 0.8)), ...rising(40, 74, 48.5, now, Math.max(0, Math.ceil(total / UNIT) - 1)));
}

// ---------- the studio, the night before the deadline ----------
const since = (ms, shift = 0) => `animation-delay: -${Math.round((Date.now() + shift) % ms)}ms`; // where an animation is by now, as the banner is drawn again and again
const themed = (cls, d) => el('path', { class: cls, d });
const pane = (x, i) => group({ class: `mu-pane-${i}`, transform: `translate(${x} 98)` },
  el('path', { d: 'M-52 0H52V76H-52Z', fill: 'url(#mu-sky)' }), ...(i === 1 ? [el('circle', { class: 'mu-moon', cx: 22, cy: 21, r: 11 })] : []),
  themed('mu-town', `M-52 76V${50 - i * 3}H-40V${38 + i * 4}H-26V54H-18V${30 + i * 5}H-2V48H8V${40 - i * 4}H24V52H32V${34 + i * 3}H44V50H52V76Z`),
  ...[[-36, 46], [-31, 52], [-13, 42], [-8, 50], [-13, 60], [13, 46], [18, 54], [36, 44], [40, 58]].map(([wx, wy], k) => el('rect', { class: 'mu-light', x: wx, y: wy + i * 3, width: 3, height: 4, style: since(9000, (k * 5 + i * 3) * 700) })),
  themed('mu-frame', 'M-52 0H52V76H-52ZM0 0V76M-52 30H52'), themed('mu-sill', 'M-58 75H58V81H-58Z'));
const shelf = (x, i) => group({ class: `mu-shelf-${i}`, transform: `translate(${x} 0)` }, ...[124, 160].flatMap((y, r) => [
  ...Array.from({ length: 9 }, (_, k) => { const h = 19 + ((k * 7 + r * 3 + i) % 4) * 2.5; return group({ class: 'mu-far' }, box([PINK, BLUE, YELLOW, GREEN, '#fff', VIOLET, ORANGE][(k * 3 + r * 2 + i) % 7], -40 + k * 7.6, y - h, 7.6, h, 1.2)); }), themed('mu-board', `M-48 ${y}H48V${y + 5}H-48Z`)]));
/** Pages hung up to dry, moving a little in the draught. */
const PEGS = [446, 566, 690, 900, 1020, 1180, 1300, 1420, 1500];
const drying = () => [themed('mu-cord', 'M400 74Q700 92 1000 76T1600 74'), ...PEGS.map((x, i) => { const y = 79 + 5 * Math.sin((x - 400) / 191); return group({ transform: `translate(${x} ${f1(y)})`, class: `mu-peg mu-peg-${i}` }, group({ class: 'mu-hung', style: since(4200, i * 910) },
  box('#fff', -10, 1, 20, 27, 1.2), ...(i % 3 === 0 ? [box(SKY, -7.500, 4, 15, 9, 0.9), box(YELLOW, -7.500, 15, 7, 10, 0.9), flat(TONE, 'M1.500 15H7.500V25H1.500Z')] : i % 3 === 1 ? [box('#ffd3e2', -7.500, 4, 6.500, 21, 0.9), box(PAPER, 1, 4, 6.500, 9, 0.9), box(INK, 1, 15, 6.500, 10, 0.9)] : [flat(TONE, 'M-7.500 4H7.500V13H-7.500Z'), spark(0, 19, 6, PINK, 0.9)]), box(YELLOW, -1.500, -2.500, 3, 6, 0.9))); })];
/** A wall clock with the real time on it. */
function clock() {
  const now = new Date();
  const hand = (turned, r, w) => el('path', { d: `M0 2V${-r}`, transform: `rotate(${turned.toFixed(1)})`, stroke: INK, 'stroke-width': w, 'stroke-linecap': 'round' });
  return group({ class: 'mu-clock', transform: 'translate(1120 140)' }, dot('#fff', 0, 0, 16, 2.4), pen('M0 -13V-10.500M13 0H10.500M0 13V10.500M-13 0H-10.500', 1.6), hand((now.getHours() % 12) * 30 + now.getMinutes() / 2, 7, 2.4), hand(now.getMinutes() * 6, 11, 1.6), dot(PINK, 0, 0, 2, 0));
}
const lamp = () => group({ class: 'mu-lamp', transform: 'translate(1546 206)' }, el('path', { class: 'mu-beam', d: 'M-42 -58L-10 -46L10 0H-120Z' }), ink('#54505f', 'M10 0V-5H40V0Z'), pen('M25 -5L34 -42L2 -62', 5), pen('M25 -5L34 -42L2 -62', 2.2, PINK), dot(STEEL, 34, -42, 3.6), ink(PINK, 'M6 -70L-14 -72L-44 -56L-10 -44Z', 2));
/** The studio cat, watching everybody work from the window. */
const cat = () => group({ class: 'mu-cat', transform: 'translate(1226 174) scale(.92)' }, el('path', { class: 'mu-tail', style: since(3600), d: 'M16 -4C32 -2 36 -14 29 -20', fill: 'none', stroke: INK, 'stroke-width': 5.500, 'stroke-linecap': 'round' }), ink(INK, 'M-14 0C-18 -16 -10 -26 -6 -30L-12 -34V-48L-4 -43H6L14 -48V-34L8 -30C16 -24 20 -12 17 0Z', 1), group({ class: 'mu-blink', style: since(5200) }, oval('#ffe08a', -4.500, -37.500, 2.600, 3, 0), oval('#ffe08a', 6, -37.500, 2.600, 3, 0), oval(INK, -4, -37.500, 0.900, 2.400, 0), oval(INK, 6.500, -37.500, 0.900, 2.400, 0)), pen('M-9 -29.500Q1 -25 10 -29.500', 3, PINK));
function scene(total, fresh) {
  const done = Math.floor(total / UNIT);
  const far = standing(done).map((number, i) => ({ number, i, w: widthOf(i) })).sort((a, b) => a.w - b.w).map(({ number, i, w }) => {
    const node = group({ class: 'far' }, picture(0, w, 0, number));
    LAYOUTS.forEach((l, k) => node.style.setProperty(`--x${k}`, `${placeOf(k, i).x}px`));
    node.style.setProperty('--y', `${(206 + w / 27).toFixed(1)}px`);
    return node;
  });
  const small = (...kids) => group({ transform: 'translate(330 57.7) scale(.74)' }, ...kids);
  return el('svg', { viewBox: '0 62 1600 198', class: 'scene mu-studio', preserveAspectRatio: 'xMaxYMax slice', 'aria-hidden': 'true' },
    el('defs', {}, tones(4, 0.95), el('pattern', { id: 'mu-dots', width: 9, height: 9, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, el('circle', { class: 'mu-speck', cx: 4.5, cy: 4.5, r: 1.8 })), gradient('mu-wall', {}, [0, 'mu-wall-a'], [1, 'mu-wall-b']), gradient('mu-side', { x2: 1, y2: 0 }, [0, 'mu-side-a'], [0.24, 'mu-side-a'], [0.5, 'mu-side-b']), gradient('mu-sky', {}, [0, 'mu-sky-a'], [1, 'mu-sky-b']), gradient('mu-top', {}, [0, 'mu-top-a'], [1, 'mu-top-b'])),
    el('rect', { y: 62, width: 1600, height: 198, fill: 'url(#mu-wall)' }), el('rect', { y: 62, width: 1600, height: 142, fill: 'url(#mu-dots)' }),
    ...[640, 960, 1250].map(pane), ...[800, 1385].map(shelf), cat(), clock(),
    el('rect', { y: 62, width: 1600, height: 198, fill: 'url(#mu-side)' }), ...drying(),
    el('rect', { y: 203, width: 1600, height: 29, fill: 'url(#mu-top)' }), themed('mu-edge', 'M0 204H1600'), lamp(),
    small(...far, ...rising(960, 270, 222, total % UNIT, done, fresh)),
    themed('mu-front', 'M0 231H1600V260H0Z'), themed('mu-edge', 'M0 232H1600'));
}

// ---------- the rounds: the mangaka dashes from desk to desk, and the assistants scribble ----------
const between = ([a, b]) => a + Math.random() * (b - a);
const DASH = [300, 420]; // px a second: the deadline is at dawn
const READY = 260; // ms to lean back before a dash
const VISIT = [2600, 4800]; // ms with an assistant
const NOD = 1100; // ms, twice "yes, yes"
// Now and then a page is not good enough, and is torn in half before the next dash.
const TEARS = 0.35; // how many visits end with one
const TORN = { up: 300, look: 1300, shake: 1800, rip: 2050, hang: 2700, gone: 3700 }; // ms since the page was taken up
const rounds = new Map(); // session -> { at, from, to, start, end, rest, page: when it is taken up, art, sid: the assistant visited }, so a redraw finds everybody where they were
function visit(lead, now, passed) {
  const { sid, node, desks, low, high } = lead;
  if (still() || !lead.row) { rounds.delete(sid); return [0, 0]; }
  let r = rounds.get(sid);
  if (!r) rounds.set(sid, r = { at: [0, 0], from: [0, 0], to: [0, 0], start: 0, end: 0, rest: now + 900, page: Infinity, art: 0, sid: null, shown: [0, 0] });
  if (node.matches(':hover, :has(:focus-visible)')) { // waits, so that it can be clicked, and carries on from the same spot
    r.start += passed; r.end += passed; r.rest += passed; r.page += passed;
    return r.shown;
  }
  const go = (x, y, who) => {
    const to = [x, Math.min(high, Math.max(low, y))];
    const far = Math.hypot(to[0] - r.at[0], to[1] - r.at[1]);
    Object.assign(r, { from: r.at, to, sid: who, start: now + READY, end: now + READY + Math.max(180, (far / between(DASH)) * 1000) });
    r.page = who && Math.random() < TEARS ? r.end + NOD + 300 : Infinity;
    if (r.page < Infinity) r.art = (r.art + 1 + Math.floor(Math.random() * (DRAWN.length - 1))) % DRAWN.length;
    r.rest = r.page < Infinity ? r.page + TORN.gone + 500 : r.end + between(VISIT);
  };
  if (!desks.length) { if (r.to[0] || r.to[1]) go(0, 0, null); } // back to the own desk
  else if (now >= r.rest || (r.sid && !desks.some((d) => d.sid === r.sid))) { // time for the next one, or this one has finished
    const others = desks.filter((d) => d.sid !== r.sid);
    const next = others[Math.floor(Math.random() * others.length)] ?? desks[0];
    go(between([2, 12]), next.y + between([-8, 8]), next.sid);
  }
  const t = Math.min(1, Math.max(0, (now - r.start) / (r.end - r.start || 1)));
  const gone = 1 - (1 - t) ** 3; // off at full speed, and brakes
  r.at = [0, 1].map((i) => r.from[i] + (r.to[i] - r.from[i]) * gone);
  let [dx, dy] = [0, 0];
  const way = Math.sign(r.to[1] - r.from[1]);
  if (now < r.start) dy = -way * 6 * Math.sin((1 - (r.start - now) / READY) * Math.PI / 2); // leans back
  else if (t < 1) dy = -way * 6 * (1 - Math.min(1, t * 4));
  else if (now - r.end < 420) dy = way * 6 * Math.exp(-(now - r.end) / 110) * Math.sin((now - r.end) / 45); // and skids to a stop
  if (r.sid && now - r.end > 420 && now - r.end < 420 + NOD) dy = 3.6 * Math.abs(Math.sin(((now - r.end - 420) / NOD) * 2 * Math.PI)); // nods
  const page = now - r.page;
  if (page > TORN.look && page < TORN.shake) dx = 1.6 * Math.sin(page / 22); // trembles with rage
  else if (page >= TORN.shake && page < TORN.hang) dx = 7 * Math.exp(-(page - TORN.shake) / 150) * Math.cos((page - TORN.shake) / 60);
  r.speed = t > 0 && t < 1 ? way * (1 - t) : 0;
  r.shown = [r.at[0] + dx, r.at[1] + dy];
  return r.shown;
}
// An assistant bends over the page, scribbles, looks up, and scribbles on. Follows from the clock.
const chance = (seed, k) => { const x = Math.sin((seed + 1) * 12.9898 + (k % 9973) * 78.233) * 43758.5453; return x - Math.floor(x); };
function scribble(now, sid) {
  const seed = pick(sid, 1000, 11);
  const beat = now / (1500 + seed * 0.7) + seed / 1000;
  const k = Math.floor(beat);
  const t = beat - k;
  const spot = (i) => [(chance(seed, i) - 0.5) * 8, (chance(seed + 0.37, i) - 0.5) * 6];
  const [a, b] = [spot(k - 1), spot(k)];
  const slide = Math.min(1, t / 0.22);
  const soft = slide * slide * (3 - 2 * slide);
  const busy = t > 0.28 && t < 0.86 ? Math.sin(((t - 0.28) / 0.58) * Math.PI) : 0; // the hand flies over the paper
  return [a[0] + (b[0] - a[0]) * soft + busy * 1.9 * Math.sin(now / 27 + seed), a[1] + (b[1] - a[1]) * soft + busy * (1.5 + 0.7 * Math.sin(now / 41 + seed))];
}
const zeal = new Map(); // assistant -> how much of the movement it makes: none, most, or all of it while the mangaka is there
function move(now, passed) {
  for (const s of stage) {
    if (s.boss) s.own = s.at = visit(s, now, passed);
    else {
      const goal = !s.moves || still() || s.node.querySelector(':scope > .box').matches(':hover, :focus-visible') ? 0 : rounds.get(s.lead.sid)?.sid === s.sid ? 1 : 0.65;
      const was = zeal.get(s.sid) ?? goal;
      const share = was + Math.sign(goal - was) * Math.min(Math.abs(goal - was), passed / 500);
      zeal.set(s.sid, share);
      s.own = share ? scribble(now, s.sid).map((v) => v * share) : [0, 0];
      s.at = s.parent ? [s.own[0] + s.parent.at[0], s.own[1] + s.parent.at[1]] : s.own; // agents of an agent move along with it
    }
    const [x, y] = s.own;
    s.node.style.translate = x || y ? `${x.toFixed(2)}px ${y.toFixed(2)}px` : '';
  }
  carryBubbles(stage);
}

// ---------- the ink line from the mangaka to each assistant: a pen draws it over the sketch, and pages travel along it ----------
const DRAW = 7600; // ms from one stroke of the pen to the next
const APART = 96; // px between pages
const PACE = 46; // px a second
const BOIL = 230; // ms: the lines are drawn anew every so often, like in a cartoon
let stage = []; // who moves: { node, sid, at: [x, y] }, parents first
let fans = []; // the lines from one box: { a, from, stacked, pin, dash, sheet, runs: [{ b, to, working, seed, sketch, ink, nib, end, pages }] }
let running = false;
let before = 0;
/** Draws the ink lines of every session on the board. Needs the board to be on the page, as it measures the boxes. */
export function drawInk(live) {
  live.querySelectorAll('.mu-lines').forEach((s) => s.remove());
  stage = [];
  fans = [];
  if (!live.isConnected || document.documentElement.dataset.theme !== 'muna') return;
  for (const n of live.querySelectorAll('.box, .branch, .branch li')) { n.style.translate = ''; n.style.rotate = ''; } // measured at rest
  for (const tree of live.querySelectorAll('.tree')) {
    const session = tree.querySelector(':scope > .box.session');
    const o = tree.getBoundingClientRect();
    const r = session.getBoundingClientRect();
    const link = parseFloat(getComputedStyle(tree).getPropertyValue('--link-y')) || 34;
    const row = getComputedStyle(tree).flexDirection === 'row'; // where boxes are stacked (phones) nobody has room to move
    // Stays beside the assistants, give or take a few px.
    const lead = { node: session, sid: session.dataset.sid, boss: true, row, desks: [], low: Math.min(0, o.top - r.top) - 4, high: Math.max(0, o.bottom - r.bottom) + 4, at: [0, 0] };
    stage.push(lead);
    const known = new Map([[session, lead]]);
    const svg = el('svg', { class: 'mu-lines', width: Math.ceil(o.width), height: Math.ceil(o.height), 'aria-hidden': 'true' }, el('defs', {}, tones(3, 0.8),
      el('clipPath', { id: 'mu-left' }, el('path', { d: `${TEAR}L-70 62V-62Z` })), el('clipPath', { id: 'mu-right' }, el('path', { d: `${TEAR}L70 62V-62Z` }))));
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
        if (owner === session && working) lead.desks.push({ sid: who.sid, y: one.getBoundingClientRect().top - r.top });
      }
      svg.append(...lines(o, owner, boxes, link, known));
      drawn = true;
    }
    if (drawn) tree.append(svg);
  }
  before = Date.now();
  show(before, 0);
  if (stage.length && !running && !still()) { running = true; requestAnimationFrame(frame); }
}
const leaf = (i) => group({ class: 'mu-page' }, box('#fff', -8, -11, 16, 22, 1.7), ...(i % 2 ? [box(SKY, -5.500, -8.500, 11, 7, 0.9), flat(TONE, 'M-5.500 .5H-.8V8.500H-5.500Z'), box('#ffc4da', 1, 0.5, 4.500, 8, 0.9)] : [flat(TONE, 'M-5.500 -8.500H5.500V-3H-5.500Z'), box(YELLOW, -5.500, -1, 4.500, 9.500, 0.9), box(PAPER, 1, -1, 4.500, 4, 0.9), box(INK, 1, 5, 4.500, 3.500, 0.6)]));
const nib = () => group({ class: 'mu-gpen' }, ink(STEEL, 'M0 0L2.500 -9L8 -12.500L10.500 -8Z', 1.4), ink(PINK, 'M6 -13L10.500 -7.500L27 -27L22 -32Z', 1.4), pen('M0 0L5 -7.500', 1));
function lines(o, owner, boxes, link, known) {
  const from = owner.getBoundingClientRect();
  const rects = boxes.map((b) => b.getBoundingClientRect());
  const stacked = rects[0].left < from.right;
  const lead = owner.classList.contains('session');
  const a = stacked ? { x: Math.max(from.left - o.left + 8, rects[0].left - o.left - 20), y: from.bottom - o.top + 4 } : { x: from.right - o.left + 5, y: from.top - o.top + (lead ? from.height / 2 : link) };
  const fan = { a, from: known.get(owner), stacked, pin: el('circle', { class: 'mu-blot', r: 4.5 }), h: from.height, w: from.width,
    dash: lead && !stacked ? el('path', { class: 'mu-speed' }) : null, sheet: lead && !stacked && boxes.some((b) => b.classList.contains('working')) ? group({ class: 'mu-sheet' }) : null,
    runs: boxes.map((one, i) => ({ b: { x: rects[i].left - o.left - 5, y: rects[i].top - o.top + link }, to: known.get(one), working: one.classList.contains('working'), seed: pick(one.dataset.sid, 1000, 11) })) };
  for (const run of fan.runs) {
    run.sketch = [el('path', { class: 'mu-sketch' }), el('path', { class: 'mu-sketch second' })];
    run.end = el('circle', { class: 'mu-blot', r: 3.2 });
    run.pages = run.working ? Array.from({ length: Math.max(1, Math.ceil((Math.hypot(run.b.x - a.x, o.height) * 1.1) / APART)) }, (_, k) => leaf(k + run.seed)) : [];
    run.ink = run.working ? el('path', { class: 'mu-ink' }) : null;
    run.nib = run.working && !still() ? nib() : null;
  }
  fans.push(fan);
  return [...(fan.dash ? [fan.dash] : []), ...fan.runs.toSorted((p, q) => p.working - q.working).map((run) => group({ class: `mu-run${run.working ? ' working' : ''}` }, ...run.sketch, ...(run.ink ? [run.ink] : []), run.end, ...run.pages, ...(run.nib ? [run.nib] : []))), fan.pin, ...(fan.sheet ? [fan.sheet] : [])];
}
/** The course in short steps, with a hand that is never quite steady. */
function steps(row, seed, now, wobble) {
  const total = lengthOf(row);
  const n = Math.max(6, Math.min(70, Math.round(total / 9)));
  const round = still() ? 0 : Math.floor(now / BOIL) % 4;
  return Array.from({ length: n + 1 }, (_, i) => {
    const [x, y] = pointAt(row, i / n);
    const free = i && i < n ? wobble : 0;
    return [x + (chance(seed + round * 7.3, i) - 0.5) * free, y + (chance(seed + round * 3.1 + 0.5, i) - 0.5) * free];
  });
}
/** A stroke of a pen between two shares of the way: thin where it starts, pressed in the middle, thin where it ends. */
function stroke(pts, from, to) {
  const n = pts.length - 1;
  const [i, j] = [Math.floor(from * n), Math.ceil(to * n)];
  if (j - i < 1) return '';
  const [left, right] = [[], []];
  for (let k = i; k <= j; k++) {
    const [p, q] = [pts[Math.max(0, k - 1)], pts[Math.min(n, k + 1)]];
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const w = 0.5 + 2.1 * Math.sin(Math.PI * Math.min(1, Math.max(0, (k - i) / (j - i)))) ** 0.6;
    const [ox, oy] = [(-(q[1] - p[1]) / d) * w, ((q[0] - p[0]) / d) * w];
    left.push(`${f1(pts[k][0] + ox)} ${f1(pts[k][1] + oy)}`);
    right.unshift(`${f1(pts[k][0] - ox)} ${f1(pts[k][1] - oy)}`);
  }
  return `M${[...left, ...right].join('L')}Z`;
}
/** Puts everybody and the ink where they belong at this moment. */
function show(now, passed) {
  move(now, passed);
  const put = (node, { x, y }) => { node.setAttribute('cx', f1(x)); node.setAttribute('cy', f1(y)); };
  for (const fan of fans) {
    const start = { x: fan.a.x + fan.from.at[0], y: fan.a.y + fan.from.at[1] };
    const ends = fan.runs.map(({ b, to }) => ({ x: b.x + to.at[0], y: b.y + to.at[1] }));
    const reach = Math.max(1, ...ends.map((b) => Math.abs(b.y - start.y)));
    put(fan.pin, start);
    if (fan.dash) speed(fan, start);
    if (fan.sheet) tearing(fan, start, now);
    fan.runs.forEach((run, i) => {
      const row = course(start, ends[i], 0.6 - 0.3 * (Math.abs(ends[i].y - start.y) / reach), fan.stacked);
      run.sketch.forEach((s, k) => s.setAttribute('d', `M${steps(row, run.seed + k * 31, run.working ? now : 0, k ? 3.4 : 1.6).map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}`));
      put(run.end, ends[i]);
      if (!run.working) return;
      // The pen runs along the sketch, the ink stays for a while, and fades from the start on, for the next stroke.
      const t = still() ? 0.5 : (now / DRAW + run.seed / 1000) % 1;
      const tip = Math.min(1, t / 0.3);
      const head = tip * tip * (3 - 2 * tip);
      const tail = Math.max(0, (t - 0.86) / 0.14);
      const pts = steps(row, run.seed, now, 1.2);
      run.ink.setAttribute('d', stroke(pts, tail, head));
      if (run.nib) {
        const [x, y] = pointAt(row, head);
        run.nib.setAttribute('transform', `translate(${f1(x)} ${f1(y)}) rotate(${f1(7 * Math.sin(now / 70))})`);
        run.nib.style.opacity = Math.min(1, t / 0.03, Math.max(0, (0.34 - t) / 0.04)).toFixed(2);
      }
      const length = lengthOf(row);
      run.pages.forEach((page, k) => {
        const gone = still() ? (k + 0.6) * APART : ((now / 1000) * PACE + run.seed + k * APART) % (run.pages.length * APART);
        const room = Math.min(1, Math.max(0, gone / 14), Math.max(0, (length - gone) / 14));
        page.style.opacity = room.toFixed(2);
        if (!room) return;
        const [x, y] = pointAt(row, gone / length);
        page.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(still() ? 6 : 11 * Math.sin(now / 420 + k * 2 + run.seed)).toFixed(1)}) scale(${(0.5 + 0.35 * room).toFixed(2)})`);
      });
    });
  }
}
/** Speed lines behind a box in full flight. */
function speed({ dash, from, w, h }, start) {
  const fast = rounds.get(from.sid)?.speed ?? 0;
  dash.style.opacity = Math.min(1, Math.abs(fast) * 1.6).toFixed(2);
  if (!fast) return;
  const edge = start.y - Math.sign(fast) * (h / 2 + 5);
  dash.setAttribute('d', Array.from({ length: 13 }, (_, i) => `M${f1(start.x - 5 - w + 12 + ((w - 24) * i) / 12)} ${f1(edge)}v${f1(-Math.sign(fast) * (16 + 34 * chance(3, i)) * Math.min(1, Math.abs(fast) * 1.5))}`).join(''));
}
// A page with a drawing on it, 88 by 120 around its middle, and where it tears.
const TEAR = 'M5 -62L-1 -48L4 -36L-4 -23L3 -10L-4 3L2 16L-5 29L1 43L-3 62';
const DRAWN = [[2, SKY], [1, '#ffd3e2'], [8, '#bfe3ee'], [18, '#ffe3b0'], [19, '#d9d3f2']]; // a picture, and the sky behind it
const drawing = ([number, sky]) => [box(PAPER, -44, -60, 88, 120, 2.2), box(sky, -37, -53, 74, 106, 1.8), flat(TONE, 'M-36 -52H36V-28L-36 0Z'), dot('#fff3b0', 14, -22, 19, 1.6), flat('#fff', 'M-36 40H36V52H-36Z'), group({ transform: 'translate(-34 44) scale(.68)' }, ...PICTURES[number]()), pen('M-37 44H37', 1.6)];
/** Taken up, looked at, and torn in half: the halves come apart and drop. */
function tearing({ sheet, from }, start, now) {
  const r = rounds.get(from.sid);
  const ms = r?.sid ? now - r.page : -1;
  const on = ms >= 0 && ms < TORN.gone;
  sheet.style.opacity = on ? 1 : 0;
  if (!on) return;
  if (sheet.dataset.art !== String(r.art) || !sheet.firstChild) {
    sheet.dataset.art = r.art;
    sheet.replaceChildren(...['left', 'right'].map((side) => group({}, group({ 'clip-path': `url(#mu-${side})` }, ...drawing(DRAWN[r.art])), el('path', { class: 'mu-rip', d: 'M4.300 -60.300L-1 -48L4 -36L-4 -23L3 -10L-4 3L2 16L-5 29L1 43L-2.700 60' }))), el('path', { class: 'mu-scraps' }));
  }
  const up = Math.min(1, ms / TORN.up);
  const rage = ms > TORN.look && ms < TORN.shake ? 3 * Math.sin(ms / 24) : 0;
  sheet.setAttribute('transform', `translate(${f1(start.x + 26)} ${f1(start.y - 4 + 22 * (1 - up) ** 2)}) rotate(${f1(rage)}) scale(${(0.74 * (0.6 + 0.4 * up)).toFixed(3)})`);
  const apart = Math.max(0, Math.min(1, (ms - TORN.shake) / (TORN.rip - TORN.shake)));
  const fall = Math.max(0, (ms - TORN.hang) / (TORN.gone - TORN.hang));
  const wide = 1 - (1 - apart) ** 2;
  [...sheet.children].slice(0, 2).forEach((half, i) => {
    const side = i ? 1 : -1;
    half.setAttribute('transform', `translate(${f1(side * (20 * wide + 26 * fall))} ${f1(6 * wide + 130 * fall * fall)}) rotate(${f1(side * (12 * wide + 34 * fall))} ${side * 14} 50)`);
    half.style.opacity = Math.min(ms / 160, 1, (1 - fall) * 2.2).toFixed(2);
    half.lastChild.style.opacity = apart ? 1 : 0;
  });
  const s = Math.max(0, Math.min(1, (ms - TORN.shake) / 1100));
  sheet.lastChild.style.opacity = apart ? (1 - s).toFixed(2) : 0;
  sheet.lastChild.setAttribute('d', Array.from({ length: 7 }, (_, i) => `M${f1((i % 2 ? 1 : -1) * (4 + 22 * s * chance(5, i)))} ${f1(-48 + i * 15 - 14 * s + 74 * s * s)}l6 2l-5 5Z`).join(''));
}
function frame() {
  if (!stage.length || !stage[0].node.isConnected || document.documentElement.dataset.theme !== 'muna' || still()) { running = false; return; }
  const now = Date.now();
  show(now, Math.min(1000, now - before));
  before = now;
  requestAnimationFrame(frame);
}

export const muna = {
  figure, mark, ornament, mini, scene, unit: UNIT, lead: true, label: 'Chapters', counting: 'Sharpening the pencils',
  count: (n) => `${n.toLocaleString('en')} ${n === 1 ? 'panel' : 'panels'} inked`, finished: (n) => `${n} ${n === 1 ? 'chapter' : 'chapters'} at the printer`,
  rule: `One panel for every 50k tokens, ${UNIT} panels for a chapter.`,
};
