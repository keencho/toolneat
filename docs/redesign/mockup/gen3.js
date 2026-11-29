// 시안 생성기. 확정안은 E. 문구는 content.js, 게임 미리보기 그림은 thumbs.js. 실행: node gen3.js → set3/ 에 20쪽 + index.html
const fs = require('fs');
const path = require('path');
const THUMBS = require('./thumbs.js');
const { B, G, GL, GL_LEDE, GL_TABLE_INTRO, GL_FAQ, BL } = require('./content.js');
const byline = (t) => `<p style="font-size:13.5px;color:var(--dim);margin:0 0 14px;padding-bottom:14px;border-bottom:1px solid var(--line)">${t}</p>`;
const OUT = path.join(__dirname, 'set3');
fs.mkdirSync(OUT, { recursive: true });

/* ───────── 공통 틀 ───────── */
const NAV = ['개발 도구', '생활 도구', 'PDF 도구', '게임', '블로그'];
const page = (title, set, kind, body, navOn) => `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><link rel="stylesheet" href="../mock2.css">
<script>try{if(localStorage.getItem('m-theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}</script>
<style>.setbar{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.setbar a{text-decoration:none;font-size:13px;padding:0 4px}.setbar a.on{font-weight:750;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}</style>
</head><body>
<div class="note"><div class="wrap setbar"><b>시안 ${set}</b>${[['tool', '도구'], ['game', '게임'], ['list', '게임 목록'], ['blog', '블로그']].map(([k, n]) => `<a href="${set}-${k}.html" class="${k === kind ? 'on' : ''}">${n}</a>`).join('')}<span style="flex:1"></span><a href="index.html">순위로 돌아가기</a></div></div>
<header class="top"><div class="wrap bar">
  <a class="logo" href="index.html"><i>t</i>toolneat</a>
  <nav class="nav">${NAV.map((n) => `<a href="#" class="${n === navOn ? 'on' : ''}">${n}</a>`).join('')}</nav>
  <div class="right"><span class="find">도구 검색 <kbd>Ctrl K</kbd></span><span class="find" style="min-width:0">한국어 / EN</span><button class="ib" onclick="t()" aria-label="밝기">◐</button></div>
</div></header>
${body}
<footer class="foot"><div class="wrap" style="display:flex;gap:18px;flex-wrap:wrap"><b style="color:var(--ink)">toolneat</b><span>가입 없이 바로 쓰는 무료 웹 도구 모음</span><span style="flex:1"></span><a href="#">소개</a><a href="#">문의</a><a href="#">개인정보처리방침</a><a href="#">이용약관</a></div></footer>
<script>
function t(){const d=document.documentElement.classList.toggle('dark');try{localStorage.setItem('m-theme',d?'dark':'light')}catch(e){}}
const secs=[...document.querySelectorAll('[data-toc]')],links=[...document.querySelectorAll('.toc a')];
if(secs.length&&links.length){const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id))})},{rootMargin:'-20% 0px -70% 0px'});secs.forEach(s=>io.observe(s));}
document.querySelectorAll('.seg').forEach(s=>s.addEventListener('click',e=>{const b=e.target.closest('b');if(!b)return;s.querySelectorAll('b').forEach(x=>x.classList.toggle('on',x===b))}));
</script></body></html>`;
const head = (crumb, h1, p, lifted) => `<div class="top"><div class="wrap head${lifted ? ' lifted' : ''}"><div class="crumb">${crumb}</div><h1>${h1}</h1><p>${p}</p></div></div>`;
const ad = (cls, size) => `<div class="ad ${cls}"><div>광고 자리<small>${size}, 승인 전에는 숨김</small></div></div>`;
const sec = (id, h, b) => `<section id="${id}" data-toc><h2>${h}</h2>${b}</section>`;
const toc = (list, label = '이 페이지') => `<div class="card toc"><h4>${label}</h4>${list.map(([id, h], i) => `<a href="#${id}" class="${i ? '' : 'on'}">${h}</a>`).join('')}</div>`;
const rel = (list, title) => `<div class="card links"><h4>${title}</h4>${list.map(([n, d]) => `<a href="#">${n}<span>${d}</span></a>`).join('')}</div>`;
const relLine = (list, title) => `<p style="margin:36px 0 0;font-size:15px"><b>${title}</b>&nbsp;&nbsp;${list.map(([n]) => `<a href="#" style="margin-right:14px">${n}</a>`).join('')}</p>`;

