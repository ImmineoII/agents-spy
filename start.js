// Runs the server (npm start) and starts it again when the page's restart button asks for it.
// This stays in the same terminal, so that Ctrl+C keeps stopping both.
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SERVER = path.join(path.dirname(fileURLToPath(import.meta.url)), 'server.js');
let server;
let stopping = false;

function start() {
  let again = false;
  server = spawn(process.execPath, [SERVER], { stdio: ['inherit', 'inherit', 'inherit', 'ipc'] });
  server.on('message', (m) => { if (m === 'restart') again = true; });
  server.on('error', (e) => { console.error(e.message); process.exit(1); });
  server.on('exit', (code) => { if (again && !stopping) start(); else process.exit(stopping ? 0 : code ?? 1); });
}
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => { stopping = true; server.kill(signal); });
start();
