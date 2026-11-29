#!/usr/bin/env node
/**
 * 페이지를 실제 Chrome(화면 없음)으로 열어 스크린샷을 찍고, JS 에러를 모은다.
 *
 * 사용법:
 *   node scripts/qa/shoot.mjs --base http://localhost:4599 --out <폴더> [--lang ko|en|all] [--only game] [--themes light,dark] [--sizes desktop,mobile] [--maxh 1600] [--scale 0.5]
 *
 * - 대상 주소는 sitemap.xml 과 영어 주소(/en/...)에서 만든다.
 * - 결과: <out>/<size>-<theme>/<경로>.png, <out>/report.json
 * - 외부 패키지 없이 Node 내장 WebSocket 으로 Chrome DevTools Protocol 을 쓴다.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => (v.startsWith('--') ? [...a, [v.slice(2), arr[i + 1]]] : a), []));
const BASE = args.base || 'http://localhost:4599';
const OUT = args.out || path.join(os.tmpdir(), 'toolneat-qa');
const LANG = args.lang || 'ko';
const ONLY = args.only || '';
const THEMES = (args.themes || 'light').split(',');
const SIZES = (args.sizes || 'desktop,mobile').split(',');
const SIZE = { desktop: { width: 1280, height: 900, mobile: false, dpr: 1 }, mobile: { width: 390, height: 844, mobile: true, dpr: 2 } };
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9333;
const IGNORE = /googlesyndication|adsbygoogle|doubleclick|clarity|googletagmanager|gtag|pagead|adtrafficquality|fundingchoices/i;

async function pages() {
  const xml = await (await fetch(BASE + '/sitemap.xml')).text();
  let ko = [...xml.matchAll(/<loc>https:\/\/toolneat\.com([^<]*)<\/loc>/g)].map((m) => m[1] || '/');
  ko = [...new Set(ko)].filter((p) => p !== '/en' && !p.startsWith('/en/')); // 사이트맵에 영어 주소도 있으니 한국어만 남기고 영어는 아래에서 만든다
  const en = ko.map((p) => (p === '/' ? '/en' : '/en' + p));
  let list = LANG === 'ko' ? ko : LANG === 'en' ? en : ko.concat(en);
  if (ONLY) list = list.filter((p) => p.includes(ONLY));
  if (args.paths) list = args.paths.split(',');
  return list;
}

function startChrome() {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'tn-chrome-'));
  const p = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  return p;
}

async function connect() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const pageT = list.find((t) => t.type === 'page');
      if (pageT) return pageT.webSocketDebuggerUrl;
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('Chrome 에 연결하지 못했습니다');
}

function client(url) {
  const ws = new WebSocket(url);
  let id = 0;
  const wait = new Map();
  const listeners = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && wait.has(msg.id)) { const { res, rej } = wait.get(msg.id); wait.delete(msg.id); msg.error ? rej(new Error(msg.error.message)) : res(msg.result); }
    else if (msg.method) listeners.forEach((f) => f(msg));
  };
  return new Promise((ok) => {
    ws.onopen = () => ok({
      send: (method, params = {}) => new Promise((res, rej) => { const i = ++id; wait.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); }),
      on: (f) => listeners.push(f),
      close: () => ws.close(),
    });
  });
}

// 앞서 멈춘 캡처의 Chrome 이 포트에 남아 있으면 그 Chrome(다른 설정)에 붙어 버린다. 그럴 땐 시작하지 않는다.
try {
  await fetch(`http://127.0.0.1:${PORT}/json/version`);
  console.error(`포트 ${PORT} 에 이미 Chrome 이 떠 있습니다. 남은 headless Chrome 을 끄고 다시 실행하세요.`);
  process.exit(2);
} catch (e) { /* 비어 있음: 정상 */ }
const chrome = startChrome();
process.on('SIGINT', () => { chrome.kill(); process.exit(130); });
process.on('SIGTERM', () => { chrome.kill(); process.exit(143); });
try {
  const cdp = await client(await connect());
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Log.enable');
  let errs = [];
  let loaded = null;
  cdp.on((m) => {
    if (m.method === 'Runtime.exceptionThrown') errs.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text || '').split('\n')[0]);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errs.push('console: ' + m.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 200));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error' && !IGNORE.test(m.params.entry.url || '')) errs.push('log: ' + m.params.entry.text.slice(0, 200) + (m.params.entry.url ? ' @' + m.params.entry.url : ''));
    if (m.method === 'Page.loadEventFired' && loaded) loaded();
  });
  const list = await pages();
  const RP = path.join(OUT, 'report.json');
  const report = args.resume && fs.existsSync(RP) ? JSON.parse(fs.readFileSync(RP, 'utf8')) : [];
  let n = 0;
  for (const theme of THEMES) {
    // 테마는 사이트가 쓰는 localStorage('theme') 로 지정
    const s = await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('theme','${theme}')}catch(e){}` });
    for (const size of SIZES) {
      const z = SIZE[size];
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: z.width, height: z.height, deviceScaleFactor: z.dpr, mobile: z.mobile });
      const dir = path.join(OUT, `${size}-${theme}`);
      fs.mkdirSync(dir, { recursive: true });
      for (const p of list) {
        const file = path.join(dir, (p === '/' ? 'home' : p.replace(/^\//, '').replace(/\//g, '__')) + '.png');
        if (args.resume && fs.existsSync(file)) continue; // 이어 찍기: 이미 찍은 장은 건너뜀
        errs = [];
        const done = new Promise((r) => { loaded = r; setTimeout(r, 15000); });
        await cdp.send('Page.navigate', { url: BASE + p });
        await done;
        await new Promise((r) => setTimeout(r, 700));
        const m = await cdp.send('Runtime.evaluate', { expression: 'JSON.stringify({sw:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,title:document.title})', returnByValue: true });
        const info = JSON.parse(m.result.value);
        const shot = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: z.width, height: Math.min(info.h, Number(args.maxh || 4000)), scale: Number(args.scale || 1) } });
        fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
        const real = errs.filter((e) => !IGNORE.test(e));
        report.push({ path: p, size, theme, overflow: info.sw > z.width + 1 ? info.sw : 0, errors: real });
        n++;
        if (n % 25 === 0) { console.log(`${n}장 …`); fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2)); }
      }
    }
    await cdp.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: s.identifier });
  }
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  const bad = report.filter((r) => r.errors.length || r.overflow);
  console.log(`완료: ${report.length}장, 문제 ${bad.length}건 → ${OUT}`);
  bad.slice(0, 30).forEach((r) => console.log(` ${r.size}-${r.theme} ${r.path}${r.overflow ? ' 가로넘침:' + r.overflow : ''} ${r.errors.slice(0, 2).join(' | ')}`));
  cdp.close();
} finally {
  chrome.kill();
}