/* ───────── 문구: Base64 ───────── */
const B_OLD = {
  h1: 'Base64 인코딩/디코딩',
  lede: '글자를 Base64로 바꾸거나 Base64를 원래 글자로 되돌립니다. 한글과 이모지도 깨지지 않습니다.',
  tool: `<div class="tools-row"><span class="seg"><b class="on">인코딩</b><b>디코딩</b></span><label class="chk"><input type="checkbox"> URL-safe</label><label class="chk"><input type="checkbox" checked> 입력하면 바로 변환</label><span class="sp"></span><button class="btn">맞바꾸기</button><button class="btn">지우기</button></div>
  <div class="two"><div><div class="lbl">원래 글자</div><textarea class="area">안녕하세요 toolneat 👋</textarea><div class="meta"><span>15자, 30바이트</span><span>UTF-8</span></div></div>
  <div><div class="lbl">Base64 <a href="#">복사</a></div><textarea class="area" readonly>7JWI64WV7ZWY7IS47JqUIHRvb2xuZWF0IPCfkYs=</textarea><div class="meta"><span>40자</span><span>원래보다 33% 큼</span></div></div></div>`,
  intro: `<p style="font-size:17px">Base64는 이진 데이터를 영문자와 숫자, <code>+</code>, <code>/</code> 기호만으로 적는 표기법입니다. 이 도구는 입력을 UTF-8로 읽어 바꾸고, 변환은 브라우저 안에서 끝납니다.</p>`,
  secs: [
    ['where', 'Base64를 만나는 곳', `<p>웹 페이지에 작은 이미지를 파일 없이 넣는 data URI가 대표적입니다. <code>data:image/png;base64,</code> 뒤에 이미지 내용이 Base64로 붙습니다. 요청이 한 번 줄어드는 대신 크기가 3분의 1가량 커지므로 아이콘처럼 작은 이미지에만 씁니다.</p>
      <p>API를 다룰 때는 Basic 인증 헤더에서 자주 봅니다. 아이디와 비밀번호를 콜론으로 이어 인코딩한 값이라 HTTPS가 아닌 연결에서는 누구나 원래 값을 읽을 수 있습니다.</p>
      <p>JWT 토큰의 가운데 조각도 Base64입니다. 그 조각만 붙여 넣고 URL-safe를 켠 채 디코딩하면 토큰에 담긴 사용자 정보와 만료 시각이 JSON으로 보입니다.</p>`],
    ['broken', '디코딩이 안 되거나 글자가 깨질 때', `<table><tr><th style="width:36%">이런 일이 생기면</th><th>원인과 해결</th></tr>
      <tr><td>한글이 <code>ì•ˆ</code> 같은 글자로 나온다</td><td>원래 값을 만든 쪽이 EUC-KR 같은 다른 문자 코드를 썼습니다. 이 도구는 UTF-8 기준이라 그쪽에서 UTF-8로 다시 만들어야 합니다.</td></tr>
      <tr><td>끝에 <code>=</code>가 한두 개 붙는다</td><td>정상입니다. 3바이트 단위로 자르고 남은 자리를 채운 표시이며, URL-safe를 켜면 붙지 않습니다.</td></tr>
      <tr><td>올바른 Base64가 아니라는 오류가 난다</td><td>복사하다 줄바꿈이나 공백이 끼었거나, <code>-</code>와 <code>_</code>가 들어간 URL-safe 값입니다. URL-safe를 켜고 다시 넣어 보세요.</td></tr>
      <tr><td>메일 원문에서 복사한 값이 풀리지 않는다</td><td>메일은 76자마다 줄을 바꿔 보냅니다. 줄바꿈을 모두 지우고 넣으면 풀립니다.</td></tr></table>`],
    ['faq', '자주 묻는 질문', `<div class="qa"><details open><summary>Base64로 바꾸면 비밀번호를 숨길 수 있나요?</summary><p>숨길 수 없습니다. 키 없이 누구나 되돌릴 수 있는 표기라서, 숨겨야 하는 값은 암호화하고 비밀번호 저장에는 해시를 씁니다.</p></details>
      <details><summary>입력한 글자가 서버에 남나요?</summary><p>남지 않습니다. 변환은 이 페이지 안의 스크립트가 처리하고 어디로도 보내지 않습니다.</p></details>
      <details><summary>파일을 Base64로 바꾸려면 어떻게 하나요?</summary><p>이 도구는 글자만 받습니다. macOS와 Linux에서는 <code>base64 파일명</code>, Windows에서는 <code>certutil -encode 파일명 결과.txt</code> 명령으로 바꿀 수 있습니다.</p></details></div>`],
  ],
  rel: [['URL 인코딩', '주소에 넣을 글자'], ['JWT 디코더', '토큰 내용 보기'], ['해시 생성기', 'SHA-256 등'], ['HTML 엔티티', '특수문자 바꾸기'], ['텍스트 이스케이프', 'JSON 문자열']],
  cat: ['Base64 인코딩', 'URL 인코딩', 'HTML 엔티티', 'JSON 포매터', 'JWT 디코더', '해시 생성기', 'UUID 생성기', '정규식 테스터', '타임스탬프 변환기'],
};
const bDoc = byline(B.by) + B.intro + B.secs.map(([i, h, b]) => sec(i, h, b)).join('');

