# What every side is

Video 254 measures the same two pages in Quillo 0.8.27 (`../app/main.qwe`) and in each framework here, one folder
per framework: `compare/<side>/`. `compare/measure.mjs` builds nothing: it reads each `side.json`, starts the
server, and measures. So a side is done when its `side.json` is true and its server answers.

## The two pages

- `GET /`: a page of plain text. Title `Hello`, then exactly `<h1>Hello, world</h1>` and
  `<p>This page is plain text.</p>`. Nothing interactive on it.
- `GET /counter`: title `Counter`, `<h1>Counter</h1>`, the text `Count: 0` (in a `<p>`), and a `<button>` whose
  text is `+1`. A click makes it `Count: 1`, and so on.

Compare `../app/main.qwe`: that is the whole Quillo side.

## How to write it

- The framework's **latest stable release** today (2026-12-09). Look it up (`npm view <pkg> version`, crates.io's
  `max_stable_version`, the project's releases); no betas, no release candidates. Write from its **current docs**,
  not from memory: these frameworks changed during 2026.
- Start from the framework's **official starter** (`create-next-app`, `cargo leptos new`, `rails new`, ...), as a
  new user would, with its default choices. Then take out the demo content: the welcome page, sample CSS, fonts,
  images, favicon, analytics, Tailwind. What stays is what the framework itself needs to serve a page. Do not strip
  the framework's own runtime or scripts, and do not tune it: the point is what it sends by default.
- The counter is written the way the framework's own docs write a first counter:
  - a client-side framework: its state (useState, a signal, a rune ...);
  - a server-driven one (LiveView, Livewire, Blazor Server, Reflex, NiceGUI, Streamlit): its own way, over its socket;
  - a server-only framework with no client side of its own: a plain HTML form,
    `<form method="post" action="/counter"><input type="hidden" name="count" value="0"><button>+1</button></form>`,
    whose POST answers the page with the count one higher. **No hand-written JavaScript** in that case.
- **Production mode**: the release build, the production server the framework's docs name, its default number of
  workers. Never the dev server.
- It listens on `127.0.0.1`, on the port in the environment variable `PORT`.
- No pronouns for people in comments or notes; no personal names or home paths in any file (starters sometimes
  write the git author into a manifest: remove it).

## Where things go

- Everything of a side is in `compare/<side>/`. Touch nothing else in the repository, except build output:
  - Rust: `CARGO_TARGET_DIR=<repo>/.cache/rust-target/v254/<side>` (never a `target/` in the side's folder).
  - Go: use `<repo>/.cache/go.sh` in place of `go`; put the binary in `<repo>/.cache/rust-target/v254/<side>/`.
  - Node: `node_modules` and the build folder stay in the side's folder (they are not exported).
  - Python: a `.venv` in the side's folder, made with `uv`.
- Toolchains already here, to use as they are: node 24 (`.cache/node26/bin` has Node 26 for the Angular CLI), bun,
  deno, cargo/rustc 1.99, `.cache/rust-tools/bin` (dx, trunk, cargo-leptos), `.cache/go.sh` (Go 1.27.4), php 8.6
  with `.cache/composer/composer.phar`, ruby 4.0 with gems in `.cache/gems` (GEM_HOME, GEM_PATH), elixir/mix
  (MIX_HOME=`.cache/mix`, HEX_HOME=`.cache/hex`), .NET in `.cache/dotnet` (DOTNET_ROOT), uv and python 3.15,
  nginx and php-fpm (Homebrew). Earlier videos set most of these frameworks up: `videos/225-rust-frameworks/compare`,
  `videos/227-state-react` to `238-state-blazor` (`compare/bytes.mjs` in 238 starts each in production),
  `videos/239-reactive-conditions/compare` (reflex, nicegui, streamlit, leptos, dioxus), `videos/249-datastar`,
  `videos/252-laravel-rust-bench`, `videos/253-laravel-go-bench`, `videos/205-*` (PHP served for a load test). Read
  their notes and copy their set-up; the app itself is new.
- **Do not install tools** (no `brew install`, `cargo install`, `npm -g`, `gem install` outside `.cache/gems`,
  no curl-pipe-sh). A project's own packages (`npm install`, `cargo build`, `composer install`, `uv pip install`)
  are fine. If a side needs a tool that is not here, skip it and say so in your report.
- Other sessions run servers on this machine. Use only the ports given to you. Keep the PID of every process you
  start and stop that PID; never stop a process by its port, and never `pkill` by a broad name.

## side.json

```json
{
  "name": "Next.js",
  "version": "16.4.4",
  "language": "JavaScript",
  "starter": "npx create-next-app@16.4.4 --ts --app --no-tailwind ...",
  "counter": "client",
  "build": ["npm ci", "npm run build"],
  "start": "node node_modules/next/dist/bin/next start -H 127.0.0.1 -p $PORT",
  "env": { "NODE_ENV": "production" },
  "files": ["app/page.tsx", "app/counter/page.tsx", "app/counter/counter.tsx", "app/layout.tsx"],
  "notes": "what is default and what was removed; anything surprising"
}
```

- `counter`: `client` (runs in the browser), `server` (each click goes to the server over the framework's socket or
  requests), or `form` (a plain HTML form post).
- `build`: shell commands, run in the side's folder, that make it ready from a fresh checkout. `$ROOT` is the
  repository's folder and `$BUILD` is `$ROOT/.cache/rust-target/v254/<side>`; use them, not absolute paths.
- `start`: one shell command run in the side's folder with `PORT`, `ROOT`, `BUILD` and `env` set. It must start the
  server in the foreground (measure.mjs runs it as `exec <start>` in a shell, in a process group of its own, and
  measures every process in the group). `env` values may use `$PORT`, `$ROOT`, `$BUILD`.
- `files`: the files a developer writes or edits for these two pages (for the code on screen and the line count).
- `version`: the exact version installed (from the lock file).

## Before you report a side done

Build it with the `build` commands, start it with `start` on one of your ports, and check with `curl -si`:
`/` and `/counter` answer 200 (say in `notes` if the text is not in the HTML because the browser draws it), then
stop it by PID. Do not measure anything; measure.mjs does, for all sides the same way.

Report, per side: done or skipped (why), the version, and anything a viewer should know (a default that matters,
a trap you hit). Keep the report short.
