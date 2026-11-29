#!/usr/bin/env node
/**
 * 도구·게임 페이지를 새 틀(2026-11, 먹 + 공구 주황)로 옮긴다. 여러 번 돌려도 같은 결과(이미 바뀐 페이지는 건너뜀).
 *
 *  도구: 머리 띠(tn-head) → 작업대(tn-work: 도구 패널 + 옆 칸[같은 분류 다른 도구, 광고 자리]) → 설명(tn-doc) → 광고 자리
 *  게임: 머리 띠(tn-flat) → 게임 영역 + 퍼가기(표시 주석 유지, build-embeds 가 찾는다) → 설명 → 광고 자리
 *        게임 옆에는 광고를 두지 않는다 (애드센스: 게임 조작부와 광고 사이 거리)
 *
 * 사용법: node scripts/redesign-tool-pages.js [--only 경로조각] [--dry]
 */
const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');
const { ALL_TOOLS } = require('../assets/js/tools-data.js');

const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
const dry = args.includes('--dry');

const CAT = {
  dev: { ko: '개발 도구', en: 'Dev tools' },
  life: { ko: '생활 도구', en: 'Life tools' },
  pdf: { ko: 'PDF 도구', en: 'PDF tools' },
  game: { ko: '게임', en: 'Games' },
};
const TXT = {
  ko: { home: '홈', crumb: '위치', others: (c) => `다른 ${c}`, ad: '광고' },
  en: { home: 'Home', crumb: 'Breadcrumb', others: (c) => `More ${c.toLowerCase()}`, ad: 'Advertisement' },
};
const MARK_START = '<!-- embed-share:start -->';
const MARK_END = '<!-- embed-share:end -->';

function files() {
  const out = [];
  for (const [base, lang] of [['tools', 'ko'], ['en/tools', 'en']]) {
    for (const cat of Object.keys(CAT)) {
      const dir = path.join(ROOT, base, cat);
      if (!fs.existsSync(dir)) continue;
      for (const f of fs.readdirSync(dir)) {
        if (f.endsWith('.html') && f !== 'index.html') out.push({ file: path.join(dir, f), rel: `${base}/${cat}/${f}`, lang, cat, id: f.replace(/\.html$/, '') });
      }
    }
  }
  return out;
}

function others(cat, id, lang) {
  const list = ALL_TOOLS.filter((t) => t.category === cat);
  const i = list.findIndex((t) => t.id === id);
  const picked = [];
  for (let k = 1; k <= list.length && picked.length < 6; k++) {
    const t = list[(Math.max(i, 0) + k) % list.length];
    if (t.id !== id) picked.push(t);
  }
  return picked.map((t) => `<a href="${lang === 'en' ? '/en' : ''}${t.path}">${t.name[lang] || t.name.ko}</a>`).join('');
}

const ad = (kind, lang) => `<div class="tn-ad ${kind}" aria-hidden="true"><span>${TXT[lang].ad}</span><div></div></div>`;