/* ───────── 문구: 2048 ───────── */
const TILE = { 2: ['var(--sunk)', 'var(--ink)'], 4: ['#e1e1dd', '#18191c'], 8: ['#ffc89e', '#5a2508'], 16: ['#ffa66b', '#4a1f06'], 32: ['#ff8a3d', '#fff'], 64: ['#d9480f', '#fff'], 128: ['#bf3f0c', '#fff'], 256: ['#a3360b', '#fff'], 512: ['#842c0b', '#fff'], 1024: ['#2e3035', '#ff8a3d'], 2048: ['#18191c', '#ff8a3d'] };
const GRID = [2, 4, 8, 2, 0, 16, 32, 4, 0, 64, 128, 8, 2, 256, 512, 2048];
const board = (size) => `<div style="width:min(${size}px,100%);aspect-ratio:1;background:var(--line);border-radius:12px;padding:10px;display:grid;grid-template-columns:repeat(4,1fr);gap:10px">${GRID.map((v) => { const [bg, fg] = TILE[v] || ['color-mix(in srgb,var(--surface) 60%,var(--line))', 'var(--ink)']; return `<div style="border-radius:8px;background:${bg};color:${fg};display:grid;place-items:center;font-weight:800;font-size:${v >= 1000 ? 26 : v >= 100 ? 30 : 36}px;letter-spacing:-.03em">${v || ''}</div>`; }).join('')}</div>`;
const G_OLD = {
  lede: '같은 숫자 타일을 밀어 합쳐 2048을 만드세요. 방향키나 손가락으로 밉니다.',
  intro: `<p style="font-size:17px">4×4 판에서 타일을 밀어 같은 숫자끼리 합치는 퍼즐입니다. 2014년 이탈리아 개발자 가브리엘레 치룰리가 공개한 뒤 널리 퍼졌고, 여기서는 설치 없이 바로 할 수 있습니다.</p>`,
  secs: [
    ['move', '타일이 움직이고 합쳐지는 방식', `<p>한 번 밀면 모든 타일이 그 방향 끝까지 미끄러집니다. 같은 숫자 두 개가 부딪히면 하나로 합쳐지며 숫자가 두 배가 되고, 그만큼 점수가 오릅니다. 8과 8이 합쳐지면 16점이 더해지는 식입니다.</p><p>밀 때마다 빈칸 하나에 2가 새로 생기고, 열 번에 한 번꼴로 4가 나옵니다. 빈칸이 없고 이웃한 같은 숫자도 없으면 판이 끝납니다.</p>`],
    ['plan', '점수가 잘 나오는 운영', `<p>가장 큰 타일을 한 구석에 두고 끝까지 옮기지 않는 방법이 가장 널리 쓰입니다. 왼쪽 아래를 정했다면 아래 줄이 비지 않게 관리하고, 위로 미는 동작은 다른 방향이 모두 막혔을 때만 씁니다. 구석의 큰 타일이 끌려 나오는 일이 대부분 위로 밀 때 생기기 때문입니다.</p><p>큰 타일 옆에는 그다음으로 큰 수를 차례로 놓습니다. 128 옆에 64, 그 옆에 32가 놓여 있으면 32 하나만 더 만들어도 줄줄이 합쳐집니다.</p>`],
    ['faq', '자주 묻는 질문', `<div class="qa"><details open><summary>2048을 만들면 게임이 끝나나요?</summary><p>끝나지 않습니다. 계속 밀어서 4096이나 8192를 노릴 수 있습니다.</p></details><details><summary>최고 점수는 어디에 저장되나요?</summary><p>지금 쓰는 브라우저에만 저장됩니다. 시크릿 창이나 다른 기기에서는 처음부터 시작합니다.</p></details><details><summary>방금 둔 수를 되돌릴 수 있나요?</summary><p>되돌리기는 없습니다. 실수한 판은 그대로 이어 가야 합니다.</p></details></div>`],
  ],
  rel: [['테트리스', '블록 쌓기'], ['블록 퍼즐', '9×9 판'], ['스도쿠', '숫자 퍼즐'], ['지뢰찾기', '숫자로 추리'], ['기억력 테스트', '카드 짝 맞추기']],
};
const gDoc = byline(G.by) + G.intro + G.secs.map(([i, h, b]) => sec(i, h, b)).join('');
const score = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${[['점수', '7,412'], ['최고', '23,880']].map(([a, b]) => `<div style="background:var(--sunk);border:1px solid var(--line);border-radius:8px;padding:8px 12px"><div style="font-size:12px;color:var(--dim)">${a}</div><div style="font-size:22px;font-weight:800;font-variant-numeric:tabular-nums">${b}</div></div>`).join('')}</div>`;
const keys = `<p style="margin:0;font-size:14.5px;color:var(--dim)">방향키나 WASD로 밀기<br>휴대폰은 화면을 쓸어서 밀기<br>N 키로 새 게임</p>`;

/* ───────── 문구: 게임 목록 ───────── */
const GL_OLD = [['2048', '숫자 타일을 밀어 합치기', '5~15분', '방향키, 쓸기', '편함'], ['테트리스', '떨어지는 블록으로 줄 지우기', '3~20분', '방향키, 스페이스', '화면 버튼'], ['지뢰찾기', '숫자를 보고 지뢰 위치 추리', '1~10분', '클릭, 길게 누르기', '편함'], ['스네이크', '먹이를 먹을수록 길어지는 뱀', '1~5분', '방향키, 쓸기', '편함'], ['기억력 테스트', '뒤집힌 카드 짝 맞추기', '1~3분', '클릭', '편함'], ['스도쿠', '9×9 숫자 퍼즐, 난이도 셋', '10~40분', '클릭과 숫자 키', '편함'], ['솔리테어', '클론다이크 카드 정리', '5~15분', '끌기, 누르기', '보통'], ['오목', '컴퓨터나 친구와 두는 오목', '5~20분', '클릭', '편함'], ['블록 퍼즐', '조각을 놓아 줄과 칸 지우기', '5~20분', '끌기', '편함'], ['타자 게임', '떨어지는 낱말을 쳐서 없애기', '2~5분', '키보드', '키보드 필요']];
const glTable = `<table><tr><th>게임</th><th>한 판</th><th>조작</th><th>휴대폰</th></tr>${GL.map(([n, , t, c, m]) => `<tr><td><a href="#">${n}</a></td><td>${t}</td><td>${c}</td><td>${m}</td></tr>`).join('')}</table>`;
const glFaq = GL_FAQ;
const glHead = head('홈', '게임', GL_LEDE);
const tiles = (cols) => `<div style="display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));gap:16px">${GL.map(([n, d, t]) => `<a href="#" style="text-decoration:none;display:block"><div style="aspect-ratio:16/10;background:var(--sunk);border-radius:var(--r2);display:grid;place-items:center">${THUMBS[n] || ''}</div><div style="padding:10px 2px 0"><b>${n}</b><div style="font-size:14px;color:var(--dim)">${d}</div><div style="font-size:12.5px;color:var(--faint);margin-top:4px">한 판 ${t}</div></div></a>`).join('')}</div>`;
const rows3 = `<div class="rows">${GL.map(([n, d]) => `<a class="row" href="#"><b>${n}</b><span>${d}</span></a>`).join('')}</div>`;
const filters = `<div style="margin-bottom:18px"><span class="seg"><b class="on">전체 10</b><b>5분 안쪽</b><b>오래 하는 것</b><b>휴대폰에 좋음</b></span></div>`;

/* ───────── 문구: 블로그 ───────── */
const BL_OLD = {
  h1: '타임스탬프와 시간대 이해하기', meta: '2026년 3월 28일 작성, 8분 분량',
  secs: [
    ['count', '1970년부터 센 초', `<p>Unix 타임스탬프는 1970년 1월 1일 0시(UTC)부터 지금까지 흐른 초를 센 숫자입니다.</p><pre>1970-01-01 00:00:00 UTC   0
