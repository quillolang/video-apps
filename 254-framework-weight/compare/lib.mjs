// Starts and stops a side of video 254 as its side.json says; shared by measure.mjs and ../shots.mjs.
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const here = path.dirname(fileURLToPath(import.meta.url)), video = path.dirname(here);
export const root = path.resolve(video, '../..');
export const sleep = (n) => new Promise((r) => setTimeout(r, n));
export const sideNames = () => fs.readdirSync(here).filter((d) => fs.existsSync(path.join(here, d, 'side.json'))).sort();
export const readSide = (side) => JSON.parse(fs.readFileSync(path.join(here, side, 'side.json'), 'utf8'));

// The server, in a process group of its own: every process it starts is measured with it, and stopped with it.
export function start(side, port) {
  const cfg = readSide(side), build = path.join(root, '.cache/rust-target/v254', side);
  const base = { ...process.env, PORT: String(port), ROOT: root, BUILD: build };
  const fill = (v) => String(v).replace(/\$(PORT|ROOT|BUILD)\b/g, (_, k) => base[k]);
  const env = { ...base, ...Object.fromEntries(Object.entries(cfg.env || {}).map(([k, v]) => [k, fill(v)])) };
  const log = fs.openSync(path.join(here, 'runs', `${side}.log`), 'w');
  const p = spawn('sh', ['-c', `exec ${cfg.start}`], { cwd: path.join(here, side), env, detached: true, stdio: ['ignore', log, log] });
  p.t0 = performance.now();
  return p;
}
export async function ready(p, port, secs = 90) {
  const url = `http://127.0.0.1:${port}/`;
  for (const t0 = Date.now(); Date.now() - t0 < secs * 1000;) {
    if (p.exitCode !== null) throw new Error(`the server stopped (exit ${p.exitCode}); see runs/*.log`);
    try { const r = await fetch(url, { signal: AbortSignal.timeout(2000) }); await r.text(); if (r.status === 200) return performance.now() - p.t0; } catch {}
    await sleep(25);
  }
  throw new Error('no 200 on / in time');
}
// Every process of the server's group: [{ pid, rss (bytes), cpu (seconds) }].
export function group(p) {
  const out = execFileSync('ps', ['-axo', 'pid=,pgid=,rss=,time='], { maxBuffer: 1 << 24 }).toString();
  const rows = [];
  for (const line of out.split('\n')) {
    const m = line.trim().match(/^(\d+)\s+(\d+)\s+(\d+)\s+(?:(\d+)-)?(?:(\d+):)?(\d+):(\d+(?:\.\d+)?)$/);
    if (!m || Number(m[2]) !== p.pid) continue;
    rows.push({ pid: Number(m[1]), rss: Number(m[3]) * 1024, cpu: Number(m[4] || 0) * 86400 + Number(m[5] || 0) * 3600 + Number(m[6]) * 60 + Number(m[7]) });
  }
  return rows;
}
export const rss = (p) => group(p).reduce((a, r) => a + r.rss, 0);
export const cpu = (p) => group(p).reduce((a, r) => a + r.cpu, 0);
export async function stop(p) {
  const alive = () => group(p).length > 0;
  try { process.kill(-p.pid, 'SIGTERM'); } catch {}
  for (let i = 0; i < 100 && alive(); i++) await sleep(50);
  if (alive()) { try { process.kill(-p.pid, 'SIGKILL'); } catch {} await sleep(300); }
  await sleep(200);
}
