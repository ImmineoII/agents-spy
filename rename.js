// Agents Spy was called Planner before. This brings over what still has the old name when the server starts: the data file, and
// the tmux server with sessions that are still running. Once no such session or data is left, this file and its uses can go.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const OLD = 'planner';
/** The state file of a session, in the shell and here: sessions started under the old name have it in the old variable. */
export const STATE_FILE_VAR = '${AGENTS_SPY_STATE_FILE:-$PLANNER_STATE_FILE}';
export const ownStateFile = () => process.env.AGENTS_SPY_STATE_FILE || process.env.PLANNER_STATE_FILE;

export function moveData(file) {
  const old = path.join(path.dirname(file), `${OLD}.json`);
  if (!fs.existsSync(file) && fs.existsSync(old)) fs.renameSync(old, file);
}

const answers = (socket) => {
  try { execFileSync('tmux', ['-L', socket, 'list-sessions'], { stdio: 'ignore' }); return true; } catch { return false; }
};
/** Lets the new name lead to the old tmux server for as long as that runs. tmux replaces the link when it starts a new one. */
export function moveSessions(socket, old = OLD) {
  if (answers(socket) || !answers(old)) return;
  const dir = path.join(process.env.TMUX_TMPDIR || '/tmp', `tmux-${os.userInfo().uid}`);
  fs.rmSync(path.join(dir, socket), { force: true }); // nobody answers there
  fs.symlinkSync(old, path.join(dir, socket));
}