2000-01-01 00:00:00 UTC   946684800
2026-03-28 00:00:00 UTC   1774656000</pre><p>날짜 문자열은 사람이 읽기 편하지만, 두 시각의 차이나 순서를 따질 때는 숫자 하나가 훨씬 다루기 쉽습니다. 차이는 빼기 한 번으로 나옵니다.</p>`],
    ['ms', '10자리와 13자리가 섞이는 이유', `<p>JavaScript의 <code>Date.now()</code>는 밀리초를 돌려줍니다. 초 단위를 쓰는 서버와 값을 주고받다 보면 10자리(초)와 13자리(밀리초)가 섞이고, 날짜가 1970년이나 5만 년 뒤로 찍히는 버그가 생깁니다. 받은 값이 1조보다 크면 밀리초로 보면 됩니다.</p>`],
    ['tz', 'UTC, GMT, KST', `<p>저장은 UTC로 하고, 화면에 보여 줄 때만 사용자 시간대로 바꾸는 방식이 가장 안전합니다. 한국 시간(KST)은 UTC보다 9시간 빠르고 서머타임이 없어서 계산이 단순합니다.</p>`],
    ['dst', '서머타임이 있는 나라와 일할 때', `<p>미국과 유럽은 1년에 두 번 시계를 한 시간씩 옮깁니다. 그날은 하루가 23시간이나 25시간이 되어, 하루를 86400초로 놓고 계산한 예약이 한 시간 밀립니다. 반복 일정은 초를 더하지 말고 날짜 단위로 계산하는 라이브러리를 써야 합니다.</p>`],
  ],
  rel: [['타임스탬프 변환기', '숫자를 날짜로'], ['D-Day 계산기', '날짜 사이 일수'], ['Cron 표현식 생성기', '예약 시각'], ['JSON 포매터', 'API 응답 정리']],
};
const blDoc = `<article class="doc" style="font-size:17px;line-height:1.8">${BL.secs.map(([i, h, b]) => sec(i, h, b)).join('')}</article>`;
const tryBox = `<div class="panel pad" style="margin-top:40px;display:flex;gap:14px;align-items:center;flex-wrap:wrap"><b style="flex:1;min-width:200px">이 숫자가 몇 시인지 바로 보기</b><input class="area" style="min-height:0;height:40px;width:240px;resize:none" value="1774656000"><button class="btn p">날짜로 바꾸기</button></div>`;

/* ───────── 세트 ───────── */
const S = {};
// A: 오른쪽 레일 (본문 + 끝까지 따라오는 오른쪽 칸)
S.A = {
  tool: `${head('홈 / 개발 도구', B.h1, B.lede, true)}<main class="wrap lift"><div class="panel pad">${B.tool}</div>${ad('wide', '728×90 반응형')}
    <div style="display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:40px"><article class="doc">${bDoc}</article><aside class="rail">${toc(B.secs)}${rel(B.rel, '같이 쓰는 도구')}${ad('r', '300×250')}</aside></div></main>`,
  game: `${head('홈 / 게임', '2048', G.lede)}<main class="wrap" style="display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:28px;margin-top:28px"><div>
    <div class="panel" style="display:grid;justify-items:center;gap:14px;padding:28px"><div style="display:flex;width:min(440px,100%);justify-content:space-between"><span class="seg"><b class="on">4×4</b><b>5×5</b></span><button class="btn p">새 게임</button></div>${board(440)}</div>
    <article class="doc" style="margin-top:44px">${gDoc}</article></div>
    <aside class="rail"><div class="card">${score}</div><div class="card"><h4>조작</h4>${keys}</div><div class="card"><h4>내 블로그에 넣기</h4><p style="margin:0 0 10px;font-size:14px;color:var(--dim)">코드를 붙여 넣으면 글 안에서 바로 할 수 있습니다.</p><button class="btn">퍼가기 코드 복사</button></div>${rel(G.rel, '다른 게임')}${ad('r', '300×250, 판에서 150px 이상')}</aside></main>`,
  list: `${glHead}<main class="wrap" style="margin-top:24px">${filters}${tiles(5)}${ad('wide', '728×90 반응형')}
    <div class="doc" style="display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:44px"><section style="margin:0;padding:0;border:0"><h2>한 판에 걸리는 시간</h2><p>${GL_TABLE_INTRO}</p>${glTable}</section><section style="margin:0;padding:0;border:0"><h2>자주 묻는 질문</h2>${glFaq}</section></div></main>`,
  blog: `${head('홈 / 블로그', BL.h1, BL.meta)}<main class="wrap" style="display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:44px;margin-top:36px"><div>${blDoc}${tryBox}</div><aside class="rail">${toc(BL.secs, '이 글의 순서')}${rel(BL.rel, '이 글에 나온 도구')}${ad('r', '300×250')}</aside></main>`,
};
// B: 3칸 (왼쪽 목차 | 본문 | 오른쪽 칸)
S.B = {
  tool: `${head('홈 / 개발 도구', B.h1, B.lede, true)}<main class="wrap lift"><div class="panel pad">${B.tool}</div>
    <div style="display:grid;grid-template-columns:180px minmax(0,1fr) 260px;gap:40px;margin-top:44px"><aside class="rail">${toc(B.secs).replace('class="card toc"', 'class="toc"')}</aside><article class="doc">${bDoc}</article><aside class="rail">${rel(B.rel, '같이 쓰는 도구')}${ad('r', '300×250')}</aside></div></main>`,
  game: `${head('홈 / 게임', '2048', G.lede)}<main class="wrap" style="margin-top:28px"><div style="display:grid;grid-template-columns:240px minmax(0,1fr) 240px;gap:28px;align-items:start">
    <div class="card"><h4>조작</h4>${keys}<h4 style="margin-top:16px">이번 판</h4><p style="margin:0;font-size:14.5px;color:var(--dim)">가장 큰 타일 2048<br>214번 밀었음</p></div>
    <div class="panel" style="display:grid;justify-items:center;gap:14px;padding:28px">${board(460)}<div style="display:flex;gap:8px"><button class="btn p">새 게임</button><span class="seg"><b class="on">4×4</b><b>5×5</b></span></div></div>
    <div style="display:grid;gap:14px"><div class="card">${score}</div><div class="card"><h4>내 블로그에 넣기</h4><button class="btn">퍼가기 코드 복사</button></div></div></div>
    <div style="display:grid;grid-template-columns:180px minmax(0,1fr) 260px;gap:40px;margin-top:44px"><aside class="rail">${toc(G.secs).replace('class="card toc"', 'class="toc"')}</aside><article class="doc">${gDoc}</article><aside class="rail">${rel(G.rel, '다른 게임')}${ad('r', '300×250')}</aside></div></main>`,
  list: `${glHead}<main class="wrap" style="margin-top:24px"><div style="display:grid;grid-template-columns:180px minmax(0,1fr);gap:36px"><aside class="rail"><div class="toc"><h4 style="margin:0 0 8px;font-size:13px;color:var(--dim)">고르기</h4><a class="on" href="#">전체 10</a><a href="#">5분 안쪽</a><a href="#">오래 하는 것</a><a href="#">휴대폰에 좋음</a></div></aside>
    <div>${tiles(2)}${ad('wide', '728×90 반응형')}<div class="doc"><section style="margin:0;padding:0;border:0"><h2>한 판에 걸리는 시간</h2>${glTable}</section><section><h2>자주 묻는 질문</h2>${glFaq}</section></div></div></div></main>`,
  blog: `${head('홈 / 블로그', BL.h1, BL.meta)}<main class="wrap" style="display:grid;grid-template-columns:200px minmax(0,1fr) 270px;gap:44px;margin-top:36px"><aside class="rail">${toc(BL.secs, '목차').replace('class="card toc"', 'class="toc"')}</aside><div>${blDoc}${tryBox}</div><aside class="rail">${rel(BL.rel, '이 글에 나온 도구')}${ad('r', '300×250')}</aside></main>`,
};
// C: 오른쪽 칸 없이 두 단 (설명을 두 칸으로 나눠 폭을 채움)
S.C = {
  tool: `${head('홈 / 개발 도구', B.h1, B.lede, true)}<main class="wrap lift"><div class="panel pad">${B.tool}</div>
    <div style="max-width:880px;margin:40px 0 0">${B.intro}</div>
    <div class="doc" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:48px;margin-top:20px"><section style="margin:0;padding:0;border:0"><h2>${B.secs[0][1]}</h2>${B.secs[0][2]}</section><section style="margin:0;padding:0;border:0"><h2>${B.secs[2][1]}</h2>${B.secs[2][2]}</section></div>
    <div class="doc" style="margin-top:40px;padding-top:34px;border-top:1px solid var(--line)"><h2>${B.secs[1][1]}</h2>${B.secs[1][2]}</div>${ad('wide', '728×90 반응형')}
    <h2 style="font-size:17px;margin:0 0 4px">같이 쓰는 도구</h2><div class="rows" style="grid-template-columns:repeat(5,minmax(0,1fr));gap:0 24px">${B.rel.map(([n, d]) => `<a class="row" href="#"><b>${n}</b><span>${d}</span></a>`).join('')}</div></main>`,
  game: `${head('홈 / 게임', '2048', G.lede, true)}<main class="wrap lift"><div class="panel" style="display:grid;grid-template-columns:minmax(0,520px) minmax(0,1fr)"><div style="padding:28px;border-right:1px solid var(--line)">${board(460)}</div>
    <div style="padding:28px;display:grid;gap:16px;align-content:start">${score}<div style="display:flex;gap:8px"><button class="btn p">새 게임</button><span class="seg"><b class="on">4×4</b><b>5×5</b></span></div><div><div class="lbl">조작</div>${keys}</div><div style="padding-top:14px;border-top:1px solid var(--line)"><button class="btn">블로그에 넣기</button></div></div></div>
    ${ad('wide', '728×90, 판에서 150px 이상')}<div style="max-width:880px">${G.intro}</div><div class="doc" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:36px;margin-top:16px">${G.secs.map(([i, h, b]) => `<div><h2>${h}</h2>${b}</div>`).join('')}</div></main>`,
  list: `${glHead}<main class="wrap" style="margin-top:28px">${rows3}${ad('wide', '728×90 반응형')}<div class="doc" style="display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:44px"><section style="margin:0;padding:0;border:0"><h2>한 판에 걸리는 시간</h2>${glTable}</section><section style="margin:0;padding:0;border:0"><h2>자주 묻는 질문</h2>${glFaq}</section></div></main>`,
  blog: `${head('홈 / 블로그', BL.h1, BL.meta)}<main class="wrap" style="margin-top:36px"><div style="max-width:760px;margin:0 auto">${blDoc}${tryBox}</div>${ad('wide', '728×90 반응형')}<h2 style="font-size:17px;margin:0 0 4px">이 글에 나온 도구</h2><div class="rows" style="grid-template-columns:repeat(4,minmax(0,1fr));gap:0 24px">${BL.rel.map(([n, d]) => `<a class="row" href="#"><b>${n}</b><span>${d}</span></a>`).join('')}</div></main>`,
};
// D: 왼쪽 분류 칸 (문서 사이트형)
S.D = {
  tool: `${head('홈 / 개발 도구', B.h1, B.lede)}<main class="wrap" style="display:grid;grid-template-columns:220px minmax(0,1fr);gap:36px;margin-top:28px"><aside class="rail"><div class="card links"><h4>개발 도구 35</h4>${B.cat.map((n, i) => `<a href="#" style="${i ? '' : 'color:var(--p);font-weight:700'}">${n}</a>`).join('')}<a href="#" style="color:var(--dim)">개발 도구 모두 보기</a></div>${toc(B.secs)}</aside>
    <div><div class="panel pad">${B.tool}</div>${ad('wide', '728×90 반응형')}<article class="doc">${bDoc}</article></div></main>`,
  game: `${head('홈 / 게임', '2048', G.lede)}<main class="wrap" style="display:grid;grid-template-columns:220px minmax(0,1fr);gap:36px;margin-top:28px"><aside class="rail"><div class="card links"><h4>게임 10</h4>${['2048', ...GL.slice(1).map((g) => g[0])].map((n, i) => `<a href="#" style="${i ? '' : 'color:var(--p);font-weight:700'}">${n}</a>`).join('')}</div></aside>
    <div><div class="panel" style="display:grid;grid-template-columns:minmax(0,480px) minmax(0,1fr)"><div style="padding:24px;border-right:1px solid var(--line)">${board(430)}</div><div style="padding:24px;display:grid;gap:14px;align-content:start">${score}<button class="btn p" style="justify-self:start">새 게임</button><div><div class="lbl">조작</div>${keys}</div></div></div>${ad('wide', '728×90, 판에서 150px 이상')}<article class="doc">${gDoc}</article></div></main>`,
  list: `${glHead}<main class="wrap" style="display:grid;grid-template-columns:220px minmax(0,1fr);gap:36px;margin-top:28px"><aside class="rail"><div class="card links"><h4>분류</h4><a href="#">개발 도구 35</a><a href="#">생활 도구 58</a><a href="#">PDF 도구 9</a><a href="#" style="color:var(--p);font-weight:700">게임 10</a></div></aside>
    <div>${tiles(2)}${ad('wide', '728×90 반응형')}<div class="doc"><section style="margin:0;padding:0;border:0"><h2>한 판에 걸리는 시간</h2>${glTable}</section><section><h2>자주 묻는 질문</h2>${glFaq}</section></div></div></main>`,
  blog: `${head('홈 / 블로그', BL.h1, BL.meta)}<main class="wrap" style="display:grid;grid-template-columns:220px minmax(0,1fr);gap:44px;margin-top:36px"><aside class="rail">${toc(BL.secs, '이 글의 순서')}${rel(BL.rel, '이 글에 나온 도구')}</aside><div>${blDoc}${tryBox}</div></main>`,
};

