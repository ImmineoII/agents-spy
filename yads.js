// Reads how far a run of YADS (its skill /yads:implements) is: the batches, and the features in each.
// YADS keeps this in <project>/.project/worktrees, in Markdown: implement.claim while a run has the project, run-*.md for a run of
// several batches, batch-*.md for one batch, ahead-*.md for a feature built before its turn. Only read, never written.
import fs from 'node:fs';
import path from 'node:path';
import { linesAt, textAt, tipOf } from './git.js';
import { readLines } from './tokens.js';

const BIGGEST = 512 * 1024;
const idsIn = (s) => String(s ?? '').match(/\bF\d{1,6}\b/g) || [];
const cut = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

const files = new Map(); // file -> { mtimeMs, size, value }
function parsed(file, parse) {
  let stat;
  try { stat = fs.lstatSync(file); } catch { files.delete(file); return null; }
  if (!stat.isFile() || stat.size > BIGGEST) return null;
  const hit = files.get(file);
  if (hit?.mtimeMs === stat.mtimeMs && hit.size === stat.size) return hit.value;
  let value = null;
  try { value = parse(fs.readFileSync(file, 'utf8')); } catch {}
  if (hit && (!value || value.empty)) return hit.value; // being written: what it said before, and read again next time
  if (value) files.set(file, { mtimeMs: stat.mtimeMs, size: stat.size, value });
  return value;
}
/** The first word of a state, as "waiting" in "waiting (F399 built ahead)". Two words where YADS has two. */
const word = (s) => (/^\W*(left out|not built|[a-z-]+)/i.exec(s || '')?.[1] || '').toLowerCase();
const field = (t, name) => new RegExp(`^- ${name}: *(.*)$`, 'm').exec(t)?.[1] || '';
/** The rows of the first table that has these columns, as objects with the names of the columns in small letters. */
function table(t, ...columns) {
  let head = null;
  const rows = [];
  for (const line of t.split('\n')) {
    if (!line.trim().startsWith('|')) { if (head) break; continue; }
    const cells = line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim());
    if (!head) { const names = cells.map((c) => c.toLowerCase()); if (columns.every((c) => names.includes(c))) head = names; continue; }
    if (!/^[-: ]*$/.test(cells[0])) rows.push(Object.fromEntries(head.map((name, i) => [name, cells[i] || ''])));
  }
  return rows;
}
/** The batches in the text of a claim: "F1 F2 in .project/worktrees/batch-F1-F2, then F3". */
const groupsIn = (on) => on.split(/, then /).map((g) => idsIn(g.replace(/\.project\/\S*/g, ''))).filter((g) => g.length);
const readClaim = (t) => {
  const on = /^on: (.*)$/m.exec(t)?.[1] || '';
  return { empty: !on, ids: groupsIn(on).flat(), groups: groupsIn(on), run: /worktrees\/(run-F\d+)/.exec(on)?.[1], started: Date.parse(/^started: (.*)$/m.exec(t)?.[1]) || 0, step: cut(/^last step: (.*?)(?: \([\dTZ:.-]+\))?$/m.exec(t)?.[1], 120) };
};
const readRun = (t) => { const groups = table(t, 'group', 'ids', 'state').map((r) => ({ name: cut(r.group, 80), ids: idsIn(r.ids), state: word(r.state) })); return { empty: !groups.length, state: word(field(t, 'state')), groups }; };
const readBatch = (t) => { const features = table(t, 'feature', 'state').flatMap((r) => { const [id] = idsIn(r.feature); return id ? [{ id, state: word(r.state) }] : []; }); return { empty: !features.length, state: word(field(t, 'state')), features }; };
const readAhead = (t) => ({ state: word(field(t, 'state')) });
const readBacklog = (t) => new Map(table(t, 'id', 'title').map((r) => [r.id, { title: cut(r.title, 300), state: word(r.status), blocked: word(r.status) === 'blocked', slug: /\/F\d+-([\w-]+)/.exec(r.folder || '')?.[1], depends: idsIn(r.depends), project: cut(r.project, 200) }]));

