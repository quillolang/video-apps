// The Laravel Go benchmark's servers: Quillo 0.8.22 (main.qwe) against Laravel for Go (compare/laravel-go/),
// built with go build into .cache/rust-target/v253.
//   (bench.mjs runs them; run-curl.mjs and the video's shots.mjs start them too)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { appDir } from './make-db.mjs';   // writes fortunes.db beside main.qwe
import { buildDir, detached, quilloSetting } from './bench-core.mjs';

export const here = path.dirname(fileURLToPath(import.meta.url)), build = buildDir(here, 'v253');
const lgDir = path.join(here, 'laravel-go');
const server = path.join(build, 'laravel-go-server');
execFileSync('go', ['build', '-o', server, '.'], { cwd: lgDir, stdio: 'inherit' });
fs.copyFileSync(path.join(appDir, 'fortunes.db'), path.join(lgDir, 'fortunes.db'));

const laravelGoSetting = (procs) => ({
  key: `laravel-go-${procs || 'default'}`, name: 'laravel-go', procs,
  start: (port) => [detached(server, [], {
    cwd: lgDir,
    env: {
      ...process.env,
      APP_ENV: 'production',
      APP_DEBUG: 'false',
      APP_URL: `http://127.0.0.1:${port}`,
      LOG_LEVEL: 'error',
      DATABASE_URL: 'sqlite:fortunes.db',
      SERVER_HOST: '127.0.0.1',
      SERVER_PORT: String(port),
      ...(procs ? { GOMAXPROCS: String(procs) } : {}),
    },
  })],
});

export const settings = [
  quilloSetting(appDir, 1),
  quilloSetting(appDir, 4),
  laravelGoSetting(1),
  laravelGoSetting(4),
  laravelGoSetting(0),
];
export { appDir };