// E: 조사 반영 (Omni Calculator 방식) 도구 바로 아래 글쓴이와 목차 띠, 따라 해 보는 예시를 카드로, 오른쪽 칸은 관련 도구와 세로 광고가 끝까지
const chips = (list) => `<nav style="display:flex;gap:6px 22px;flex-wrap:wrap;align-items:baseline;margin:24px 0 34px;padding-bottom:14px;border-bottom:1px solid var(--line);font-size:14.5px"><span style="color:var(--dim)">이 페이지에서</span>${list.map(([id, h]) => `<a href="#${id}" style="text-decoration:none;color:var(--ink)">${h}</a>`).join('')}</nav>`;
const exCard = (C) => sec(C.secs[0][0], C.secs[0][1], C.secs[0][2]);
const eDoc = (C) => `<p style="font-size:13.5px;color:var(--dim);margin:0 0 18px">${C.by}</p>${C.intro}${exCard(C)}${C.secs.slice(1).map(([i, h, b]) => sec(i, h, b)).join('')}`;
S.E = {
  tool: `${head('홈 / 개발 도구', B.h1, B.lede, true)}<main class="wrap lift"><div class="panel pad">${B.tool}</div>${chips(B.secs)}
    <div style="display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:40px"><article class="doc">${eDoc(B)}</article><aside class="rail">${rel(B.rel, '같이 쓰는 도구')}${ad('tall', '300×600')}</aside></div></main>`,
  game: `${head('홈 / 게임', '2048', G.lede, true)}<main class="wrap lift"><div class="panel" style="display:grid;grid-template-columns:minmax(0,1fr) 280px">
    <div style="padding:28px;display:grid;justify-items:center">${board(460)}</div>
    <div style="padding:28px;border-left:1px solid var(--line);display:grid;gap:16px;align-content:start">${score}<div style="display:flex;gap:8px"><button class="btn p">새 게임</button><span class="seg"><b class="on">4×4</b><b>5×5</b></span></div><div><div class="lbl">조작</div>${keys}</div><div style="padding-top:14px;border-top:1px solid var(--line)"><button class="btn">내 블로그에 넣기</button></div></div></div>${chips(G.secs)}
    <div style="display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:40px"><article class="doc">${eDoc(G)}</article><aside class="rail">${rel(G.rel, '다른 게임')}${ad('tall', '300×600, 판에서 150px 이상')}</aside></div></main>`,
  list: `${glHead}<main class="wrap" style="margin-top:24px">${filters}${tiles(5)}
    <div style="display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:40px;margin-top:44px"><div class="doc"><section style="margin:0;padding:0;border:0"><h2>한 판에 걸리는 시간</h2><p>${GL_TABLE_INTRO}</p>${glTable}</section><section><h2>자주 묻는 질문</h2>${glFaq}</section></div><aside class="rail">${ad('tall', '300×600')}</aside></div></main>`,
  blog: `${head('홈 / 블로그', BL.h1, BL.meta)}<main class="wrap" style="margin-top:28px">${chips(BL.secs)}<div style="display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:44px"><div>${blDoc}${tryBox}</div><aside class="rail">${rel(BL.rel, '이 글에 나온 도구')}${ad('tall', '300×600')}</aside></div></main>`,
};

