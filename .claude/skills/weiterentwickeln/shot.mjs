// node shot.mjs <outdir> <url> <name> <step,step,...>   (headless Chrome via CDP: screenshots + console errors)
// step: seconds since load = screenshot, or Key@seconds = key press (Enter@2.5, Escape@7); SHOTLANG=en-US switches the browser language
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [out, url, name, times] = process.argv.slice(2);
const port = 9333 + Math.floor(Math.random() * 500);
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'fs-'))}`, '--window-size=1152,648', `--lang=${process.env.SHOTLANG ?? 'de-DE'}`, '--hide-scrollbars', '--no-first-run', '--enable-gpu', '--use-angle=d3d11', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let page;
for (let i = 0; i < 50 && !page; i++) { await sleep(200); try { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {} }
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const wait = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) wait.get(d.id)?.(d.result); else if (d.method === 'Runtime.exceptionThrown') console.log('EXC', d.params.exceptionDetails.exception?.description); else if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) console.log(d.params.type, d.params.args.map((a) => a.value ?? a.description).join(' ')); };
const send = (method, params = {}) => new Promise((r) => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
await send('Runtime.enable');
if (process.env.CVD) await send('Emulation.setEmulatedVisionDeficiency', { type: process.env.CVD });
await send('Page.navigate', { url });
let at = 0;
for (const step of times.split(',')) {
  const [key, sec] = step.includes('@') ? step.split('@') : ['', step];
  const t = Number(sec);
  await sleep(Math.max(0, t - at) * 1000); at = t;
  if (key) {
    for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: { Enter: 13, Escape: 27, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Space: 32, ' ': 32, Tab: 9, F3: 114, KeyP: 80, KeyR: 82, KeyK: 75 }[key] });
    continue;
  }
  // JS="…" runs right before each screenshot (dev server exposes window.game).
  if (process.env.JS) { await send('Runtime.evaluate', { expression: process.env.JS }); await sleep(Number(process.env.JSWAIT ?? 0)); }
  const s = await send('Page.captureScreenshot', { format: 'png' });
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, `${name}-${t}.png`), Buffer.from(s.data, 'base64'));
}
ws.close(); chrome.kill();
process.exit(0);
