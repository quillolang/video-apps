// The Laravel Rust benchmark's servers: Quillo (main.qwe) against Laravel for Rust 0.1.5 (compare/laravel-rust/),
// built in release mode into .cache/rust-target/v252.
//   (bench.mjs runs them; run-curl.mjs and the video's shots.mjs start them too)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { appDir } from './make-db.mjs';   // writes fortunes.db beside main.qwe
import { buildDir, detached, quilloSetting } from './bench-core.mjs';

export const here = path.dirname(fileURLToPath(import.meta.url)), build = buildDir(here, 'v252');
const lrDir = path.join(here, 'laravel-rust');
const server = path.join(build, 'release', 'laravel-rust-bench');
execFileSync('cargo', ['build', '--release', '--quiet'], {
  cwd: lrDir,
  env: { ...process.env, CARGO_TARGET_DIR: build },
  stdio: 'inherit',
});
fs.copyFileSync(path.join(appDir, 'fortunes.db'), path.join(lrDir, 'fortunes.db'));

const laravelSetting = (procs) => ({
  key: `laravel-${procs || 'default'}`, name: 'laravel', procs,
  start: (port) => [detached(server, [], {
    cwd: lrDir,
    env: {
      ...process.env,
      APP_ENV: 'production',
      APP_DEBUG: 'false',
      APP_URL: `http://127.0.0.1:${port}`,
      LOG_LEVEL: 'error',
      DB_CONNECTION: 'sqlite',
      DATABASE_URL: `sqlite://${path.join(lrDir, 'fortunes.db')}?mode=ro`,
      SERVER_HOST: '127.0.0.1',
      SERVER_PORT: String(port),
      ...(procs ? { WORKERS: String(procs) } : {}),
    },
  })],
});

export const settings = [
  quilloSetting(appDir, 1),
  quilloSetting(appDir, 4),
  laravelSetting(1),
  laravelSetting(4),
  laravelSetting(0),
];
export { appDir };
