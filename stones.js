// Stones for the pyramids: one for every 100,000 tokens used in a project by its sessions and their agents.
// Totals are kept per transcript in data/stone-tokens.json, so conversations Claude deletes later still count.
import fs from 'node:fs';
import path from 'node:path';
import { tokensOf } from './tokens.js';

export const TOKENS_PER_STONE = 100000;
const EVERY = 5000;

export function createStones(file) {
  let saved = {}; // project id -> { transcript: [size, tokens] }
  try { saved = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}
  const scans = new Map(); // project id -> { at, running, total }

  async function scan(id, dir, s) {
    const mine = saved[id] || {};
    let changed = !saved[id];
    let names = [];
    try { names = (await fs.promises.readdir(dir, { recursive: true })).filter((f) => f.endsWith('.jsonl')); } catch {}
    let since = Date.now();
    for (const name of names) {
      const full = path.join(dir, name);
      let size;
      try { size = fs.statSync(full).size; } catch { continue; }
      if (mine[name]?.[0] === size) continue;
      const t = tokensOf(full);
      // A transcript that was cut short never takes stones away again.
      mine[name] = [size, Math.max(mine[name]?.[1] || 0, t.input + t.cacheWrite + t.output)];
      changed = true;
      if (Date.now() - since > 30) { // let the page be served in between
        await new Promise((r) => setTimeout(r, 5));
        since = Date.now();
      }
    }
    if (changed) {
      saved[id] = mine;
      fs.writeFileSync(`${file}.tmp`, JSON.stringify(saved));
      fs.renameSync(`${file}.tmp`, file);
    }
    s.total = Object.values(mine).reduce((a, [, n]) => a + n, 0);
  }

  /** Stones laid so far, or null while a project is being counted for the first time. */
  return (id, dir) => {
    let s = scans.get(id);
    if (!s) {
      scans.set(id, s = { at: 0, running: false, total: null });
      if (saved[id]) s.total = Object.values(saved[id]).reduce((a, [, n]) => a + n, 0);
    }
    if (!s.running && Date.now() - s.at > EVERY) {
      s.running = true;
      scan(id, dir, s).catch((e) => console.error('Counting stones failed:', e.message)).finally(() => { s.running = false; s.at = Date.now(); });
    }
    return s.total === null ? null : Math.floor(s.total / TOKENS_PER_STONE);
  };
}