function transform(html, { lang, cat, id }) {
  const m = html.match(/<main\b[^>]*>[\s\S]*<\/main>/);
  if (!m) throw new Error('main 없음');
  if (m[0].includes('tn-head')) return null; // 이미 바뀜

  const $ = cheerio.load(m[0], null, false);
  const cm = $('main > .container-main').first();
  if (!cm.length) throw new Error('container-main 없음');

  const nodes = cm.contents().toArray();
  const headIdx = nodes.findIndex((n) => n.type === 'tag' && $(n).find('h1').length);
  if (headIdx < 0) throw new Error('h1 묶음 없음');
  const head = $(nodes[headIdx]);
  const h1 = head.find('h1').first();
  const lede = head.find('p').first();

  // 제목 묶음 뒤: 도구 본체(앞쪽 블록들) / 설명(첫 section 부터, 단 본체 블록이 하나 이상 나온 뒤)
  const tool = [];
  const doc = [];
  let embed = [];
  let seenBlock = false;
  let inDoc = false;
  let inEmbed = false;
  for (const n of nodes.slice(headIdx + 1)) {
    if (n.type === 'comment') {
      const c = `<!--${n.data}-->`;
      if (c === MARK_START) { inEmbed = true; embed.push(MARK_START); continue; }
      if (c === MARK_END) { inEmbed = false; embed.push(MARK_END); continue; }
      continue; // 다른 주석은 버린다
    }
    if (inEmbed) { if (n.type === 'tag') embed.push($.html(n)); continue; }
    if (n.type === 'text') continue;
    if (n.type !== 'tag') continue;
    const el = $(n);
    if (el.hasClass('ad-container')) continue; // 예전 광고 자리
    if (!inDoc && n.name === 'section' && seenBlock) inDoc = true;
    if (inDoc) {
      if (n.name === 'section') el.attr('class', 'tn-sec');
      doc.push($.html(el));
    } else {
      seenBlock = true;
      tool.push($.html(el));
    }
  }
  if (!tool.length) throw new Error('도구 본체 없음');

  const h1Attrs = h1.attr('data-i18n') ? ` data-i18n="${h1.attr('data-i18n')}"` : '';
  const pAttrs = lede.attr('data-i18n') ? ` data-i18n="${lede.attr('data-i18n')}"` : '';
  const home = lang === 'en' ? '/en' : '/';
  const catHref = `${lang === 'en' ? '/en' : ''}/tools/${cat}`;
  const T = TXT[lang];
  const isGame = cat === 'game';

  const headHtml = `
    <div class="tn-head${isGame ? ' tn-flat' : ''}">
      <div class="container-main">
        <nav class="tn-crumb" aria-label="${T.crumb}"><a href="${home}">${T.home}</a><span aria-hidden="true">/</span><a href="${catHref}">${CAT[cat][lang]}</a></nav>
        <h1${h1Attrs}>${h1.html().trim()}</h1>
        ${lede.length ? `<p class="tn-lede"${pAttrs}>${lede.html().trim()}</p>` : ''}
      </div>
    </div>`;

  const docHtml = doc.length ? `\n      <div class="tn-doc">\n        ${doc.join('\n        ')}\n      </div>` : '';
  let body;
  if (isGame) {
    if (!embed.length) embed = [MARK_START, MARK_END]; // build-embeds 가 채운다
    body = `
    <div class="container-main">
      <div class="tn-solo">
        ${tool.join('\n        ')}
        ${embed.join('\n        ')}
      </div>${docHtml}
      ${ad('tn-rect', lang)}
    </div>`;
  } else {
    body = `
    <div class="container-main tn-lift">
      <div class="tn-work">
        <div class="tn-main tn-panel"><div class="tn-panel-body">
        ${tool.join('\n        ')}
        </div></div>
        <aside class="tn-aside">
          <nav class="tn-others" aria-label="${T.others(CAT[cat][lang])}"><h2>${T.others(CAT[cat][lang])}</h2>${others(cat, id, lang)}</nav>
          ${ad('tn-side', lang)}
        </aside>
      </div>${docHtml}
      ${ad('tn-rect', lang)}
    </div>`;
  }

  const newMain = `<main class="flex-1 tn-page">${headHtml}${body}
  </main>`;
  return html.slice(0, m.index) + newMain + html.slice(m.index + m[0].length);
}

let changed = 0;
let skipped = 0;
const errors = [];
for (const f of files()) {
  if (only && !f.rel.includes(only)) continue;
  try {
    const src = fs.readFileSync(f.file, 'utf8');
    const crlf = src.includes('\r\n');
    const out = transform(src.replace(/\r\n/g, '\n'), f);
    if (out === null) { skipped++; continue; }
    if (!dry) fs.writeFileSync(f.file, crlf ? out.replace(/\n/g, '\r\n') : out);
    changed++;
  } catch (e) {
    errors.push(`${f.rel}: ${e.message}`);
  }
}
console.log(`바꿈 ${changed}, 이미 바뀜 ${skipped}, 실패 ${errors.length}${dry ? ' (dry)' : ''}`);
errors.forEach((e) => console.log('  ' + e));
