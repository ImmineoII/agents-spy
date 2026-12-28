// Adds up the tokens recorded in a Claude transcript, reading only what was added since last time.
import fs from 'node:fs';

const CHUNK = 4 * 1024 * 1024;
const counts = new Map(); // file -> { offset, replies, total }
const FIELDS = { input: 'input_tokens', cacheWrite: 'cache_creation_input_tokens', cacheRead: 'cache_read_input_tokens', output: 'output_tokens' };
export const noTokens = () => ({ input: 0, cacheWrite: 0, cacheRead: 0, output: 0 });
export function addTokens(sum, more, sign = 1) {
  for (const k of Object.keys(FIELDS)) sum[k] += sign * more[k];
  return sum;
}

function count(r, line) {
  if (!line.includes('"type":"assistant"') || !line.includes('"usage"')) return;
  let j;
  try { j = JSON.parse(line); } catch { return; }
  const u = j.message?.usage;
  if (j.type !== 'assistant' || !u || j.forkedFrom) return; // a copied session starts with the original's replies
  const now = noTokens();
  for (const [k, field] of Object.entries(FIELDS)) now[k] = Number(u[field]) || 0;
  // One reply is written as several lines that repeat its usage: count it once, with the latest figures.
  const id = j.message.id || j.uuid;
  if (r.replies.has(id)) addTokens(r.total, r.replies.get(id), -1);
  r.replies.set(id, now);
  addTokens(r.total, now);
  const context = now.input + now.cacheWrite + now.cacheRead;
  if (context) r.context = context;
}

/** Calls onLine for each complete line between two offsets; returns where the first unfinished line starts. */
export function readLines(file, from, size, onLine) {
  const fd = fs.openSync(file, 'r');
  let rest = Buffer.alloc(0);
  let at = from;
  try {
    while (at < size) {
      const buf = Buffer.alloc(Math.min(CHUNK, size - at));
      const n = fs.readSync(fd, buf, 0, buf.length, at);
      if (!n) break;
      at += n;
      const all = Buffer.concat([rest, buf.subarray(0, n)]);
      const end = all.lastIndexOf(10) + 1;
      if (end) for (const line of all.toString('utf8', 0, end - 1).split('\n')) onLine(line);
      rest = all.subarray(end);
    }
  } finally { fs.closeSync(fd); }
  return at - rest.length;
}

/** { input, cacheWrite, cacheRead, output, context }, where context is the size of the latest request. */
export function tokensOf(file) {
  let size;
  try { size = fs.statSync(file).size; } catch { return { ...noTokens(), context: 0 }; }
  let r = counts.get(file);
  if (!r || size < r.offset) counts.set(file, r = { offset: 0, replies: new Map(), total: noTokens(), context: 0 });
  if (size > r.offset) {
    r.offset = readLines(file, r.offset, size, (line) => count(r, line));
  }
  return { ...r.total, context: r.context };
}
