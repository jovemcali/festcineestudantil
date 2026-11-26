// Converte um PNG em data URL WebP usando o Chrome headless. Uso: node tools/to-webp.mjs in.png out.txt [qualidade]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
const [, , inFile, outFile, q = '0.82'] = process.argv;
const port = 9800 + Math.floor(Math.random() * 100);
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP}\\cdp-webp-${port}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let tabs; for (let i = 0; i < 50; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); break; } catch { await sleep(200); } }
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); if (pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
const send = (method, params) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const src = 'data:image/png;base64,' + fs.readFileSync(inFile).toString('base64');
const r = await send('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `new Promise(res => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); res(c.toDataURL('image/webp', ${q})); }; i.src = ${JSON.stringify(src)}; })` });
fs.writeFileSync(outFile, r.result.result.value);
console.log('webp', (r.result.result.value.length / 1024).toFixed(0), 'KB');
ws.close(); chrome.kill(); process.exit(0);
