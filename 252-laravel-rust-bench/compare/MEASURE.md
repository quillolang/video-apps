# How the numbers in the video were measured

Video: videos/252-laravel-rust-bench. Quillo 0.8.22 (`app/main.qwe`) against Laravel for Rust 0.1.5 (`compare/laravel-rust/`, built with Rust 1.99.0 in release mode: Axum + Tokio, MiniJinja views, SQLite via `sqlx-sqlite`, and Laravel's default global middleware stack), at 1 worker, 4 workers, and default (`Application::run()`, every core), on one laptop: Apple M5, 10 cores, macOS.

## The five answers

The same five as [quillolang/quillo-benchmarks](https://github.com/quillolang/quillo-benchmarks)' server suite: `/text`, `/json`, `/fortunes` (TechEmpower's Fortunes: twelve fortunes, one more added per request, sorted, as an escaped HTML table), `/db` (the same page from SQLite, `fortunes.db`, written by `compare/make-db.mjs` from `main.qwe`'s list), and `/compute` (a loop of 10,000 multiplies and remainders, `{"total":335154}`).

`compare/laravel-rust/src/main.rs` and `compare/laravel-rust/resources/views/fortunes.html`. Stateless routes registered via `routing.routes(...)` (with Laravel's global middleware active: `TrustHosts`, `HandleCors`, `SpoofMethods`, `TrimStrings`, `ConvertEmptyStringsToNull`; `APP_ENV=production`, `APP_DEBUG=false`, `LOG_LEVEL=error`). Release binary size: `33,543,888` bytes (`32.0 MiB`).

`node compare/run-curl.mjs` saved what each one-process server answers (`runs/run-curl-*.txt`, `runs/run-size.txt`, `runs/page-*.html`).

## The runs

`node compare/bench.mjs 10 3 final` (output `runs/bench-final.txt`, every figure in `runs/bench-final.json`; the servers are `compare/sides.mjs`'s, the engine `compare/bench-core.mjs`, the same in each of these videos). For each setting and answer: a 2 s warm-up, then 10 seconds of `load.rs` (64 keep-alive connections from 4 threads, one request in flight on each). Three rounds, alternating the order; medians shown. Cores used = the server's CPU time (`ps`, every process and thread it started) / wall time. Memory = the resident memory of all its processes, under load.

## What to keep in mind

- The laptop was busy with other work: load average 5.6 to 11.3 during the run (`runs/bench-final.txt`), and the load generator runs on the same laptop: for `/text` and `/json` on multiple cores it is near its own loopback ceiling (~190k req/s).
- Laravel Rust's `sqlx-sqlite` pool dispatches SQLite queries across background worker threads, which caps `/db` around 45k req/s even as Tokio worker threads increase.
- Laravel Rust's `web` middleware group (encrypted cookies, sessions, CSRF) was not added here so the stateless routes match Quillo's plain routes.
