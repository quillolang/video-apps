// Runs the HTTP benchmark (compare/bench-core.mjs) against Quillo 0.8.22 and Laravel Rust 0.1.5:
//   node videos/252-laravel-rust-bench/compare/bench.mjs [seconds=10] [rounds=3] [label=final]
import { bench, buildDir } from './bench-core.mjs';
import { here, settings } from './sides.mjs';

const secs = Number(process.argv[2] || 10), rounds = Number(process.argv[3] || 3), label = process.argv[4] || 'final';
await bench({ here, build: buildDir(here, 'v252'), settings, secs, rounds, label });
