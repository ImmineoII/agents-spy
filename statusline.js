// Claude Code runs this as the status line of Agents Spy's sessions and passes session info on stdin.
// It saves the account's usage limits for Agents Spy's header, then runs your own status line, if any.
// Usage: node statusline.js <usage-file>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ownStateFile } from './rename.js';

const file = process.argv[2];
const input = fs.readFileSync(0, 'utf8');

try {
  const info = JSON.parse(input);
  if (ownStateFile()) { // what the chat shows on its model and effort buttons
    const mine = { model: info.model?.display_name || null, modelId: info.model?.id || null, effort: info.effort?.level || null };
    fs.writeFileSync(`${ownStateFile()}.json`, JSON.stringify(mine));
  }
  const limits = info.rate_limits || {};
  let saved = {};
  try { saved = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}
  let changed = false;
  for (const key of ['five_hour', 'seven_day']) {
    const used = limits[key]?.used_percentage;
    const resetsAt = limits[key]?.resets_at * 1000;
    if (!Number.isFinite(used) || !Number.isFinite(resetsAt)) continue;
    // Idle sessions keep reporting old numbers. Usage only grows within a window, so keep the
    // highest value for the latest window (reset times can differ by a few seconds).
    const old = saved[key];
    const newer = !old || resetsAt > old.resetsAt + 60000;
    const same = old && Math.abs(resetsAt - old.resetsAt) <= 60000;
    if (newer || (same && used > old.used)) { saved[key] = { used, resetsAt, at: Date.now() }; changed = true; }
  }
  if (changed) {
    const tmp = `${file}.${process.pid}`;
    fs.writeFileSync(tmp, JSON.stringify(saved));
    fs.renameSync(tmp, file);
  }
} catch {}

try {
  const base = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
  const own = JSON.parse(fs.readFileSync(path.join(base, 'settings.json'), 'utf8')).statusLine;
  if (own?.command) process.stdout.write(spawnSync(own.command, { shell: true, input, encoding: 'utf8' }).stdout || '');
} catch {}
