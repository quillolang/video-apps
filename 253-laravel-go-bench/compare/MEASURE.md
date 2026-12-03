# How the numbers in the video were measured

Video: videos/253-laravel-go-bench. Quillo 0.8.22 (`app/main.qwe`) against Laravel for Go (`github.com/laravel/go-framework` `v0.0.0-20261124034808-4eaacc945af8`, built with Go 1.27.4: `net/http`, `html/template`, `modernc.org/sqlite` v1.62.0, and Laravel's global middleware stack), at `GOMAXPROCS` 1, 4, and default (every core), on one laptop: Apple M5, 10 cores, macOS.

## The five answers

The same five as [quillolang/quillo-benchmarks](https://github.com/quillolang/quillo-benchmarks)' server suite: `/text`, `/json`, `/fortunes` (TechEmpower's Fortunes: twelve fortunes, one more added per request, sorted, as an escaped HTML table), `/db` (the same page from SQLite, `fortunes.db`, written by `compare/make-db.mjs` from `main.qwe`'s list), and `/compute` (a loop of 10,000 multiplies and remainders, `{"total":335154}`).

`compare/laravel-go/main.go` and `compare/laravel-go/resources/views/fortunes.html`. Stateless routes registered on `Routes.Web` with session cookies and CSRF middleware removed (`m.Remove(EncryptCookies{})`, `m.Remove(StartSession{})`, `m.Remove(ValidateCSRFToken{})`) so the routes match Quillo's plain routes, while keeping Laravel's global middleware (`SecurityHeaders`, `TrustHosts`, `HandleCORS`, `PreventRequestsDuringMaintenance`, `SpoofMethods`, `TrimStrings`, `ConvertEmptyStrings`; `APP_ENV=production`, `APP_DEBUG=false`, `LOG_LEVEL=error`). Compiled binary size: `49,169,954` bytes (`46.9 MiB`).

`node compare/run-curl.mjs` saved what each one-process server answers (`runs/run-curl-*.txt`, `runs/run-size.txt`, `runs/page-*.html`).

## The runs

`node compare/bench.mjs 10 3 final` (output `runs/bench-final.txt`, every figure in `runs/bench-final.json`; the servers are `compare/sides.mjs`'s, the engine `compare/bench-core.mjs`, the same in each of these videos). For each setting and answer: a 2 s warm-up, then 10 seconds of `load.rs` (64 keep-alive connections from 4 threads, one request in flight on each). Three rounds, alternating the order; medians shown. Cores used = the server's CPU time (`ps`, every process and thread it started) / wall time. Memory = the resident memory of all its processes, under load.

## What to keep in mind

- The laptop was busy with other work: load average 5.9 to 14.1 during the run (`runs/bench-final.txt`), and the load generator runs on the same laptop.
- Laravel Go's SQLite driver is `modernc.org/sqlite` (pure Go, no cgo), wrapped in Laravel's `db.Select` scanner and context.
- Every request passes through Laravel Go's global middleware stack (`SecurityHeaders`, `TrustHosts`, `HandleCORS`, `SpoofMethods`, `TrimStrings`, `ConvertEmptyStrings`) and response builder (`*web.Response`).