// ---------- whose run it is ----------
// The claim does not name its session, but that session is the one that ran YADS's script for it, as its transcript shows.
const COMMAND = /main-checkout\.sh["']?\s+(claim|step|release)\s+implement\b([^\n]*)/g;
const seen = new Map(); // transcript -> { offset, runs: [{ last: 'claim', 'step' or 'release', at, ids, groups }] }
function runsIn(file) {
  let size;
  try { ({ size } = fs.statSync(file)); } catch { return []; }
  let r = seen.get(file);
  if (!r || size < r.offset) seen.set(file, r = { offset: 0, runs: [] });
  if (size > r.offset) {
    r.offset = readLines(file, r.offset, size, (line) => {
      if (!line.includes('main-checkout.sh') || !line.includes('"type":"assistant"')) return;
      let j;
      try { j = JSON.parse(line); } catch { return; }
      if (j.type !== 'assistant' || !Array.isArray(j.message?.content)) return;
      for (const c of j.message.content) {
        if (c.type !== 'tool_use' || typeof c.input?.command !== 'string') continue;
        for (const [, verb, rest] of c.input.command.matchAll(COMMAND)) {
          if (verb === 'claim' || !r.runs.length) r.runs.push({ ids: new Set(), groups: verb === 'claim' ? groupsIn(rest) : [] });
          const run = r.runs.at(-1);
          if (verb !== 'release') for (const id of idsIn(rest.replace(/\.project\/\S*/g, ''))) run.ids.add(id);
          Object.assign(run, { last: verb, at: Date.parse(j.timestamp) || 0 });
        }
      }
    });
  }
  return r.runs;
}

// ---------- the run ----------
// Every state of YADS as one of three. What is stuck or left out waits for somebody, and its own word says why.
const DONE = new Set(['joined', 'delivered', 'merged', 'done']);
const ONGOING = new Set(['building', 'built', 'joining', 'testing', 'tested', 'review', 'delivering', 'fixing']);
const kind = (state) => (DONE.has(state) ? 'done' : ONGOING.has(state) ? 'ongoing' : 'waiting');

function nameOf(id, dir, places) {
  const known = backlog(dir, id);
  const slug = known?.slug || places.map((name) => (name.startsWith(`${id}-`) ? name.slice(id.length + 1) : '')).find(Boolean) || '';
  const name = cut(slug.replace(/-/g, ' '), 60);
  return { name: name && name[0].toUpperCase() + name.slice(1), title: known?.title || '' };
}
const backlog = (dir, id) => bases.get(dir)?.value?.active.get(id) || bases.get(dir)?.value?.done.get(id) || ['backlog.md', 'backlog-done.md'].map((f) => parsed(path.join(dir, '.project', 'features', f), readBacklog)?.get(id)).find(Boolean);

// ---------- what is merged ----------
// A run borrows the main checkout and puts other commits in it for its tests, so its files say one thing now and another a minute
// later. What is merged is read from the integration branch instead, as YADS's own roadmap.sh does.
const bases = new Map(); // project -> { at, hash, value: { active, done, roadmap, items } or null, busy }
/** Looks where the integration branch is now, at most every 2 s, and reads the records there when it has moved. */
function refresh(dir) {
  let b = bases.get(dir);
  if (!b) bases.set(dir, b = { at: 0, hash: null, value: null, busy: null });
  if (b.busy || Date.now() - b.at < 2000) return b.busy;
  const look = async () => {
    const branch = parsed(path.join(dir, '.project', 'facts', 'git-flow.md'), (t) => ({ name: /^integration-branch: *(\S+)/m.exec(t)?.[1] || '' }))?.name;
    const hash = branch ? await tipOf(dir, branch) : null;
    if (hash === b.hash) return;
    let value = null;
    if (hash) {
      const at = '.project/features';
      const [active, done, roadmap, links] = await Promise.all([textAt(dir, hash, `${at}/backlog.md`), textAt(dir, hash, `${at}/backlog-done.md`), textAt(dir, hash, `${at}/roadmap.md`), linesAt(dir, hash, '- *roadmap:', `${at}/active`, `${at}/done`)]);
      const items = new Map(links.flatMap(([file, line]) => { const id = /\/(F\d+)-[^/]*\/spec\.md$/.exec(file)?.[1]; return id ? [[id, readItems(line)]] : []; }));
      if (active || done) value = { active: readBacklog(active), done: readBacklog(done), roadmap: readRoadmap(roadmap), items };
    }
    Object.assign(b, { hash, value });
  };
  b.busy = look().finally(() => { b.at = Date.now(); b.busy = null; });
  return b.busy;
}

// What a feature in a run is, for somebody who looks at the whole backlog: only what is merged is done.
const STOPPED = new Set(['', 'planned', 'waiting', 'left out', 'not built', 'held']);
function inRun(word) {
  if (word === 'stuck') return { state: 'blocked', word };
  if (STOPPED.has(word)) return { state: 'waiting', word: word === 'held' ? 'on hold' : word };
  return { state: 'ongoing', word: ['delivered', 'merged', 'done'].includes(word) ? 'waits for the merge' : word };
}

/**
 * The features of a project: { active, done, taken, words }, or null without YADS. `active` and `done` are Maps from id to its row,
 * `taken` has the ids a run has picked up, whatever became of them there, and `words` the state of each in its run.
 * An approved spec waits on the spec branch, in a worktree of its own, until it is built, so that backlog counts too.
 * The features of a run count until they are done on the integration branch. Without one, until the records of the run say merged or are
 * gone, as its branch, which may be the one checked out, has them as done already.
 */
function featuresOf(dir) {
  const home = path.join(dir, '.project', 'worktrees');
  const read = (at, file) => parsed(path.join(at, '.project', 'features', file), readBacklog);
  const spec = read(path.join(home, 'spec'), 'backlog.md');
  const base = bases.get(dir)?.value;
  const own = base?.active || read(dir, 'backlog.md');
  if (!spec && !own) return null;
  const over = base?.done || read(dir, 'backlog-done.md') || new Map(); // the spec branch may still have the row of one that is long done
  const active = new Map([...(spec || []), ...(own || [])].filter(([id]) => /^F\d+$/.test(id) && !over.has(id))); // the project's own row wins
  const done = new Map([...over].filter(([id]) => /^F\d+$/.test(id)));
  for (const [id, row] of active) if (row.state === 'done') { active.delete(id); done.set(id, row); }
  for (const [id, row] of active) if (row.state === 'draft' && spec?.has(id)) active.set(id, spec.get(id)); // a draft is finished on the spec branch

  let places = [];
  try { places = fs.readdirSync(home); } catch {} // nothing was ever built
  const records = (start, parse) => places.filter((f) => f.startsWith(start) && /^[a-z]+(-F\d+)+\.md$/.test(f)).map((f) => ({ id: idsIn(f)[0], ...parsed(path.join(home, f), parse) })).filter((r) => r.state !== undefined);
  const runs = records('run-', readRun).map((r) => ({ state: r.state, groups: r.groups, ids: r.groups.flatMap((g) => g.ids) }));
  const merged = new Set(runs.filter((r) => r.state === 'merged').flatMap((r) => r.ids));
  const batches = records('batch-', readBatch).map((b) => ({ state: b.state, features: b.features.filter((f) => !merged.has(f.id)) })).filter((b) => b.state !== 'merged');
  const claim = places.includes('implement.claim') ? parsed(path.join(home, 'implement.claim'), readClaim) : null;
  const taken = new Set([...(claim?.ids || []), ...runs.filter((r) => r.state !== 'merged').flatMap((r) => r.ids), ...batches.flatMap((b) => b.features.map((f) => f.id))]);
  // A feature built on its own has no record, only its state and its worktree.
  for (const [id, row] of active) if (row.state === 'in-progress' || places.some((name) => name.startsWith(`${id}-`))) taken.add(id);
  if (base) for (const id of done.keys()) taken.delete(id);

  // The most general word first: what the claim says, then the run, the batch, and the feature itself.
  const words = new Map((claim?.groups || []).flatMap((ids, i) => ids.map((id) => [id, i ? 'waiting' : 'building'])));
  for (const r of runs) if (r.state !== 'merged') for (const g of r.groups) for (const id of g.ids) words.set(id, r.state === 'held' && !DONE.has(g.state) ? 'held' : g.state);
  for (const b of batches) for (const f of b.features) words.set(f.id, b.state === 'held' && ONGOING.has(f.state) ? 'held' : f.state);
  for (const a of records('ahead-', readAhead)) if (a.state && ['planned', 'waiting'].includes(words.get(a.id) ?? 'planned')) words.set(a.id, a.state === 'waiting' ? a.state : `${a.state} ahead`);
  // One built on its own has no record: the backlog in its worktree says how far it is.
  for (const id of taken) {
    if (words.has(id) && !claim?.ids.includes(id)) continue;
    const place = places.find((name) => name.startsWith(`${id}-`));
    if (!place || runs.some((r) => r.ids.includes(id)) || batches.some((b) => b.features.some((f) => f.id === id))) continue;
    const there = path.join(home, place);
    const state = read(there, 'backlog-done.md')?.has(id) ? 'done' : read(there, 'backlog.md')?.get(id)?.state;
    if (state === 'done') words.set(id, 'done');
    else if (state === 'blocked') words.set(id, 'stuck');
    else if (!words.has(id)) words.set(id, state === 'in-progress' ? 'in progress' : 'held'); // a worktree that no run works in
  }
  return { active, done, taken, words };
}
/** How many features are in the backlog, and how many of those a run has picked up: { taken, total }. Null without YADS. */
export async function backlogOf(dir) {
  await refresh(dir);
  const all = featuresOf(dir);
  return all && { taken: all.taken.size, total: new Set([...all.active.keys(), ...all.taken]).size };
}

// ---------- the overview: milestones and features ----------
/** The roadmap of /yads:milestone: { goal, golive, unread, milestones: [{ id, title, outcome, exits: [{ text, met }], items }] }. */
function readRoadmap(t) {
  const out = { goal: cut(/^Goal: *(.*)$/m.exec(t)?.[1], 600), golive: /^Go-live:\s*(M\d+)/m.exec(t)?.[1] || '', unread: 0, milestones: [] };
  const known = new Set();
  let now = null;
  for (const line of t.split(/\r?\n/)) {
    const head = /^## +(.*)$/.exec(line)?.[1].trim();
    if (head !== undefined) {
      const m = /^(M\d+)\b\W*(.*)$/.exec(head);
      now = m || /^later$/i.test(head) ? { id: m ? m[1] : 'Later', title: cut(m?.[2], 300), outcome: '', exits: [], items: [] } : null;
      if (now) out.milestones.push(now);
      continue;
    }
    const exit = /^- \[([ xX])\] *(.*)$/.exec(line);
    if (exit) { now?.exits.push({ text: cut(exit[2], 600), met: exit[1] !== ' ' }); continue; }
    const outcome = /^Outcome: *(.*)$/.exec(line);
    if (outcome) { if (now) now.outcome = cut(outcome[1], 600); continue; }
    if (!line.trim().startsWith('|')) continue;
    const cells = line.trim().replace(/^\||(?<!\\)\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
    if (/^item$/i.test(cells[0]) || /^:?-+:?$/.test(cells[0])) continue;
    const [id, what, type, state, features, note] = cells;
    const good = now && cells.length === 6 && /^R\d+$/.test(id) && !known.has(id) && what && /^(feature|activity)$/i.test(type) && /^(open|blocked|done|dropped)$/i.test(state);
    if (!good) { out.unread++; continue; }
    known.add(id);
    now.items.push({ id, what: cut(what, 400), type: type.toLowerCase(), state: state.toLowerCase(), features: idsIn(features), note: cut(note, 400) });
  }
  return { empty: !out.milestones.length, ...out };
}
/** The items of the roadmap a spec says it belongs to: "- roadmap: R4". */
const readItems = (t) => /^- *roadmap:([^(\n]*)/m.exec(t)?.[1].toUpperCase().match(/\bR\d+\b/g) || [];

/** The folders of all features, as a Map from id to where it is, the newest word on it last: the spec branch, then the project, then finished. */
function foldersOf(dir) {
  const out = new Map();
  for (const root of [path.join(dir, '.project', 'worktrees', 'spec', '.project', 'features', 'active'), path.join(dir, '.project', 'features', 'active'), path.join(dir, '.project', 'features', 'done')]) {
    let names = [];
    try { names = fs.readdirSync(root, { withFileTypes: true }); } catch {}
    for (const f of names) {
      const id = f.isDirectory() && /^(F\d+)-/.exec(f.name)?.[1];
      if (!id) continue;
      if (!root.endsWith('done') && out.has(id)) continue; // a draft is finished on the spec branch
      out.set(id, path.join(root, f.name));
    }
  }
  return out;
}

/**
 * What the roadmap says about an item together with its features. It differs from YADS's own roadmap.sh in two things: an item is done
 * once all its features are, without waiting for somebody to close it, and it is only blocked when none of its open features can go on.
 */
function progress(item, byId) {
  const mine = item.features.map((id) => byId.get(id)).filter(Boolean);
  const closed = mine.filter((f) => f.state === 'done').length;
  const say = (state, word) => ({ ...item, features: mine.map((f) => f.id), state, word });
  if (item.state === 'dropped') return say('dropped', 'Dropped');
  if (item.state === 'done') return say('done', closed < mine.length ? 'Done, with features still open' : 'Done');
  if (item.state === 'blocked') return say('blocked', 'Blocked');
  if (item.type === 'activity') return say('waiting', 'Open');
  if (!mine.length) return say('waiting', 'No feature yet');
  if (closed === mine.length) return say('done', 'Done');
  const count = `${closed} of ${mine.length} ${mine.length === 1 ? 'feature' : 'features'} done`;
  const stuck = mine.filter((f) => f.state === 'blocked').length;
  if (stuck === mine.length - closed) return say('blocked', `Blocked, ${count}`);
  return say(closed || mine.some((f) => f.state === 'ongoing') ? 'ongoing' : 'waiting', stuck ? `${count}, ${stuck} blocked` : count);
}

/**
 * The plan and the features of a project: { roadmap, features }, or null without YADS. `roadmap` is null when there is none.
 * A feature is { id, title, project, depends, items, state, word }, its state one of ongoing, blocked, waiting, draft and done.
 */
export async function overviewOf(dir) {
  await refresh(dir);
  const base = bases.get(dir)?.value;
  const all = featuresOf(dir);
  // A change to the plan waits in a worktree of its own until it is merged.
  const written = (at) => parsed(path.join(at, '.project', 'features', 'roadmap.md'), readRoadmap);
  const plan = [written(path.join(dir, '.project', 'worktrees', 'roadmap')), base?.roadmap, written(dir)].find((r) => r && !r.empty);
  if (!all && !plan) return null;
  const { active, done, taken, words } = all || { active: new Map(), done: new Map(), taken: new Set(), words: new Map() };
  const folders = plan ? foldersOf(dir) : new Map();
  const number = (id) => Number(id.slice(1));
  const features = [...new Set([...taken, ...active.keys(), ...done.keys()])].sort((a, b) => number(a) - number(b)).map((id) => {
    const row = active.get(id) || done.get(id);
    const { state, word } = row?.state === 'blocked' ? { state: 'blocked', word: '' } : taken.has(id) ? inRun(words.get(id) ?? 'in progress') : { state: done.has(id) ? 'done' : row?.state === 'draft' ? 'draft' : 'waiting', word: '' };
    const items = base?.items.get(id) || (folders.has(id) ? parsed(path.join(folders.get(id), 'spec.md'), readItems) : []) || [];
    return { id, title: row?.title || '', project: row?.project || '', depends: (row?.depends || []).filter((d) => d !== id), items, state, word };
  });
  if (!plan) return { roadmap: null, features };

  const byId = new Map(features.map((f) => [f.id, f]));
  const milestones = plan.milestones.map((m) => {
    const items = m.items.map((item) => progress({ ...item, features: [...new Set([...item.features, ...features.filter((f) => f.items.includes(item.id)).map((f) => f.id)])] }, byId));
    const counted = items.filter((i) => i.state !== 'dropped');
    return { ...m, items, golive: m.id === plan.golive, reached: m.id !== 'Later' && counted.length + m.exits.length > 0 && counted.every((i) => i.state === 'done') && m.exits.every((e) => e.met) };
  });
  for (const m of milestones) for (const item of m.items) for (const id of item.features) { const f = byId.get(id); if (!f.items.includes(item.id)) f.items = [...f.items, item.id]; }
  return { roadmap: { goal: plan.goal, unread: plan.unread, milestones }, features };
}

/** What is written about one feature: { sections: [{ title, text }] }, the parts of its spec and, once it is built, its result. Text is Markdown. */
export function featureOf(dir, id) {
  const folder = /^F\d{1,6}$/.test(id) && foldersOf(dir).get(id);
  if (!folder) return { sections: [] };
  const read = (name) => {
    const file = path.join(folder, name);
    try {
      const stat = fs.lstatSync(file);
      if (!stat.isFile() || stat.size > BIGGEST) return '';
      const inside = path.relative(fs.realpathSync(dir), fs.realpathSync(file)); // never outside the project, also through a link
      return inside.startsWith('..') || path.isAbsolute(inside) ? '' : fs.readFileSync(file, 'utf8').replace(/\r/g, '');
    } catch { return ''; }
  };
  const sections = [];
  let fence = false;
  for (const line of read('spec.md').split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    const title = !fence && /^## +(.+)$/.exec(line)?.[1];
    if (title) sections.push({ title: cut(title, 120), text: '' });
    else if (sections.length) sections.at(-1).text += `${line}\n`; // above the first are its title and what the backlog says too
  }
  const result = read('result.md').replace(/^# .*\n/, '');
  if (result.trim()) sections.push({ title: 'Result', text: result });
  return { sections: sections.filter((s) => s.text.trim()) };
}

/**
 * The runs of these sessions, as a Map from session to [{ key, step, batches: [{ name, state, word, features: [{ id, name, title, state, word }] }] }].
 * `sessions` are those of one project: [{ key, transcripts }]. A run is here until it is merged. YADS releases its claim long before
 * that, when the pull request opens, but it keeps the records, or the worktree of a single feature, until its clean-up after the merge.
 */
export function implementing(dir, sessions) {
  const out = new Map();
  const home = path.join(dir, '.project', 'worktrees');
  let places;
  try { places = fs.readdirSync(home); } catch { return out; } // no YADS here, or it has never built anything
  const claim = places.includes('implement.claim') ? parsed(path.join(home, 'implement.claim'), readClaim) : null;
  const records = (start, parse) => places.filter((f) => f.startsWith(start) && /^[a-z]+(-F\d+)+\.md$/.test(f)).slice(0, 60)
    .flatMap((f) => { const value = parsed(path.join(home, f), parse); return value ? [{ file: f.slice(0, -3), ids: idsIn(f), ...value }] : []; });
  const runs = records('run-', readRun);
  const batches = records('batch-', readBatch);
  const ahead = new Map(records('ahead-', readAhead).map((a) => [a.ids[0], a.state]));

  const doers = sessions.flatMap((s) => s.transcripts.flatMap((file) => runsIn(file).map((r) => ({ key: s.key, ...r })))).sort((a, b) => b.at - a.at);
  const holder = claim && doers.find((d) => d.last !== 'release' && d.at >= claim.started - 2 * 60000); // a moment before: the command writes the claim
  const taken = new Set(); // features already shown: a run that another session went on with belongs to that one
  for (const doer of holder ? [holder, ...doers.filter((d) => d !== holder)] : doers) {
    const mine = doer === holder ? new Set(claim.ids) : doer.ids;
    const has = (ids) => ids.some((id) => mine.has(id));
    const run = (doer === holder && runs.find((r) => r.file === claim.run)) || runs.find((r) => r.state !== 'merged' && r.groups.some((g) => has(g.ids)));
    let groups = run?.groups;
    if (!groups && doer === holder) groups = claim.groups.map((ids) => ({ ids }));
    if (!groups) groups = batches.filter((b) => !['merged', 'joined'].includes(b.state) && has(b.ids)).map((b) => ({ ids: b.ids }));
    if (!groups.length && mine.size === 1) { // a single feature has no record, only its worktree
      const [id] = mine;
      const there = (list) => list.some((name) => name.startsWith(`${id}-`));
      let archived = [];
      try { archived = fs.readdirSync(path.join(dir, '.project', 'features', 'done')); } catch {}
      if (there(places) && !there(archived) && !backlog(dir, id)?.blocked) groups = [{ ids: [id] }];
    }
    const ids = groups.flatMap((g) => g.ids);
    if (!ids.length || ids.some((id) => taken.has(id))) continue;
    for (const id of ids) taken.add(id);
    const states = [run?.state, ...batches.filter((b) => has(b.ids)).map((b) => b.state)];
    if (!out.has(doer.key)) out.set(doer.key, []);
    out.get(doer.key).push({
      key: [...ids].sort((a, b) => a.slice(1) - b.slice(1))[0],
      step: doer === holder ? claim.step : states.includes('held') ? 'On hold' : 'Waiting for CI and the merge',
      batches: groups.slice(0, 20).map((g, i) => {
        const record = batches.find((b) => b.ids.length === g.ids.length && g.ids.every((id) => b.ids.includes(id))) || batches.find((b) => g.ids.some((id) => b.features.some((f) => f.id === id)));
        const state = g.state || record?.state || (i ? 'waiting' : 'building');
        return {
          name: g.name || '', state: kind(state), word: state,
          features: g.ids.slice(0, 30).map((id) => {
            const own = record?.features.find((f) => f.id === id)?.state;
            const early = ahead.get(id);
            const now = own && !(own === 'planned' && early) ? own : kind(state) === 'done' ? state : early ? (early === 'waiting' ? early : `${early} ahead`) : g.ids.length === 1 ? state : 'waiting';
            return { id, ...nameOf(id, dir, places), state: kind(now.replace(' ahead', '')), word: now };
          }),
        };
      }),
    });
  }
  return out;
}
