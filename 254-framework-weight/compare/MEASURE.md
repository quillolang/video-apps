# How the numbers in "How Much JavaScript Does Hello World Send?" were measured

One laptop (Apple M5, 10 cores, darwin 25.6.0), 2026-12-09. Quillo 0.8.27 (`../app/main.qwe`) and 35 other frameworks, each in
`compare/<side>/` with a `side.json` that says its version, its starter, how it builds and how it starts.
`CONTRACT.md` is what every side had to be: the same two pages (`/`, a page of plain text; `/counter`, a `+1`
button and a count), from the framework's official starter on its latest stable release, the demo content taken
out, built and run for production, the counter written as the framework's own docs write one.

`node compare/measure.mjs` measured them all the same way (its header says how); `runs/<side>.json` has everything
it saw, `MEASURE.json` all of them, and `runs/final-pass.txt` the run's own output.

| | Counter | JS + Wasm, plain page (KB) | JS + Wasm, counter (KB) | of it on the wire (KB) | JavaScript off | Memory idle (MB) | Memory under load (MB) | Requests/s | Cores | CPU ms per 1,000 requests | Start (ms) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Actix Web 4.22.0 | form | 0.0 | 0.0 | 0.0 | works | 4.3 | 5.6 | 190,536 | 3.64 | 19.1 | 38 |
| Axum 0.8.9 | form | 0.0 | 0.0 | 0.0 | works | 1.4 | 5.2 | 165,560 | 2.08 | 12.4 | 32 |
| Django 6.1.4 | form | 0.0 | 0.0 | 0.0 | works | 75.8 | 77.7 | 3,882 | 1.17 | 301.3 | 242 |
| Go 1.27.4 | form | 0.0 | 0.0 | 0.0 | works | 12.2 | 24.4 | 177,680 | 4.61 | 26 | 28 |
| Loco 1.4.0 | form | 0.0 | 0.0 | 0.0 | works | 13.5 | 17.6 | 132,517 | 5.86 | 44.3 | 60 |
| ntex 4.12.4 | form | 0.0 | 0.0 | 0.0 | works | 5.0 | 7.6 | 181,762 | 3.17 | 17.5 | 49 |
| Poem 3.1.12 | form | 0.0 | 0.0 | 0.0 | works | 3.6 | 6.7 | 186,916 | 4.09 | 21.9 | 34 |
| Rocket 0.5.4 | form | 0.0 | 0.0 | 0.0 | works | 4.2 | 7.3 | 164,746 | 4.31 | 26.2 | 30 |
| Salvo 1.3.0 | form | 0.0 | 0.0 | 0.0 | works | 3.5 | 6.6 | 181,588 | 3.71 | 20.4 | 34 |
| Tide 0.16.0 | form | 0.0 | 0.0 | 0.0 | works | 7.2 | 8.9 | 118,167 | 3.6 | 30.5 | 35 |
| warp 0.4.4 | form | 0.0 | 0.0 | 0.0 | works | 2.7 | 5.6 | 176,507 | 3.24 | 18.4 | 31 |
| Astro 7.4.14 | client | 0.0 | 0.1 | 0.0 | shows, counter still | 76.4 | 199.4 | 34,665 | 2.43 | 70.6 | 144 |
| Quillo 0.8.27 | client | 0.0 | 25.4 | 8.4 | shows, counter still | 19.1 | 16.6 | 196,159 | 0.98 | 5 | 88 |
| Hono 5.0.0 | client | 0.0 | 29.4 | 29.4 | plain page only | 57.1 | 92.3 | 12,883 | 0.45 | 34.6 | 107 |
| Datastar 1.0.5 | server | 0.0 | 34.8 | 34.8 | shows, counter still | 10.6 | 22.4 | 182,375 | 4.49 | 24.6 | 56 |
| SolidStart 2.2.4 | client | 43.4 | 43.9 | 43.2 | shows, counter still | 59.8 | 290.9 | 20,992 | 1.56 | 74 | 77 |
| Fresh 2.3.3 | client | 0.0 | 46.0 | 45.9 | shows, counter still | 34.3 | 154.8 | 50,842 | 1.34 | 26.4 | 288 |
| Qwik 1.20.5 | client | 58.4 | 59.1 | 58.5 | shows, counter still | 79.8 | 368.2 | 10,369 | 1.18 | 113.8 | 179 |
| SvelteKit 3.5.2 | client | 83.1 | 83.3 | 29.3 | shows, counter still | 49.8 | 865.8 | 32,887 | 1.06 | 32.2 | 67 |
| Sycamore 0.9.4 | client | 110.5 | 110.5 | 110.2 | blank | 2.8 | 13.4 | 25,263 | 4.01 | 161.1 | 32 |
| Phoenix LiveView 1.8.17 + LiveView 1.2.15 | server | 149.6 | 149.6 | 46.2 | shows, counter still | 105.4 | 119.5 | 67,024 | 6.35 | 94.7 | 524 |
| Rails + Hotwire 8.1.4.1 | client | 151.9 | 151.9 | 151.8 | shows, counter still | 93.1 | 106.0 | 3,855 | 1.1 | 285.7 | 1050 |
| Nuxt 4.7.1 | client | 185.6 | 185.7 | 185.5 | shows, counter still | 71.5 | 577.6 | 8,040 | 1.39 | 167.9 | 109 |
| Angular 22.3.2 | client | 230.1 | 230.6 | 229.9 | shows, counter still | 70.6 | 906.7 | 25,384 | 1.15 | 46 | 112 |
| Blazor 11.0.0 | server | 245.1 | 245.1 | 56.9 | shows, counter still | 120.6 | 216.0 | 85,789 | 7.32 | 85.5 | 486 |
| Laravel + Livewire 13.46.0 + Livewire 4.4.12 | server | 0.0 | 256.1 | 256.1 | shows, counter still | 56.4 | 142.6 | 576 | 2.31 | 4031.6 | 621 |
| Leptos 0.8.23 | client | 317.5 | 317.5 | 316.9 | shows, counter still | 4.2 | 8.8 | 101,375 | 6.22 | 61.5 | 61 |
| Laravel for Rust 0.2.0 | client | 338.1 | 338.2 | 338.2 | blank | 27.2 | 49.0 | 1,998 | 0.56 | 280.3 | 68 |
| Laravel for Go 0.2.0 | client | 350.2 | 350.4 | 350.4 | blank | 23.0 | 51.3 | 6,711 | 1.43 | 218.2 | 97 |
| React Router 8.5.3 | client | 352.4 | 353.0 | 112.9 | shows, counter still | 90.4 | 396.4 | 8,734 | 1.13 | 127.7 | 188 |
| Yew 0.23.0 | client | 393.5 | 393.5 | 393.3 | blank | 2.8 | 13.7 | 26,064 | 6.1 | 234.3 | 31 |
| Next.js 16.5.1 | client | 453.5 | 454.5 | 134.5 | shows, counter still | 111.2 | 376.0 | 11,787 | 1.09 | 92.3 | 324 |
| Reflex 0.11.0 | server | 780.7 | 781.2 | 234.9 | shows, counter still | 166.0 | 94.2 | 3,122 | 2.24 | 718.2 | 1829 |
| NiceGUI 4.1.0 | server | 1150.5 | 1150.7 | 349.5 | blank | 100.2 | 1073.1 | 569 | 0.99 | 1749 | 479 |
| Dioxus 0.7.10 | client | 2138.7 | 2138.8 | 2138.4 | shows, counter still | 6.8 | 13.5 | 19,597 | 1.95 | 99.8 | 32 |
| Streamlit 1.68.0 | server | 2140.9 | 2141.9 | 2141.9 | blank | 66.1 | 77.4 | 3,262 | 1.33 | 405.5 | 423 |