/* ───────── 순위 ───────── */
const RANK = [
  ['E', '조사 반영: 도구 아래 목차 띠 + 예시 카드 + 오른쪽 칸', 1, 'A의 틀에 조사에서 나온 점을 더했어요. 도구 바로 아래에 이 페이지 목차 띠를 두고(Omni Calculator 방식), 글쓴이와 확인 날짜를 밝히고, 실제 숫자로 따라 해 보는 예시를 카드로 눈에 띄게 둬요. 오른쪽 칸은 관련 도구와 세로 광고(300×600)가 끝까지 따라와 빈자리가 없고 광고 수익 자리가 가장 커요.', [5, 5, 4, 5, 5]],
  ['A', '오른쪽 칸 따라오기', 2, '도구와 판이 넓고 오른쪽 칸(목차, 관련 도구, 광고)이 끝까지 따라와요. E와 거의 같지만 목차가 오른쪽 칸에 들어가 광고 자리가 작아지고, 예시가 다른 단락에 묻혀요.', [4, 5, 4, 5, 5]],
  ['B', '3칸 (목차 | 본문 | 오른쪽 칸)', 3, '양옆이 모두 차서 가장 꽉 차 보여요. 대신 본문이 좁아져 표가 답답하고, 노트북(1280px)에서는 세 칸이 빠듯해요.', [4, 5, 3, 4, 4]],
  ['D', '왼쪽 분류 칸 (문서 사이트형)', 4, '다른 도구로 옮겨 다니기 좋아요. 광고 자리가 본문 사이 가로 띠뿐이라 수익 자리가 적고, 왼쪽 목록 때문에 도구 화면이 좁아져요.', [3, 4, 4, 4, 4]],
  ['C', '오른쪽 칸 없이 두 단', 5, '가장 깔끔하고 휴대폰 전환이 쉬워요. 설명을 두 칸에 나눠 읽는 순서가 꼬이고, 세로 광고 자리가 없어요.', [2, 4, 5, 3, 3]],
];
const CRIT = ['광고 자리', '빈자리 없음', '모바일', '읽기 편함', '옮기기 쉬움'];
const KINDS = [['tool', '도구 상세', '개발 도구'], ['game', '게임 상세', '게임'], ['list', '게임 목록', '게임'], ['blog', '블로그 글', '블로그']];
for (const [k, s] of Object.entries(S)) for (const [kind, label, nav] of KINDS) fs.writeFileSync(path.join(OUT, `${k}-${kind}.html`), page(`시안 ${k} ${label}`, k, kind, s[kind], nav));
const dots = (n) => `<b>${n}</b><span style="color:var(--faint)"> / 5</span>`;
fs.writeFileSync(path.join(OUT, 'index.html'), page('toolneat 시안 순위', '-', '', `${head('시안', '시안 5세트와 순위', '세트마다 도구, 게임, 게임 목록, 블로그 4쪽이 있어요. 색과 글꼴은 확정안 그대로이고 배치만 달라요. 문구는 다섯 세트 모두 같고, 조사한 기준(해요체, 실제 숫자 예시, 한 문장에 사실 하나, AI 문장 버릇 빼기)으로 새로 썼어요.')}
<main class="wrap" style="margin-top:28px;display:grid;gap:18px">${RANK.map(([k, name, r, why, sc]) => `<div class="panel pad" style="display:grid;grid-template-columns:72px minmax(0,1fr) 260px;gap:24px;align-items:start${r === 1 ? ';border-color:var(--p)' : ''}">
  <div style="font-size:44px;font-weight:850;line-height:1;color:${r === 1 ? 'var(--p)' : 'var(--faint)'}">${r}위</div>
  <div><h2 style="margin:0 0 6px;font-size:21px">시안 ${k}. ${name}</h2><p style="margin:0 0 12px;color:var(--dim)">${why}</p><div style="display:flex;gap:8px;flex-wrap:wrap">${KINDS.map(([kind, label]) => `<a class="btn${kind === 'tool' && r === 1 ? ' p' : ''}" href="${k}-${kind}.html" style="text-decoration:none">${label}</a>`).join('')}</div></div>
  <table style="width:100%;font-size:13.5px;border-collapse:collapse">${CRIT.map((c, i) => `<tr><td style="padding:3px 0;color:var(--dim)">${c}</td><td style="text-align:right">${dots(sc[i])}</td></tr>`).join('')}</table>
</div>`).join('')}</main>`, ''));
console.log('세트', Object.keys(S).length, '개');
