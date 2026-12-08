// Measures the two pages of video 254 in every side (compare/<side>/side.json), all the same way:
//
//   node compare/measure.mjs                 every side
//   node compare/measure.mjs quillo nextjs   those sides
//   node compare/measure.mjs --no-load ...   the browser's part only
//
// For each side, the server is started as its side.json says (production), in a process group of its own. Then:
//
//   start    from starting it to its first 200 on /
//   idle     the resident memory of every process of the server, 2 s after that first answer
//   hello    Chromium (no cache) opens /, waits for the load event and 3 s more: every response, its bytes on the
//            wire and unpacked, by kind; the JavaScript inside the HTML itself (inline <script>s) counted too
//   counter  the same for /counter, then three clicks on +1 until the page says "Count: 3", and 1 s more:
//            the bytes at load and after the clicks (some frameworks fetch their code at the first touch),
//            and the requests and WebSocket messages the three clicks made
//   no JS    a browser with JavaScript off: is "Hello, world" on /, is "Count: 0" and the button on /counter,
//            and does a click make it "Count: 1"
//   load     wrk -t4 -c64 -d10s on /, after a 3 s warm-up, three rounds: requests a second, the server's CPU
//            time over the round (cores = CPU seconds / seconds; and CPU milliseconds per 1,000 requests), and
//            the most memory it held; medians of the three
//
// Writes runs/<side>.json, and MEASURE.json (all sides) beside this file. macOS or Linux: needs ps and wrk.
import { execFile, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { here, root, sleep, sideNames, readSide, start, ready, rss, cpu, group, stop } from './lib.mjs';

const { chromium } = await import(path.join(root, 'node_modules/playwright/index.mjs'));
const run = promisify(execFile);
const argv = process.argv.slice(2), noLoad = argv.includes('--no-load');
const sides = argv.filter((a) => !a.startsWith('--'));
const PORT = Number(process.env.MEASURE_PORT || 8754), ORIGIN = `http://127.0.0.1:${PORT}`;
const median = (xs) => [...xs].sort((a, b) => a - b)[(xs.length - 1) >> 1];
const JS_TYPE = /^(|module|text\/javascript|application\/javascript)$/i;

// The JavaScript written into an HTML document: every <script> without src whose type is JavaScript's.
function inlineJs(html) {
  let js = 0, data = 0;
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\bsrc\s*=/.test(m[1])) continue;
    const type = (m[1].match(/\btype\s*=\s*["']?([^"'\s>]*)/i) || [, ''])[1];
    if (JS_TYPE.test(type)) js += Buffer.byteLength(m[2]); else data += Buffer.byteLength(m[2]);
  }
  return { js, data };
}

// A page that records every response it gets.
async function recorder(browser, jsOn = true) {
  const context = await browser.newContext({ javaScriptEnabled: jsOn, viewport: { width: 720, height: 504 } });
  const page = await context.newPage();
  const list = [], pending = [], sockets = [];
  page.on('response', (res) => pending.push((async () => {
    const req = res.request(), url = res.url();
    let body = Buffer.alloc(0), wire = 0;
    try { body = await res.body(); } catch {}
    try { wire = (await req.sizes()).responseBodySize; } catch {}
    const type = (res.headers()['content-type'] || '').split(';')[0].trim();
    const kind = /wasm/.test(type) || /\.wasm(\?|$)/.test(url) ? 'wasm'
      : /javascript|ecmascript/.test(type) || req.resourceType() === 'script' ? 'js'
      : req.resourceType() === 'document' ? 'html'
      : /css/.test(type) ? 'css' : 'other';
    const row = { url: url.replace(ORIGIN, ''), status: res.status(), kind, wire, bytes: body.length, encoding: res.headers()['content-encoding'] || '' };
    if (kind === 'html' && res.status() === 200) Object.assign(row, { inline: inlineJs(body.toString('utf8')) });
    list.push(row);
  })()));
  page.on('websocket', (ws) => {
    const s = { url: ws.url().replace(/^wss?:\/\/[^/]+/, ''), sent: 0, received: 0, sentBytes: 0, receivedBytes: 0 };
    sockets.push(s);
    ws.on('framesent', (f) => { s.sent++; s.sentBytes += Buffer.byteLength(f.payload); });
    ws.on('framereceived', (f) => { s.received++; s.receivedBytes += Buffer.byteLength(f.payload); });
  });
  const settle = async () => { await Promise.all(pending.splice(0)); };
  const totals = () => {
    const t = { requests: list.length, js: 0, jsWire: 0, wasm: 0, wasmWire: 0, inlineJs: 0, html: 0, htmlWire: 0, css: 0, other: 0, all: 0, allWire: 0, files: [] };
    for (const r of list) {
      t.all += r.bytes; t.allWire += r.wire;
      if (r.kind === 'js') { t.js += r.bytes; t.jsWire += r.wire; t.files.push([r.url, r.bytes, r.wire]); }
      else if (r.kind === 'wasm') { t.wasm += r.bytes; t.wasmWire += r.wire; t.files.push([r.url, r.bytes, r.wire]); }
      else if (r.kind === 'html') { t.html += r.bytes; t.htmlWire += r.wire; t.inlineJs += r.inline?.js || 0; }
      else if (r.kind === 'css') t.css += r.bytes; else t.other += r.bytes;
    }
    t.code = t.js + t.wasm + t.inlineJs;                       // JavaScript and WebAssembly, unpacked, inline included
    t.sockets = sockets.map((s) => ({ ...s }));
    return t;
  };
  return { context, page, list, settle, totals };
}
const shows = async (page, text, ms = 4000) => { try { await page.getByText(text, { exact: true }).first().waitFor({ state: 'visible', timeout: ms }); return true; } catch { return false; } };

async function browserPart(browser, side) {
  const out = {};
  // /
  let r = await recorder(browser);
  await r.page.goto(`${ORIGIN}/`, { waitUntil: 'load' });
  out.helloShows = await shows(r.page, 'Hello, world', 15000);
  await sleep(3000); await r.settle();
  out.hello = r.totals();
  out.helloTitle = await r.page.title();
  await r.context.close();
  // /counter
  r = await recorder(browser);
  await r.page.goto(`${ORIGIN}/counter`, { waitUntil: 'load' });
  out.counterShows = await shows(r.page, 'Count: 0', 15000);
  await sleep(3000); await r.settle();
  out.counter = r.totals();
  const before = r.list.length, framesBefore = out.counter.sockets.reduce((a, s) => a + s.sent, 0);
  const button = r.page.getByRole('button', { name: '+1', exact: true }).first();
  let works = true, t0 = performance.now();
  for (let i = 1; i <= 3 && works; i++) {
    try { await button.click({ timeout: 5000 }); } catch { works = false; break; }
    works = await shows(r.page, `Count: ${i}`, 8000);
  }
  out.counterWorks = works; out.threeClicksMs = Math.round(performance.now() - t0);
  await sleep(1000); await r.settle();
  out.counterAfter = r.totals();
  out.clickRequests = r.list.slice(before).map((x) => `${x.status} ${x.kind} ${x.url} ${x.bytes}`);
  out.clickFrames = out.counterAfter.sockets.reduce((a, s) => a + s.sent, 0) - framesBefore;
  await r.context.close();
  // JavaScript off
  r = await recorder(browser, false);
  await r.page.goto(`${ORIGIN}/`, { waitUntil: 'load' });
  const nojs = { hello: await shows(r.page, 'Hello, world', 3000) };
  await r.page.screenshot({ path: path.join(here, 'runs', `nojs-${side}-hello.png`) });
  await r.page.goto(`${ORIGIN}/counter`, { waitUntil: 'load' });
  nojs.counterShows = await shows(r.page, 'Count: 0', 3000);
  nojs.button = await r.page.getByRole('button', { name: '+1', exact: true }).first().isVisible().catch(() => false);
  nojs.counterWorks = false;
  if (nojs.button) {
    try { await r.page.getByRole('button', { name: '+1', exact: true }).first().click({ timeout: 3000 }); nojs.counterWorks = await shows(r.page, 'Count: 1', 3000); } catch {}
  }
  nojs.text = (await r.page.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').trim().slice(0, 200);
  await r.page.screenshot({ path: path.join(here, 'runs', `nojs-${side}-counter.png`) });
  await r.context.close();
  out.nojs = nojs;
  return out;
}

async function loadPart(p) {
  const wrk = async (secs) => (await run('wrk', ['-t4', '-c64', `-d${secs}s`, '--timeout', '5s', `${ORIGIN}/`])).stdout;
  await wrk(3);
  const rounds = [];
  for (let i = 0; i < 3; i++) {
    await sleep(500);
    let peak = rss(p); const timer = setInterval(() => { try { peak = Math.max(peak, rss(p)); } catch {} }, 400);
    const c0 = cpu(p), t0 = performance.now();
    const text = await wrk(10);
    const wall = (performance.now() - t0) / 1000, c1 = cpu(p);
    clearInterval(timer); peak = Math.max(peak, rss(p));
    const requests = Number((text.match(/(\d+) requests in/) || [])[1] || 0);
    const bad = Number((text.match(/Non-2xx or 3xx responses: (\d+)/) || [])[1] || 0);
    const errs = (text.match(/Socket errors: (.*)/) || [])[1] || '';
    const rps = Number((text.match(/Requests\/sec:\s+([\d.]+)/) || [])[1] || 0);
    const lat = (text.match(/Latency\s+(\S+)/) || [])[1] || '';
    rounds.push({ rps, requests, bad, errs, latency: lat, cpuSeconds: +(c1 - c0).toFixed(2), cores: +((c1 - c0) / wall).toFixed(2), cpuMsPer1000: requests ? +((c1 - c0) * 1e6 / requests).toFixed(1) : null, peak, load: os.loadavg()[0] });
  }
  return {
    rounds, rps: median(rounds.map((r) => r.rps)), cores: median(rounds.map((r) => r.cores)), cpuMsPer1000: median(rounds.map((r) => r.cpuMsPer1000)),
    peak: Math.max(...rounds.map((r) => r.peak)), bad: rounds.reduce((a, r) => a + r.bad, 0), processes: group(p).length,
  };
}

const browser = await chromium.launch();
const todo = sides.length ? sides : sideNames();
for (const side of todo) {
  const cfg = readSide(side), file = path.join(here, 'runs', `${side}.json`);
  const prev = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  process.stdout.write(`${side}: `);
  const p = start(side, PORT);
  try {
    const startMs = Math.round(await ready(p, PORT));
    await sleep(2000);
    const out = { ...prev, side, name: cfg.name, version: cfg.version, language: cfg.language, counterKind: cfg.counter, when: new Date().toISOString(), startMs, idle: rss(p), idleProcesses: group(p).length };
    Object.assign(out, await browserPart(browser, side));
    if (!noLoad) { out.afterBrowser = rss(p); out.load = await loadPart(p); }
    fs.writeFileSync(file, JSON.stringify(out, null, 1));
    const kb = (n) => (n / 1024).toFixed(1);
    console.log(`hello ${kb(out.hello.code)} KB code, counter ${kb(out.counter.code)} -> ${kb(out.counterAfter.code)} KB, works ${out.counterWorks}; no JS: hello ${out.nojs.hello}, counter ${out.nojs.counterShows}/${out.nojs.counterWorks}; idle ${kb(out.idle / 1024)} MB`
      + (out.load && !noLoad ? `; ${Math.round(out.load.rps)} req/s, ${out.load.cores} cores, ${kb(out.load.peak / 1024)} MB peak, bad ${out.load.bad}` : ''));
  } catch (e) { console.log(`FAILED: ${e.message}`); }
  finally { await stop(p); }
}
await browser.close();

// MEASURE.json: every side measured so far.
const all = { machine: `${os.cpus()[0].model}, ${os.cpus().length} cores, ${os.platform()} ${os.release()}`, sides: {} };
for (const side of sideNames()) { const f = path.join(here, 'runs', `${side}.json`); if (fs.existsSync(f)) all.sides[side] = JSON.parse(fs.readFileSync(f, 'utf8')); }
fs.writeFileSync(path.join(here, 'MEASURE.json'), JSON.stringify(all, null, 1));
