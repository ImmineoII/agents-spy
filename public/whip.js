// The Egypt look's whip: each overseer has just one. It hangs from the handle, then cracks at an agent that is working,
// or at a few of them one after the other. A chain shows which agents belong to the session.
const NS = 'http://www.w3.org/2000/svg';
const GAP = [2000, 12000]; // ms of rest between rounds: random, and short waits are more common than long ones
const NEXT = [1350, 1800]; // ms from one agent to the next within a round; a crack takes 1300, so they never overlap
const MORE = 0.4; // chance that a round goes on to one more agent
const AHEAD = 5 * 60000; // cracks are planned this far ahead; the board is redrawn long before they run out
const WINDUP = 600; // the lash starts moving this long before it lands
const STEPS = 28;

function el(tag, attrs, ...kids) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  node.append(...kids);
  return node;
}
const n = (x) => x.toFixed(1);

// A lash is a row of points from the hand to its tip, thick at the hand and thin at the tip.
const curve = (a, c1, c2, b) => (t) => {
  const u = 1 - t;
  const mix = (k) => u ** 3 * a[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t ** 3 * b[k];
  return { x: mix('x'), y: mix('y') };
};
const points = (at) => Array.from({ length: STEPS + 1 }, (_, i) => at(i / STEPS));
const blend = (p, q, k) => (t) => { const a = p(t); const b = q(t); const m = typeof k === 'function' ? k(t) : k; return { x: a.x + (b.x - a.x) * m, y: a.y + (b.y - a.y) * m }; };
const normal = (pts, i) => {
  const q = pts[Math.min(STEPS, i + 1)];
  const o = pts[Math.max(0, i - 1)];
  const len = Math.hypot(q.x - o.x, q.y - o.y) || 1;
  return { x: -(q.y - o.y) / len, y: (q.x - o.x) / len };
};
const ripple = (at, size, bends) => {
  const pts = points(at);
  return (t) => { const i = Math.round(t * STEPS); const m = normal(pts, i); const off = size * Math.sin(Math.PI * bends * t) * t; return { x: pts[i].x + m.x * off, y: pts[i].y + m.y * off }; };
};
function ribbon(pts) {
  const side = (dir) => pts.map((p, i) => { const m = normal(pts, i); const half = dir * (2.5 * (1 - i / STEPS) ** 0.8 + 0.4); return `${n(p.x + m.x * half)} ${n(p.y + m.y * half)}`; });
  return `M${[...side(1), ...side(-1).reverse()].join('L')}Z`;
}
const thread = (pts) => `M${pts.slice(0, -5).map((p) => `${n(p.x)} ${n(p.y)}`).join('L')}`;

const limp = (a) => curve(a, { x: a.x + 34, y: a.y - 12 }, { x: a.x + 40, y: a.y + 48 }, { x: a.x + 12, y: a.y + 90 });
/** The shapes of one crack: [ms from the moment it lands, shape]. */
function strike(a, b, rest) {
  const w = b.x - a.x;
  // Drawn back over the hand, whichever way it will go; a longer lash makes a bigger loop.
  const size = Math.min(1.45, Math.max(1, Math.hypot(w, b.y - a.y) / 110));
  const tip = { x: a.x + w * 0.02, y: a.y - 40 * size };
  const back = curve(a, { x: a.x + w * 0.6 * size, y: a.y - 22 * size }, { x: a.x + w * 0.85 * size, y: a.y - 58 * size }, tip);
  const taut = curve(a, { x: a.x + w * 0.33, y: a.y + (b.y - a.y) * 0.33 - 5 }, { x: a.x + w * 0.67, y: a.y + (b.y - a.y) * 0.67 - 3 }, { x: b.x + 4, y: b.y });
  // Thrown: a loop runs down the lash. Behind it the cord is already taut, ahead of it still drawn back.
  const thrown = (u) => blend(taut, back, (t) => { const k = Math.min(1, Math.max(0, (t - u) / 0.4 + 0.5)); return k * k * (3 - 2 * k); });
  const settle = (k, size, bends) => ripple(blend(taut, rest, k), size, bends);
  return {
    tip,
    shapes: [[-WINDUP, rest], [-490, blend(rest, back, 0.3)], [-360, blend(rest, back, 0.78)], [-240, blend(rest, back, 0.97)], [-160, back],
      [-115, thrown(0.15)], [-78, thrown(0.42)], [-45, thrown(0.68)], [-20, thrown(0.9)], [0, taut], [45, taut],
      [110, settle(0.3, 9, 3)], [200, settle(0.55, -7, 3)], [310, settle(0.8, 5, 2)], [440, settle(0.95, -3, 2)], [700, rest]],
  };
}
const animate = (attributeName, values, keyTimes, dur, begin) => el('animate', { attributeName, values: values.join(';'), keyTimes, dur: `${dur}ms`, begin });

// Who is hit and when, by the clock, so redrawing the board neither restarts nor changes it.
const plans = new Map(); // session -> { key, strikes: [{ t, agent }] }
const between = ([a, b], skew = 1) => a + Math.random() ** skew * (b - a);
function strikesOf(session, working, until) {
  const now = Date.now();
  const key = [...working].sort().join(' ');
  const old = plans.get(session);
  // When agents come or go, only what is already under way stays; the rest is planned again with the new ones.
  const strikes = (old?.strikes ?? []).filter((s) => s.t > now - 3000 && (old.key === key || s.t < now + WINDUP));
  plans.set(session, { key, strikes });
  if (!working.length) return strikes;
  let last = strikes.at(-1)?.t ?? now - between([0, 1500]);
  while (last < until) {
    const round = [...working].sort(() => Math.random() - 0.5);
    let count = 1;
    while (count < round.length && Math.random() < MORE) count++;
    round.slice(0, count).forEach((agent, i) => {
      last += i ? between(NEXT) : between(GAP, 2);
      strikes.push({ t: last, agent });
    });
  }
  return strikes;
}
/** The whip goes for this agent at once, or right after the crack that is under way. Draw the whips again to see it. */
export function punish(session, agent) {
  const plan = plans.get(session);
  if (!plan || still()) return;
  const now = Date.now();
  const busy = plan.strikes.findLast((s) => s.t <= now + WINDUP && s.t > now - 700);
  const t = Math.max(now + WINDUP + 50, busy ? busy.t + NEXT[0] : 0);
  // What was planned too close to it is dropped, so that cracks never overlap.
  plan.strikes = [...plan.strikes.filter((s) => s.t <= now + WINDUP), { t, agent }, ...plan.strikes.filter((s) => s.t >= t + NEXT[0])];
}
/** The session's next crack, at least `after` ms from now: { wait, agent }, or null when nobody is working. */
export function nextCrack(session, after = 0) {
  const now = Date.now();
  const next = plans.get(session)?.strikes.find((s) => s.t >= now + after);
  return next ? { wait: next.t - now, agent: next.agent } : null;
}
// Every blow falls a little differently. Taken from its time, so a redraw shows the same mark.
const chance = (t, k) => { const x = Math.sin(Math.round(t) % 99991 * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
const RAYS = [-165, -128, -92, 95, 130, 168, 200].map((deg, i) => { const r = deg * Math.PI / 180; const far = i % 2 ? 19 : 27; return `M${n(Math.cos(r) * 7)} ${n(Math.sin(r) * 7)}L${n(Math.cos(r) * far)} ${n(Math.sin(r) * far)}`; }).join('');
const DUST = [[-30, -20, 1.8], [-38, -6, 1.3], [-27, 9, 1.6], [-14, -31, 1.2], [-17, 20, 1.4], [-46, -15, 1], [-22, -10, 2.1], [-8, 28, 1]];

// A chain hanging from a to b: links seen from the front and from the side in turn, evenly spaced along the curve.
const LINK = 6.6;
function links(a, b, taut) {
  const w = b.x - a.x;
  const at = taut ? (t) => ({ x: a.x + w * t, y: a.y + (b.y - a.y) * t }) : curve(a, { x: a.x + w * 0.42, y: a.y + 16 }, { x: a.x + w * 0.38, y: b.y + 20 }, b);
  const pts = Array.from({ length: 121 }, (_, i) => at(i / 120));
  const run = [0];
  for (let i = 1; i < pts.length; i++) run.push(run[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const count = Math.max(2, Math.round(run.at(-1) / LINK));
  const step = run.at(-1) / count;
  let front = '';
  let side = '';
  for (let k = 0, i = 1; k < count; k++) {
    const d = (k + 0.5) * step;
    while (run[i] < d) i++;
    const f = (d - run[i - 1]) / (run[i] - run[i - 1]);
    const c = { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * f };
    const turn = Math.atan2(pts[i].y - pts[i - 1].y, pts[i].x - pts[i - 1].x);
    const half = k % 2 ? 3.4 : 4.9;
    const x = Math.cos(turn) * half;
    const y = Math.sin(turn) * half;
    const p = `${n(c.x - x)} ${n(c.y - y)}`;
    const q = `${n(c.x + x)} ${n(c.y + y)}`;
    if (k % 2) side += `M${p}L${q}`;
    else { const r = `A4.9 2.9 ${n(turn * 180 / Math.PI)} 0 1 `; front += `M${p}${r}${q}${r}${p}`; }
  }
  return [front, side];
}
const shackle = (p) => el('circle', { class: 'shackle', cx: n(p.x), cy: n(p.y), r: 4.5 });
function chain(a, b, working, taut) {
  const [front, side] = links(a, b, taut);
  return el('g', { class: `chain${working ? ' working' : ''}` }, el('path', { class: 'front', d: front }), el('path', { class: 'side', d: side }));
}
/** The chains from a box to the agents it started, and from those to theirs. Where boxes are stacked (phones), one runs down beside them. */
function chainsBelow(owner, list, o, link) {
  const boxes = [...(list?.querySelectorAll(':scope > li > .box.agent') ?? [])];
  if (!boxes.length) return [];
  const from = owner.getBoundingClientRect();
  const at = boxes.map((b) => { const r = b.getBoundingClientRect(); return { x: r.left - o.left - 3, y: r.top - o.top + link + 17, working: b.classList.contains('working') }; });
  const stacked = at[0].x + o.left < from.right;
  const out = [];
  if (stacked) {
    const x = Math.max(from.left - o.left + 8, at[0].x - 17);
    let above = { x, y: from.bottom - o.top };
    out.push(shackle(above));
    at.forEach((b, i) => {
      const here = { x, y: b.y };
      out.unshift(chain(above, here, at.slice(i).some((z) => z.working), true), chain(here, b, b.working, true));
      out.push(shackle(here), shackle(b));
      above = here;
    });
  } else {
    const ring = { x: from.right - o.left + 3, y: from.top - o.top + link + 17 };
    for (const b of at) out.push(chain(ring, b, b.working), shackle(b));
    out.push(shackle(ring));
  }
  return [...out, ...boxes.flatMap((b) => chainsBelow(b, b.parentElement.querySelector(':scope > .branch'), o, link))];
}
function fixed(tree, o, chains) {
  if (!chains.length) return null;
  const svg = el('svg', { class: 'whip', width: n(o.width), height: n(o.height), 'aria-hidden': 'true' }, ...chains);
  svg.style.left = '0';
  tree.append(svg);
  return svg;
}
// It rattles when its agent is hit.
const RATTLE = [0, 3, -2.5, 2, -1.2, 0].map((y) => ({ transform: `translate(${-y / 3}px, ${y}px)` }));

// ---------- the patrol ----------
// With more than one agent the overseer walks up and down beside them: from one to the next, at his own pace, with stops,
// now and then skipping one or turning back. Kept per session, so a redraw finds him where he was.
const walkers = new Map(); // session -> { y, from, to, start, end, steps, rest, way }
const RING = 40; // how far below the whip the chains are fixed to his box
const STEP = 26; // px per stride
function plan(w, stops, now) {
  const here = stops.reduce((best, y, i) => (Math.abs(y - w.y) < Math.abs(stops[best] - w.y) ? i : best), 0);
  if (here === stops.length - 1) w.way = -1; else if (here === 0) w.way = 1;
  const luck = Math.random();
  let next = here + w.way * (luck > 0.8 ? 2 : 1);
  if (luck < 0.14 && here > 0 && here < stops.length - 1) { w.way = -w.way; next = here + w.way; }
  w.from = w.y;
  w.to = stops[Math.min(stops.length - 1, Math.max(0, next))] + (stops.length > 1 ? between([-7, 7]) : 0);
  w.to = Math.min(stops.at(-1), Math.max(0, w.to));
  const far = Math.abs(w.to - w.from);
  w.start = now;
  w.end = now + Math.max(500, far / between([32, 74]) * 1000); // sometimes a stroll, sometimes brisk
  w.steps = Math.max(1, Math.round(far / STEP));
  w.rest = w.end + (Math.random() < 0.25 ? between([3500, 7000]) : between([500, 2600]));
}
/** Moves him on. Returns how far down he is and how far he sways to the side. */
function walk(scene, now, passed) {
  const { session, stops, box, busy } = scene;
  let w = walkers.get(session);
  if (!w) walkers.set(session, w = { y: 0, way: 1, start: 0, end: 0, rest: now + 1500 });
  const max = stops.at(-1);
  if (still() || (!busy && w.end <= now) || box.matches(':hover, :has(:focus-visible)')) { // waits, and carries on later from the same spot
    if (still()) w.y = 0;
    w.start += passed; w.end += passed; w.rest += passed;
    return { y: w.y, x: 0 };
  }
  if ((w.to ?? 0) > max + 1) w.rest = now; // the group got shorter: he walks back to it
  if (now >= w.rest && (max > 0 || w.y > 0)) plan(w, stops, now);
  if (now >= w.end) { if (w.to != null) w.y = w.to; return { y: w.y, x: 0 }; }
  const u = (now - w.start) / (w.end - w.start);
  const eased = u * u * (3 - 2 * u);
  const turns = w.steps * 2 * Math.PI;
  const gait = eased - Math.sin(eased * turns) / turns * 0.75; // each stride pushes off and slows again
  w.y = w.from + (w.to - w.from) * gait;
  return { y: w.y, x: Math.sin(eased * turns / 2) * 1.6 * Math.min(1, 6 * u, 6 * (1 - u)) };
}

// ---------- the agents ----------
// While they work they shift about a little and edge away from the overseer when he comes near. A blow knocks them away from the whip; they spring back past where they stood.
const swayers = new Map(); // agent -> { p: ms it has been swaying, back: how far it has edged away }, kept so that a redraw goes on from the same spot
const NEAR = 95; // px between his height and theirs at which they start to back off
const AWAY = 15; // px they back off when he stands beside them
const BLOW = 950; // ms until it stands still again
function sway(g, now, passed, strikes, his) {
  const id = g.box.dataset.sid;
  if (still()) return { x: 0, y: 0, turn: 0, sx: 0, sy: 0 };
  const held = g.box.matches(':hover, :focus-visible');
  let me = swayers.get(id);
  if (!me) swayers.set(id, me = { p: Math.random() * 60000, back: 0 });
  if (!held) {
    // An only agent always has him beside it, so it does not back off.
    const near = g.working && his != null ? Math.max(0, 1 - Math.abs(his - g.y) / NEAR) : 0;
    const fear = near * near * (3 - 2 * near);
    me.back += (fear * AWAY - me.back) * (1 - Math.exp(-passed / 260));
    if (Math.abs(me.back) < 0.01) me.back = 0;
    if (g.working) me.p += passed * (1 + fear); // and it fidgets more
  }
  const { p, back } = me;
  const sx = back + (g.working ? 1.9 * Math.sin(p / 1300) + 0.9 * Math.sin(p / 590) : 0);
  const sy = g.working ? 1.3 * Math.sin(p / 970 + 1) + 0.5 * Math.sin(p / 430) : 0;
  const at = { x: sx, y: sy, turn: 0, sx, sy }; // no tilt here: it would make the text uneven
  const hit = strikes.findLast((s) => s.agent === id && s.t <= now);
  const ms = hit ? now - hit.t : BLOW;
  if (ms < BLOW) {
    const force = (0.8 + chance(hit.t, 4) * 0.45) * (held ? 0.3 : 1); // gentler under the pointer, so it can be clicked
    const swing = Math.exp(-ms / 190) * Math.sin(ms / 68) * Math.min(1, (BLOW - ms) / 300);
    const lean = chance(hit.t, 5) < 0.5 ? -1 : 1;
    at.x += 21 * force * swing;
    at.y += 5 * lean * force * swing;
    at.turn += 1.9 * lean * force * swing;
  }
  return at;
}

// ---------- drawing ----------
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const WRIST = [[-WINDUP, 0], [-250, 13], [-160, 15], [0, -11], [160, -6], [700, 0]];
const mixRow = (row, ms, mix) => {
  let i = 1;
  while (i < row.length - 1 && row[i][0] < ms) i++;
  const [t0, a] = row[i - 1];
  const [t1, b] = row[i];
  return mix(a, b, Math.min(1, Math.max(0, (ms - t0) / (t1 - t0))));
};

/** The drawing for one session. What stays at the agents is animated by the browser; what moves with the overseer is set by frame(). */
function whip(scene, height, from) {
  const { session, agents } = scene;
  const width = agents[0].x;
  const svg = el('svg', { class: 'whip', width, height, viewBox: `0 0 ${width} ${height}`, 'aria-hidden': 'true' });
  // Which agents are his: each is on a chain, all from one ring.
  scene.chains = agents.map((g) => {
    const front = el('path', { class: 'front' });
    const side = el('path', { class: 'side' });
    const end = { x: g.x - 3, y: g.y + 17 }; // moves with its box
    const cuff = shackle(end);
    const node = el('g', { class: `chain${g.working ? ' working' : ''}` }, front, side, cuff);
    return { node, front, side, end, shackle: cuff };
  });
  scene.from = from;
  scene.ring = el('circle', { class: 'shackle', cx: 3, r: 4.5 });
  scene.cord = el('path', { class: 'lash working' });
  scene.braid = el('path', { class: 'braid' });
  scene.streak = el('path', { class: 'streak', opacity: 0 });
  svg.append(...scene.chains.map((c) => c.node), scene.ring, scene.cord, scene.braid);
  const now = Date.now();
  scene.strikes = still() ? [] : strikesOf(session, agents.filter((g) => g.working).map((g) => g.box.dataset.sid), now + AHEAD);
  agents.forEach((g) => {
    const end = { x: g.x - 2, y: g.y };
    const plan = scene.strikes.filter((s) => s.agent === g.box.dataset.sid).map((s) => s.t);
    if (!g.working || !plan.length) return;
    // The welt: one tapering cut across the edge of the box, with a raw line in it that glows when fresh.
    const cut = el('g', {},
      el('path', { class: 'swollen', d: 'M20 -36C6 -25 -4 -11 -3.500 3C-3 16 5 27 15 36C8.500 25 5 14 5 3C5 -10 11 -23 20 -36Z' }),
      el('path', { class: 'raw', d: 'M17 -31C6 -21 -.8 -9 -.5 3C0 14 5.500 24 12 31C6.500 22 2.800 13 2.800 3C2.800 -8 8.500 -20 17 -31Z' }));
    const hot = el('path', { class: 'hot', opacity: 0, d: 'M20 -36C6 -25 -2 -11 -1.500 3C-1 16 6 27 15 36C7.500 25 3.500 14 3.500 3C3.500 -10 10 -23 20 -36Z' });
    const slash = el('g', { class: 'slash' }, cut, hot);
    const aim = () => {
      const t = plan.findLast((x) => x <= Date.now() + 60) ?? plan[0];
      const lean = chance(t, 1) < 0.5 ? -1 : 1;
      slash.setAttribute('transform', `translate(${n(end.x + 2)} ${n(end.y)}) rotate(${n(chance(t, 2) * 34 - 17)}) scale(${n(0.85 + chance(t, 3) * 0.3)} ${lean})`);
    };
    aim();
    g.mark = el('g', {}, slash); // stays on the box, however it moves
    svg.append(g.mark);

    const starts = (early) => plan.map((t) => `${Math.round(t - now - early)}ms`).join(';');
    // The welt opens at the blow, glows for a moment and heals slowly.
    slash.setAttribute('opacity', 0);
    const heal = animate('opacity', [1, 1, 0], '0;.15;1', 2600, starts(0));
    heal.addEventListener('beginEvent', aim);
    const open = () => el('animateTransform', { attributeName: 'transform', type: 'scale', values: '.7 .15;1.15 1.08;1 1', keyTimes: '0;.6;1', dur: '130ms', begin: starts(0) });
    cut.append(open());
    hot.append(animate('opacity', [1, 0.9, 0], '0;.25;1', 420, starts(0)), open());
    slash.append(heal);

    // At the point of impact: a flash, a ring of air, and dust that flies off and falls.
    const flash = el('path', { class: 'flash', opacity: 0, d: RAYS });
    flash.append(animate('opacity', [1, 1, 0], '0;.35;1', 210, starts(0)),
      el('animateTransform', { attributeName: 'transform', type: 'scale', values: '.35;1;1.25', keyTimes: '0;.4;1', dur: '210ms', begin: starts(0) }));
    const ring = el('circle', { class: 'ring', opacity: 0, r: 4 });
    ring.append(animate('opacity', [0.8, 0], '0;1', 340, starts(0)), animate('r', [4, 19, 25], '0;.5;1', 340, starts(0)));
    const dust = el('g', { class: 'dust', opacity: 0 }, ...DUST.map(([x, y, r]) => {
      const grain = el('circle', { r });
      grain.append(animate('cx', [0, x * 0.7, x], '0;.35;1', 700, starts(0)), animate('cy', [0, y * 0.8, y + 20], '0;.35;1', 700, starts(0)));
      return grain;
    }));
    dust.append(animate('opacity', [1, 0.9, 0], '0;.4;1', 700, starts(0)));
    g.spot = el('g', {}, el('g', { transform: `translate(${n(end.x)} ${n(end.y)})` }, ring, flash, dust));
    svg.append(g.spot);
  });
  const hand = { x: 27, y: from - 5 };
  scene.handle = el('g', { class: 'handle' },
    el('path', { class: 'grip', d: `M1 ${from + 4}L${hand.x} ${hand.y}` }),
    el('path', { class: 'wrap', d: [7, 12, 17, 22].map((x) => { const y = from + 4 - (x - 1) * 9 / 26; return `M${x - 1.5} ${n(y - 2.5)}L${x + 1} ${n(y + 2.8)}`; }).join('') }),
    el('circle', { class: 'knob', cx: 1.5, cy: from + 4, r: 3.6 }),
    el('circle', { class: 'tie', cx: hand.x, cy: hand.y, r: 3.3 }));
  svg.append(scene.streak, scene.handle);
  return svg;
}

let scenes = [];
let last = 0;
let ticking = false;
function draw(scene, now, passed) {
  const { y, x } = walk(scene, now, passed);
  const hit = scene.strikes.find((s) => now >= s.t - WINDUP && now <= s.t + 700);
  const spots = scene.agents.map((g) => sway(g, now, passed, scene.strikes, scene.stops.length > 1 ? scene.from + y : null));
  const shifted = spots.map((at, i) => { const old = scene.agents[i].at; return !old || old.x !== at.x || old.y !== at.y || old.turn !== at.turn; });
  if (scene.drawn && !hit && !scene.striking && scene.y === y && scene.x === x && !shifted.includes(true)) return;
  const moved = !scene.drawn || scene.y !== y || scene.x !== x;
  Object.assign(scene, { drawn: true, y, x, striking: !!hit });
  const bubbles = scene.tree.querySelectorAll(':scope > .bubble');
  scene.agents.forEach((g, i) => {
    if (!shifted[i]) return;
    const at = g.at = spots[i];
    const translate = `${at.x.toFixed(2)}px ${at.y.toFixed(2)}px`;
    g.box.style.translate = translate;
    g.box.style.rotate = `${at.turn.toFixed(3)}deg`;
    if (g.own) g.own.style.translate = translate; // the agents it started, and their chains
    if (g.below) g.below.style.translate = translate;
    for (const b of bubbles) if (b.dataset.sid === g.box.dataset.sid) b.style.translate = translate;
    const transform = `translate(${at.x.toFixed(2)} ${at.y.toFixed(2)}) rotate(${at.turn.toFixed(3)} ${n(g.cx)} ${n(g.cy)})`;
    g.mark?.setAttribute('transform', transform);
    g.spot?.setAttribute('transform', `translate(${at.sx.toFixed(2)} ${at.sy.toFixed(2)})`);
  });
  if (moved) {
    const at = `${n(x)}px ${y.toFixed(2)}px`;
    scene.box.style.translate = at;
    for (const b of bubbles) if (b.classList.contains('boss')) b.style.translate = at;
    scene.ring.setAttribute('cx', n(3 + x));
    scene.ring.setAttribute('cy', n(scene.from + RING + y));
  }
  scene.chains.forEach((c, i) => {
    if (moved || shifted[i]) {
      const g = scene.agents[i];
      const r = g.at.turn * Math.PI / 180;
      const [w, h] = [c.end.x - g.cx, c.end.y - g.cy];
      const end = { x: g.cx + w * Math.cos(r) - h * Math.sin(r) + g.at.x, y: g.cy + w * Math.sin(r) + h * Math.cos(r) + g.at.y };
      const [front, side] = links({ x: 3 + x, y: scene.from + RING + y }, end);
      c.shackle.setAttribute('cx', end.x.toFixed(2));
      c.shackle.setAttribute('cy', end.y.toFixed(2));
      c.front.setAttribute('d', front);
      c.side.setAttribute('d', side);
    }
  });
  const hand = { x: 27 + x, y: scene.from - 5 + y };
  const rest = limp(hand);
  let row = points(rest);
  let turn = 0;
  let glow = 0;
  const target = hit && scene.agents.findIndex((g) => g.box.dataset.sid === hit.agent);
  if (hit && target >= 0) {
    const ms = now - hit.t;
    const g = scene.agents[target];
    const end = { x: g.x - 2 + g.at.sx, y: g.y + g.at.sy }; // where the box was before the blow moved it
    const { tip, shapes } = strike(hand, end, rest);
    row = mixRow(shapes, ms, (a, b, k) => { const p = points(a); const q = points(b); return p.map((o, i) => ({ x: o.x + (q[i].x - o.x) * k, y: o.y + (q[i].y - o.y) * k })); });
    turn = mixRow(WRIST, ms, (a, b, k) => a + (b - a) * k);
    if (ms > -95 && ms < 95) { // the streak the tip leaves in the air
      glow = 0.32 * (1 - Math.abs(ms + 15) / 110);
      scene.streak.setAttribute('d', `M${n(tip.x)} ${n(tip.y)}Q${n(end.x + 6)} ${n(tip.y - 4)} ${n(end.x)} ${n(end.y)}Q${n(end.x - 8)} ${n(tip.y + 12)} ${n(tip.x)} ${n(tip.y)}Z`);
    }
    if (ms >= 0 && !hit.felt) {
      hit.felt = true;
      if (ms < 250) {
        scene.chains[target].node.animate(RATTLE, { duration: 420 });
      }
    }
  }
  scene.cord.setAttribute('d', ribbon(row));
  scene.braid.setAttribute('d', thread(row));
  scene.streak.setAttribute('opacity', Math.max(0, glow).toFixed(3));
  scene.handle.setAttribute('transform', `translate(${n(x)} ${y.toFixed(2)}) rotate(${n(turn)} 27 ${n(scene.from - 5)})`);
}
function frame() {
  ticking = false;
  scenes = scenes.filter((s) => s.tree.isConnected);
  if (!scenes.length) return;
  const now = Date.now();
  const passed = Math.min(1000, now - last);
  last = now;
  for (const s of scenes) draw(s, now, passed);
  ticking = true;
  requestAnimationFrame(frame);
}

/** Draws the whips of every session on the board. Needs the board to be on the page, as it measures the boxes. */
export function drawWhips(live) {
  live.querySelectorAll('.whip').forEach((w) => w.remove());
  live.querySelectorAll('.box, .branch').forEach((b) => { b.style.translate = ''; b.style.rotate = ''; }); // measured at rest
  scenes = [];
  if (!live.isConnected || document.documentElement.dataset.theme !== 'egypt') return;
  for (const tree of live.querySelectorAll('.tree')) {
    const session = tree.querySelector(':scope > .box.session');
    const boxes = [...tree.querySelectorAll(':scope > .branch > li > .box.agent')];
    if (!session || !boxes.length) continue;
    const o = tree.getBoundingClientRect();
    const s = session.getBoundingClientRect();
    const link = parseFloat(getComputedStyle(tree).getPropertyValue('--link-y')) || 34;
    if (getComputedStyle(tree).flexDirection !== 'row') { fixed(tree, o, chainsBelow(session, session.parentElement.querySelector(':scope > .branch'), o, link)); continue; } // stacked where the board is narrow: chains only
    const agents = boxes.map((b) => {
      const r = b.getBoundingClientRect();
      const x = r.left - s.right;
      const own = b.parentElement.querySelector(':scope > .branch');
      return { box: b, own, below: fixed(tree, o, chainsBelow(b, own, o, link)), x, y: r.top - o.top + link, cx: x + r.width / 2, cy: r.top - o.top + r.height / 2, working: b.classList.contains('working') };
    });
    const from = s.top - o.top + link;
    // Where he can stop: beside each agent, as long as his box stays within the group.
    const room = Math.max(0, o.height - s.height);
    const stops = [...new Set(agents.map((g) => Math.round(Math.min(room, Math.max(0, g.y - from)))))];
    const scene = { tree, box: session, session: session.dataset.sid, agents, stops, busy: agents.some((g) => g.working) };
    const svg = whip(scene, o.height, from);
    svg.style.left = `${s.right - o.left}px`;
    tree.append(svg);
    scenes.push(scene);
  }
  const now = Date.now();
  if (now - last > 1000) last = now;
  for (const s of scenes) draw(s, now, 0); // in place before it is painted
  if (scenes.length && !ticking) { ticking = true; requestAnimationFrame(frame); }
}