- **JS + Wasm**: Chromium with an empty cache opens the page, waits for the load event and 3 s more (the counter
  page: then three clicks, and 1 s more). Every JavaScript and WebAssembly response is counted unpacked, and so is
  the JavaScript written inside the HTML (inline `<script>`s; JSON data blocks are not). "On the wire" is the same
  files as they were sent (compressed where the server compresses; inline scripts not included). Most of these
  production servers send uncompressed and expect a proxy in front to do it; Blazor, Next.js, NiceGUI, Phoenix LiveView, Quillo, React Router, Reflex and SvelteKit compressed by themselves.
- **Counter**: `client` runs in the browser; `server` sends each click to the server (Livewire and Datastar by a
  request, LiveView, Blazor, Reflex, NiceGUI and Streamlit over a WebSocket); `form` is a plain HTML form post.
- **JavaScript off**: a Chromium context with JavaScript disabled. "works": both pages show and a click counts.
  "shows, counter still": both pages show, the click does nothing. "plain page only": Hono, whose counter is drawn
  in the browser. "blank": no "Hello, world" on `/`.
- **Memory**: the resident memory (`ps`) of every process in the server's process group: idle, 2 s after its first
  answer; under load, the most seen during the three rounds.
- **Load**: `wrk -t4 -c64 -d10s http://127.0.0.1:<port>/` after a 3 s warm-up, three rounds; medians. Cores = the
  server's CPU seconds over the round / the round's seconds. CPU ms per 1,000 requests = CPU seconds / requests.

## What to keep in mind

- The laptop was doing other work, and wrk ran on it too: the load average was 4.0 to 57.7 over the
  rounds. The fastest servers are near wrk's own ceiling here (about 190,000 requests a second), so their requests
  a second say little; CPU per request says more.
- Everything is as its starter ships. Laravel (nginx + php-fpm with Homebrew's default pool of at most 5 workers,
  file sessions), Laravel for Go and Laravel for Rust (their `web` middleware group, database sessions in SQLite)
  start a session for every request that brings no cookie, which is every request of wrk's. Their own videos
  (252, 253) measured them without sessions.
- Django runs under gunicorn with `--threads 4`: gunicorn's default sync worker closes every connection, and wrk
  needs them kept open (with the default it counted 1 request a second).
- Yew and Sycamore run only in the browser; a small Axum static server in each folder sends their files, so their
  memory and load numbers are that server's, and the video leaves them out of those charts.
- Reflex answers `/counter` with a redirect to `/counter/`; the browser follows it. `reflex run --env prod` builds
  its frontend at each start, which is its 1.8 s.
- Streamlit and NiceGUI have one way to run; there is no separate production build.
- Astro's counter is a hand-written `<script>` (Astro's own way without a UI framework), not component state.
- The Dioxus side is `dx new` with the fullstack and router options and its default release profile.
