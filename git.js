// Read-only view of a project's repository: the commit graph, one commit, one file's changes.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs';
import path from 'node:path';

const run = promisify(execFile);
// Nothing here may write to the repository or run programs its own configuration names.
const SAFE = ['--no-optional-locks', '--literal-pathspecs', '--no-pager', '-c', 'core.fsmonitor=false', '-c', 'core.quotePath=false', '-c', 'log.showSignature=false'];
const git = async (dir, ...args) => (await run('git', [...SAFE, '-C', dir, ...args], { timeout: 15000, maxBuffer: 64 * 1024 * 1024 })).stdout;
const PLAIN = ['--no-ext-diff', '--no-textconv', '--no-color'];
const LONGEST = 200000; // characters of one file's changes

const top = async (dir) => (await git(dir, 'rev-parse', '--show-toplevel')).replace(/\n$/, '');
const isHash = (v) => typeof v === 'string' && /^[0-9a-f]{40}([0-9a-f]{24})?$/.test(v);

function refsOf(text) {
  return text.split(', ').filter(Boolean).map((r) => {
    const current = r.startsWith('HEAD -> ');
    const full = r.replace(/^HEAD -> |^tag: /, '');
    if (full === 'HEAD') return { name: 'HEAD', kind: 'head', current: true };
    if (full.startsWith('refs/tags/')) return { name: full.slice(10), kind: 'tag' };
    if (full.startsWith('refs/remotes/')) return { name: full.slice(13), kind: 'remote' };
    return { name: full.replace(/^refs\/heads\//, ''), kind: 'branch', current };
  }).filter((r) => !/\/HEAD$/.test(r.name));
}
/** `git status` as [{ path, from, state }], state being added, deleted, renamed, conflict, new or changed. */
async function working(root, ...more) {
  const parts = (await git(root, 'status', '--porcelain', '-z', '--untracked-files=all', ...more)).split('\0');
  const files = [];
  for (let i = 0; i < parts.length; i++) {
    if (parts[i].length < 4) continue;
    const code = parts[i].slice(0, 2);
    const file = { path: parts[i].slice(3), state: code === '!!' ? 'ignored' : code === '??' ? 'new' : /U|AA|DD/.test(code) ? 'conflict' : /D/.test(code) ? 'deleted' : /A/.test(code) ? 'added' : /R/.test(code) ? 'renamed' : 'changed' };
    if (/[RC]/.test(code)) file.from = parts[++i];
    files.push(file);
  }
  return files;
}

/** The newest `limit` commits: of every branch, or only of what is checked out. */
export async function graph(dir, { all, limit }) {
  const root = await top(dir);
  const [head, branch, files] = await Promise.all([
    git(root, 'rev-parse', '--verify', '-q', 'HEAD').then((s) => s.trim(), () => null),
    git(root, 'symbolic-ref', '--short', '-q', 'HEAD').then((s) => s.trim(), () => null),
    working(root),
  ]);
  const from = all ? ['--branches', '--remotes', '--tags', ...(head ? ['HEAD'] : [])] : ['HEAD'];
  const log = head || all ? await git(root, 'log', '--date-order', '--decorate=full', `--max-count=${limit + 1}`, '--format=%H%x1f%P%x1f%an%x1f%ct%x1f%D%x1f%s%x1e', ...from, '--') : '';
  const commits = log.split('\x1e').map((c) => c.trim()).filter(Boolean).map((c) => {
    const [hash, parents, author, at, refs, subject] = c.split('\x1f');
    return { hash, parents: parents.split(' ').filter(Boolean), author, at: Number(at) * 1000, refs: refsOf(refs), subject };
  });
  return { head, branch, changes: files.length, more: commits.length > limit, commits: commits.slice(0, limit) };
}

/** One commit with the files it changed; `working` stands for what is not committed yet. */
export async function commit(dir, hash) {
  const root = await top(dir);
  if (hash === 'working') return { files: await working(root) };
  if (!isHash(hash)) throw new Error('Not a commit');
  const [about, stat] = await Promise.all([
    git(root, 'show', '--no-patch', '--format=%B', hash),
    git(root, 'show', '--format=', '--numstat', '-z', '-M', '--diff-merges=first-parent', ...PLAIN, hash),
  ]);
  const parts = stat.split('\0');
  const files = [];
  for (let i = 0; i < parts.length; i++) {
    const m = parts[i].match(/^\n?(\d+|-)\t(\d+|-)\t([\s\S]*)$/);
    if (!m) continue;
    const file = { added: m[1] === '-' ? null : Number(m[1]), removed: m[2] === '-' ? null : Number(m[2]), path: m[3] };
    if (!file.path) { file.from = parts[++i]; file.path = parts[++i]; } // renamed
    files.push(file);
  }
  return { message: about.trim(), files };
}

/** The files in `dir` that are not as in the last commit, and what git ignores there, with their paths from `dir`. */
export async function states(dir) {
  const [root, inside] = await Promise.all([top(dir), git(dir, 'rev-parse', '--show-prefix').then((s) => s.replace(/\n$/, ''))]);
  const files = (await working(root, '--ignored=matching')).filter((f) => f.path.startsWith(inside));
  return { files: files.map(({ path: file, state }) => ({ path: file.slice(inside.length), state })) };
}

/** What is not committed yet in one file, given its path from `dir`. */
export async function changesHere(dir, file) {
  if (typeof file !== 'string' || !file) throw new Error('No file given');
  const inside = (await git(dir, 'rev-parse', '--show-prefix')).replace(/\n$/, '');
  return changes(dir, 'working', inside + file);
}

/** What one file's changes were, as a diff. */
export async function changes(dir, hash, file, from) {
  const root = await top(dir);
  if (typeof file !== 'string' || !file) throw new Error('No file given');
  const paths = from ? [from, file] : [file];
  let text;
  if (hash === 'working') {
    if (!(await working(root)).some((f) => f.path === file)) return { text: 'Nothing left to show: this file has no uncommitted changes.' };
    const head = await git(root, 'rev-parse', '--verify', '-q', 'HEAD').catch(() => null);
    text = head ? await git(root, 'diff', '-M', ...PLAIN, 'HEAD', '--', ...paths) : '';
    if (!text) text = newFile(root, file);
  } else {
    if (!isHash(hash)) throw new Error('Not a commit');
    text = await git(root, 'show', '--format=', '-M', '--diff-merges=first-parent', ...PLAIN, hash, '--', ...paths);
  }
  const start = text.search(/^@@/m); // the lines before say what the list already shows
  if (start > 0) text = text.slice(start);
  return { text: text.length > LONGEST ? `${text.slice(0, LONGEST)}\n[The rest is not shown]` : text.replace(/\n$/, '') || 'No changes to the text.' };
}
function newFile(root, file) {
  const full = path.join(root, file);
  const info = fs.lstatSync(full, { throwIfNoEntry: false });
  if (!info?.isFile()) return ''; // links are not followed
  if (info.size > LONGEST * 4) return 'A new file, too large to show.';
  const body = fs.readFileSync(full);
  if (body.subarray(0, 8000).includes(0)) return 'A new binary file.';
  return body.toString('utf8').replace(/\n$/, '').split('\n').map((l) => `+${l}`).join('\n');
}

/** The commit `branch` is at on the remote, or else here. Null when there is none. */
export async function tipOf(dir, branch) {
  if (!/^\w[\w./-]*$/.test(branch)) return null;
  for (const ref of [`refs/remotes/origin/${branch}`, `refs/heads/${branch}`]) {
    const hash = await git(dir, 'rev-parse', '--verify', '-q', `${ref}^{commit}`).then((s) => s.trim(), () => '');
    if (isHash(hash)) return hash;
  }
  return null;
}
/** A file in a commit, its path from `dir`. Empty when it is not there. */
export const textAt = (dir, hash, file) => git(dir, 'show', ...PLAIN, `${hash}:./${file}`).catch(() => '');
/** The lines that start with `start` in some folders of a commit, as [file, line]. */
export async function linesAt(dir, hash, start, ...folders) {
  const out = await git(dir, 'grep', '-z', '-I', '-E', '--no-color', '--no-textconv', '-e', `^${start}`, hash, '--', ...folders).catch(() => ''); // it fails when nothing is found
  return out.split('\n').filter(Boolean).map((l) => l.slice(hash.length + 1).split('\0'));
}
