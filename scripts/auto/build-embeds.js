#!/usr/bin/env node
/**
 * 게임 "퍼가기" 위젯을 만든다.
 *
 * 1) 원본 게임 페이지(tools/game/*.html)에서 게임 영역·게임 CSS·게임 스크립트만 뽑아
 *    /embed/{id}.html (영어는 /en/embed/{id}.html) 로 저장한다.
 *    - noindex + canonical 은 원본 페이지 → 검색 결과에 중복으로 잡히지 않는다.
 *    - 광고 스크립트는 넣지 않는다 (남의 사이트 안에서 광고가 뜨지 않게).
 * 2) 원본 게임 페이지에 "퍼가기" 섹션(복사할 iframe 코드)을 넣는다.
 *    마커 주석 사이를 통째로 바꾸므로 여러 번 돌려도 결과가 같다.
 *
 * 게임 코드를 복사해 두지 않고 매번 원본에서 뽑는 이유: 게임을 고치면 위젯도 같이 바뀌게.
 *
 * 사용법: node scripts/auto/build-embeds.js
 * 빌드에 포함: inject-components 이전 (원본 페이지에 섹션을 넣어야 하므로)
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const SITE = 'https://toolneat.com';
const GA_ID = 'G-XFC6R4YHXS';

// height: 기본 iframe 높이(px). 위젯이 postMessage 로 실제 높이를 알려 주면 그걸로 바뀌고,
// 블로그가 스크립트를 지우면 이 값이 그대로 쓰인다. 폭 480~800px 에서 잰 최대값 + 여유.
// (2026-11-29 측정: 폭이 좁으면 패널이 세로로 쌓여 높이가 2배까지 늘어난다)
const GAMES = [
  { id: 'tetris', height: 1030, ko: '테트리스', en: 'Tetris' },
  { id: 'minesweeper', height: 520, ko: '지뢰찾기', en: 'Minesweeper' },
  { id: '2048', height: 720, ko: '2048', en: '2048' },
  { id: 'snake', height: 1070, ko: '스네이크', en: 'Snake' },
  { id: 'memory-game', height: 840, ko: '메모리 게임', en: 'Memory Game' },
  { id: 'typing-game', height: 680, ko: '타자 게임', en: 'Typing Game' },
  { id: 'sudoku', height: 1030, ko: '스도쿠', en: 'Sudoku' },
  { id: 'solitaire', height: 700, ko: '솔리테어', en: 'Solitaire' },
  { id: 'gomoku', height: 920, ko: '오목', en: 'Gomoku' },
  { id: 'block-puzzle', height: 800, ko: '블록 퍼즐', en: 'Block Puzzle' },
];

// 붙여 넣는 쪽(블로그)에서 위젯 높이를 받아 iframe 높이를 맞추는 스크립트. 한 페이지에 여러 개 넣어도 된다.
const RESIZE_SNIPPET =
  `<script>addEventListener("message",function(e){var d=e.data;if(e.origin!=="${'https://toolneat.com'}"||!d||!d.toolneatEmbed)return;` +
  `document.querySelectorAll('iframe[data-toolneat="'+d.toolneatEmbed+'"]').forEach(function(f){if(f.contentWindow===e.source)f.style.height=d.height+"px"})});</script>`;

const LANGS = {
  ko: {
    toolDir: 'tools/game',
    embedDir: 'embed',
    toolPath: (id) => `/tools/game/${id}`,
    embedPath: (id) => `/embed/${id}`,
    htmlLang: 'ko',
    barText: 'Toolneat에서 크게 하기 ↗',
    linkText: (name) => `무료 온라인 ${name}`,
    iframeTitle: (name) => `${name} 게임`,
    section: (name, code) => `
      <section class="mt-8 bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700" id="embed-share">
        <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-2">내 블로그에 ${name} 넣기</h2>
        <p class="text-gray-600 dark:text-gray-400 text-sm mb-4">아래 코드를 복사해서 글쓰기 화면의 HTML 모드에 붙여 넣으면, 이 게임을 글 안에서 바로 할 수 있습니다. 티스토리, 워드프레스, 개인 홈페이지에서 됩니다. 네이버 블로그는 외부 게임 삽입을 막고 있어서 링크만 남습니다.</p>
        <textarea id="embed-code" readonly rows="6" class="w-full font-mono text-xs p-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200" onclick="this.select()">${escapeHtml(code)}</textarea>
        <button type="button" class="btn btn-primary text-sm mt-3" onclick="(function(b){var t=document.getElementById('embed-code');t.select();(navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.reject()).catch(function(){document.execCommand('copy')}).finally(function(){var o=b.textContent;b.textContent='복사했습니다';setTimeout(function(){b.textContent=o},1500)})})(this)">코드 복사</button>
      </section>`,
  },
  en: {
    toolDir: 'en/tools/game',
    embedDir: 'en/embed',
    toolPath: (id) => `/en/tools/game/${id}`,
    embedPath: (id) => `/en/embed/${id}`,
    htmlLang: 'en',
    barText: 'Play full size on Toolneat ↗',
    linkText: (name) => `Free online ${name}`,
    iframeTitle: (name) => `${name} game`,
    section: (name, code) => `
      <section class="mt-8 bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700" id="embed-share">
        <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-2">Embed ${name} on your site</h2>
        <p class="text-gray-600 dark:text-gray-400 text-sm mb-4">Copy the code below and paste it into the HTML view of your post or page. It works on WordPress, Blogger and most site builders that allow iframes.</p>
        <textarea id="embed-code" readonly rows="6" class="w-full font-mono text-xs p-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200" onclick="this.select()">${escapeHtml(code)}</textarea>
        <button type="button" class="btn btn-primary text-sm mt-3" onclick="(function(b){var t=document.getElementById('embed-code');t.select();(navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.reject()).catch(function(){document.execCommand('copy')}).finally(function(){var o=b.textContent;b.textContent='Copied';setTimeout(function(){b.textContent=o},1500)})})(this)">Copy code</button>
      </section>`,
  },
};

const MARK_START = '<!-- embed-share:start -->';
const MARK_END = '<!-- embed-share:end -->';

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function embedCode(L, g, name) {
  const toolUrl = SITE + L.toolPath(g.id);
  return (
    `<iframe src="${SITE}${L.embedPath(g.id)}" data-toolneat="${g.id}" width="100%" height="${g.height}" ` +
    `style="max-width:800px;border:0;border-radius:12px;display:block" loading="lazy" title="${L.iframeTitle(name)}"></iframe>\n` +
    `<p style="font-size:13px;margin-top:6px"><a href="${toolUrl}">${L.linkText(name)}</a> · Toolneat</p>\n` +
    RESIZE_SNIPPET
  );
}

// 게임 영역이 끝나는 곳 = 설명 섹션 시작. 한국어 페이지엔 주석이 있고 영어 페이지엔 없어서 둘 다 본다.
// 퍼가기 섹션이 이미 들어가 있으면 그 시작점이 가장 앞이다.
function afterCard(html) {
  const cardStart = html.search(/<div class="card game-container"[^>]*>/);
  if (cardStart < 0) return -1;
  const found = [
    html.indexOf(MARK_START, cardStart),
    html.indexOf('<!-- Description Section -->', cardStart),
    html.indexOf('<section', cardStart),
  ].filter((i) => i >= 0);
  return found.length ? Math.min(...found) : -1;
}

function extract(html, file) {
  const styles = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
  const cardStart = html.search(/<div class="card game-container"[^>]*>/);
  const cardEnd = afterCard(html);
  const mainEnd = html.indexOf('</main>');
  if (cardStart < 0 || cardEnd < 0 || mainEnd < 0) throw new Error(`게임 영역을 못 찾음: ${file}`);
  const card = html.slice(cardStart, cardEnd).trim();
  // </main> 뒤의 인라인 스크립트 중 src 없는 것 = 게임 스크립트
  const after = html.slice(mainEnd);
  const scripts = [...after.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  if (!scripts.length) throw new Error(`게임 스크립트를 못 찾음: ${file}`);
  const css = (html.match(/<link rel="stylesheet" href="([^"]+)"/) || [])[1] || '/assets/css/style.css';
  return { styles, card, scripts, css };
}

function embedPage(L, g, name, parts) {
  const toolUrl = SITE + L.toolPath(g.id);
  return `<!DOCTYPE html>
<html lang="${L.htmlLang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${name} - Toolneat</title>
  <meta name="robots" content="noindex, follow">
  <link rel="canonical" href="${toolUrl}">
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="stylesheet" href="${parts.css}">
  <script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}',{page_path:'${L.embedPath(g.id)}',page_referrer:document.referrer});</script>
  <style>${parts.styles}</style>
  <style>
    html, body { margin: 0; background: transparent; }
    body { font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; }
    .embed-wrap .card { margin: 0; box-shadow: none; }
    /* 조작법 설명은 원본 페이지에서 보게 하고, 위젯은 게임만 */
    .embed-wrap .game-container > .mt-6.text-sm { display: none; }
    .embed-bar { display: flex; justify-content: flex-end; padding: 6px 4px 0; font-size: 12px; }
    .embed-bar a { color: #2563eb; text-decoration: none; }
    .embed-bar a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <div class="embed-wrap">
${parts.card}
  </div>
  <div class="embed-bar"><a href="${toolUrl}?utm_source=embed&amp;utm_medium=widget" target="_blank" rel="noopener">${L.barText}</a></div>
${parts.scripts.map((s) => `  <script>${s}</script>`).join('\n')}
  <script>
    // 붙인 쪽(블로그)에 실제 높이를 알려 iframe 이 잘리거나 남지 않게 한다
    (function () {
      if (window.parent === window) return;
      var bar = document.querySelector('.embed-bar'), last = 0;
      function send() {
        var h = Math.ceil(bar.getBoundingClientRect().bottom + window.scrollY) + 4;
        if (Math.abs(h - last) < 2) return;
        last = h;
        window.parent.postMessage({ toolneatEmbed: '${g.id}', height: h }, '*');
      }
      if (window.ResizeObserver) new ResizeObserver(send).observe(document.body);
      window.addEventListener('load', send);
      window.addEventListener('resize', send);
      send();
    })();
  </script>
</body>
</html>
`;
}

function insertSection(html, sectionHtml) {
  const block = `${MARK_START}${sectionHtml}\n      ${MARK_END}\n\n      `;
  const s = html.indexOf(MARK_START);
  if (s >= 0) {
    const e = html.indexOf(MARK_END, s);
    // 기존 블록 + 뒤따르는 공백까지 교체
    let tail = e + MARK_END.length;
    while (/\s/.test(html[tail] || '')) tail++;
    return html.slice(0, s) + block + html.slice(tail);
  }
  const at = afterCard(html);
  if (at < 0) throw new Error('퍼가기 섹션 넣을 위치를 못 찾음');
  return html.slice(0, at) + block + html.slice(at);
}

let made = 0;
for (const [lang, L] of Object.entries(LANGS)) {
  fs.mkdirSync(path.join(ROOT, L.embedDir), { recursive: true });
  for (const g of GAMES) {
    const file = path.join(ROOT, L.toolDir, `${g.id}.html`);
    if (!fs.existsSync(file)) continue;
    const name = g[lang];
    let html = fs.readFileSync(file, 'utf8');
    const parts = extract(html, file);
    fs.writeFileSync(path.join(ROOT, L.embedDir, `${g.id}.html`), embedPage(L, g, name, parts));
    const next = insertSection(html, L.section(name, embedCode(L, g, name)));
    if (next !== html) fs.writeFileSync(file, next);
    made++;
  }
}
console.log(`embed: ${made}개 생성`);
