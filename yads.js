// Reads how far a run of YADS (its skill /yads:implements) is: the batches, and the features in each.
// YADS keeps this in <project>/.project/worktrees, in Markdown: implement.claim while a run has the project, run-*.md for a run of
// several batches, batch-*.md for one batch, ahead-*.md for a feature built before its turn. Only read, never written.
import fs from 'node:fs';
import path from 'node:path';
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
const readBacklog = (t) => new Map(table(t, 'id', 'title').map((r) => [r.id, { title: cut(r.title, 300), state: word(r.status), blocked: word(r.status) === 'blocked', slug: /\/F\d+-([\w-]+)/.exec(r.folder || '')?.[1] }]));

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
const backlog = (dir, id) => ['backlog.md', 'backlog-done.md'].map((f) => parsed(path.join(dir, '.project', 'features', f), readBacklog)?.get(id)).find(Boolean);

/**
 * How many features are in the backlog, and how many of those a run has picked up, whatever became of them there: { taken, total }.
 * Null without YADS. An approved spec waits on the spec branch, in a worktree of its own, until it is built, so that backlog counts too.
 * The features of a run count until it is merged, also when its branch, which may be the one checked out, has them as done already.
 */
export function backlogOf(dir) {
  const home = path.join(dir, '.project', 'worktrees');
  const read = (at, file) => parsed(path.join(at, '.project', 'features', file), readBacklog);
  const lists = [read(path.join(home, 'spec'), 'backlog.md'), read(dir, 'backlog.md')].filter(Boolean); // the project's own row wins
  if (!lists.length) return null;
  const over = read(dir, 'backlog-done.md') || new Map(); // the spec branch may still have the row of one that is long done
  const active = new Map(lists.flatMap((l) => [...l]).filter(([id]) => /^F\d+$/.test(id) && !over.has(id)));
  for (const [id, row] of active) if (row.state === 'done') active.delete(id);

  let places = [];
  try { places = fs.readdirSync(home); } catch {} // nothing was ever built
  const records = (start, parse) => places.filter((f) => f.startsWith(start) && /^[a-z]+(-F\d+)+\.md$/.test(f)).map((f) => parsed(path.join(home, f), parse)).filter(Boolean);
  const runs = records('run-', readRun).map((r) => ({ state: r.state, ids: r.groups.flatMap((g) => g.ids) }));
  const merged = new Set(runs.filter((r) => r.state === 'merged').flatMap((r) => r.ids));
  const batches = records('batch-', readBatch).map((b) => ({ state: b.state, ids: b.features.map((f) => f.id).filter((id) => !merged.has(id)) }));
  const claim = places.includes('implement.claim') ? parsed(path.join(home, 'implement.claim'), readClaim) : null;
  const taken = new Set([...(claim?.ids || []), ...[...runs, ...batches].filter((r) => r.state !== 'merged').flatMap((r) => r.ids)]);
  // A feature built on its own has no record, only its state and its worktree.
  for (const [id, row] of active) if (row.state === 'in-progress' || places.some((name) => name.startsWith(`${id}-`))) taken.add(id);
  return { taken: taken.size, total: new Set([...active.keys(), ...taken]).size };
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
