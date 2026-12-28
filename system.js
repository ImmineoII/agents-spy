// CPU, memory and GPU load of this machine. On WSL, CPU and memory are those of the Linux side.
import fs from 'node:fs';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const FRESH = 1500;

function cpuTimes() {
  let idle = 0, total = 0;
  for (const { times } of os.cpus()) {
    idle += times.idle;
    for (const t of Object.values(times)) total += t;
  }
  return { idle, total };
}
let before = cpuTimes();
function cpu() {
  const now = cpuTimes();
  const total = now.total - before.total;
  const busy = total > 0 ? 1 - (now.idle - before.idle) / total : 0;
  before = now;
  return { percent: Math.round(busy * 100), cores: os.cpus().length };
}

function memory() {
  const total = os.totalmem();
  let free = os.freemem();
  try { free = Number(/MemAvailable:\s+(\d+)/.exec(fs.readFileSync('/proc/meminfo', 'utf8'))[1]) * 1024; } catch {} // not on macOS
  return { percent: Math.round((1 - free / total) * 100), used: total - free, total };
}

let noGpuUntil = 0;
async function gpu() {
  if (Date.now() < noGpuUntil) return null;
  for (const command of ['nvidia-smi', '/usr/lib/wsl/lib/nvidia-smi']) {
    try {
      const { stdout } = await run(command, ['--query-gpu=name,utilization.gpu,memory.used,memory.total', '--format=csv,noheader,nounits'], { timeout: 4000 });
      const [name, percent, used, total] = stdout.trim().split('\n')[0].split(/,\s*/);
      if (Number.isFinite(Number(percent))) return { percent: Number(percent), name, used: used * 1048576, total: total * 1048576 };
    } catch {}
  }
  noGpuUntil = Date.now() + 60000; // no NVIDIA card, or no driver: ask again later
  return null;
}

let last = { at: 0, promise: null };
export function systemLoad() {
  if (Date.now() - last.at > FRESH) last = { at: Date.now(), promise: gpu().then((g) => ({ cpu: cpu(), memory: memory(), gpu: g })) };
  return last.promise;
}
