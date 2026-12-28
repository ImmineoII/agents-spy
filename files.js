// What is in a project's folder, one folder at a time, and what is in one file. It can also make an empty file
// or folder, and changes nothing that is already there.
import fs from 'node:fs';
import path from 'node:path';
import { iconFor } from './icons.js';

const MOST = 2000; // entries of one folder
const problem = (status, message) => Object.assign(new Error(message), { status });

/** The real place of a file or folder inside `root`, from its path there. Refuses anything outside, also when a link leads there. */
async function placeOf(root, rel) {
  if (typeof rel !== 'string' || rel.includes('\0') || path.isAbsolute(rel) || rel.split(/[\\/]/).includes('..')) throw problem(400, 'That is not a folder of this project');
  const top = await fs.promises.realpath(root);
  const dir = await fs.promises.realpath(path.join(top, rel));
  const inside = path.relative(top, dir);
  if (inside === '..' || inside.startsWith(`..${path.sep}`) || path.isAbsolute(inside)) throw problem(403, 'This folder is outside the project');
  return { dir, inside };
}

/** The entries of a folder inside `root`, folders first. `rel` is its path from there, '' for the root itself. */
export async function listFolder(root, rel = '') {
  let dir;
  let entries;
  try {
    ({ dir } = await placeOf(root, rel));
    entries = await fs.promises.readdir(dir, { withFileTypes: true });
  } catch (e) {
    if (e.status) throw e;
    throw e.code === 'ENOENT' ? problem(404, 'This folder no longer exists') : problem(403, 'This folder cannot be read');
  }
  const found = entries.filter((d) => d.name !== '.git').map((d) => ({ name: d.name, folder: d.isDirectory(), link: d.isSymbolicLink() }))
    .sort((a, b) => b.folder - a.folder || a.name.localeCompare(b.name, 'en', { numeric: true }));
  const parent = rel ? path.basename(dir) : '';
  const list = await Promise.all(found.slice(0, MOST).map(async ({ name, folder, link }) => {
    const icons = iconFor(name, folder, parent);
    if (folder) return { name, folder, ...icons };
    if (link) return { name, link, ...icons }; // not followed
    return { name, ...icons, size: await fs.promises.lstat(path.join(dir, name)).then((s) => s.size, () => null) };
  }));
  return { entries: list, more: found.length - list.length };
}

const BIGGEST = 1024 * 1024; // of a text
const PICTURES = { png: 'png', jpg: 'jpeg', jpeg: 'jpeg', gif: 'gif', webp: 'webp', avif: 'avif', bmp: 'bmp', ico: 'x-icon' };
/** What is in a file: { text }, { image: as a data address } or { note: why it cannot be shown }. */
export async function readFile(root, rel) {
  let file;
  try {
    const { dir: full, inside } = await placeOf(root, rel);
    if (inside.split(path.sep).some((x) => x.toLowerCase() === '.git')) throw problem(403, 'What is in the .git folder is not shown');
    // Without waiting: a pipe would never answer. What was opened is what is checked and read.
    file = await fs.promises.open(full, fs.constants.O_RDONLY | (fs.constants.O_NONBLOCK ?? 0) | (fs.constants.O_NOFOLLOW ?? 0));
    const info = await file.stat();
    if (info.isDirectory()) return { note: 'This is a folder' };
    if (!info.isFile()) return { note: 'This is not a regular file' };
    const picture = PICTURES[path.extname(full).slice(1).toLowerCase()];
    if (info.size > (picture ? 8 : 1) * BIGGEST) return { note: `This ${picture ? 'picture' : 'file'} is too large to show here` };
    const body = await file.readFile();
    if (picture) return body.length ? { image: `data:image/${picture};base64,${body.toString('base64')}` } : { text: '' };
    if (body[0] === 0xff && body[1] === 0xfe) return { text: body.toString('utf16le', 2).replace(/\r\n?/g, '\n') };
    if (body.subarray(0, 8000).includes(0)) return { note: 'This is not a text file, so it cannot be shown' };
    return { text: body.toString('utf8').replace(/^\ufeff/, '').replace(/\r\n?/g, '\n') };
  } catch (e) {
    if (e.status) throw e;
    throw ['ENOENT', 'ENOTDIR'].includes(e.code) ? problem(404, 'This file no longer exists') : problem(403, 'This file cannot be read');
  } finally { await file?.close(); }
}

const WHY = { EEXIST: [409, 'There is already something with this name here'], ENOENT: [404, 'This folder no longer exists'], ENOTDIR: [404, 'This folder no longer exists'], ENAMETOOLONG: [400, 'This name is too long'], ENOSPC: [507, 'The disk is full'] };
/** Makes an empty file or folder in the folder `rel`. It never replaces anything. */
export async function create(root, { path: rel = '', name, folder }) {
  if (typeof name !== 'string' || !name.trim()) throw problem(400, 'Give it a name');
  if (/[\\/\x00-\x1f\x7f]/.test(name)) throw problem(400, 'A name cannot have slashes or line breaks');
  if (['.', '..'].includes(name)) throw problem(400, 'This name cannot be used');
  try {
    const { dir, inside } = await placeOf(root, rel);
    if ([...inside.split(path.sep), name].some((x) => x.toLowerCase() === '.git')) throw problem(403, 'Nothing can be made in the .git folder');
    const full = path.join(dir, name);
    if (folder === true) await fs.promises.mkdir(full); else await fs.promises.writeFile(full, '', { flag: 'wx' });
  } catch (e) {
    if (e.status) throw e;
    throw problem(...(WHY[e.code] ?? [403, 'You cannot make anything in this folder']));
  }
  return {};
}
