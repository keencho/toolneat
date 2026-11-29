#!/usr/bin/env node
/**
 * 다시 쓴 설명 글 조각(docs/redesign/copy/<언어>/<분류>/<id>.html)을 도구·게임 페이지에 넣는다.
 *  - 언어 폴더마다 대상 페이지가 정해진다: ko → tools/..., en → en/tools/..., (나중에 zh → zh/tools/... 처럼 폴더만 추가)
 *  - .tn-doc 안을 조각으로 통째로 바꾼다 ("만든 곳" 줄은 넣지 않는다)
 *  - 제목 아래 한 줄 설명(.tn-lede)을 조각의 lede 로 바꾼다 (data-i18n 을 떼서 실행 중 번역이 덮어쓰지 않게)
 *  - "이 페이지에서" 목차 줄은 h2 가 4개 이상인 긴 글에만 만든다
 * 여러 번 돌려도 같은 결과. 분류·홈 조각은 redesign-list-pages.js 가 쓴다.
 * 사용법: node scripts/redesign-apply-copy.js [--lang ko|en|all] [--only 경로조각]
 */
const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');

const ROOT = path.join(__dirname, '..');
const COPY = path.join(ROOT, 'docs/redesign/copy');
const arg = (k) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : null);
const only = arg('--only');
const langArg = arg('--lang') || 'all';

// 언어별 설정. 새 언어는 여기 한 줄 더하면 된다.
const LANGS = {
  ko: { prefix: '', toc: '이 페이지에서' },
  en: { prefix: 'en/', toc: 'On this page' },
};
const TOC_MIN = 4;

function slug(text, used) {
  let s = text.toLowerCase().replace(/[^0-9a-z가-힣ぁ-んァ-ン一-龥\s-]/g, '').trim().replace(/\s+/g, '-').slice(0, 40) || 's';
  let k = s, i = 2;
  while (used.has(k)) k = `${s}-${i++}`;
  used.add(k);
  return k;
}
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

let n = 0, skipped = 0;
for (const [lang, L] of Object.entries(LANGS)) {
  if (langArg !== 'all' && langArg !== lang) continue;
  for (const cat of ['dev', 'life', 'pdf', 'game']) {
    const dir = path.join(COPY, lang, cat);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.html'))) {
      const id = f.replace(/\.html$/, '');
      const rel = `${L.prefix}tools/${cat}/${id}.html`;
      if (only && !rel.includes(only)) continue;
      const page = path.join(ROOT, rel);
      if (!fs.existsSync(page)) { console.log('페이지 없음:', rel); continue; }
      const frag = fs.readFileSync(path.join(dir, f), 'utf8');
      const lede = ((frag.match(/<!--\s*lede:\s*([\s\S]*?)-->/) || [])[1] || '').trim();
      const body = frag.replace(/<!--[\s\S]*?-->/g, '').trim();

      const src = fs.readFileSync(page, 'utf8');
      const crlf = src.includes('\r\n');
      const s = src.replace(/\r\n/g, '\n');
      const m = s.match(/<main\b[^>]*>[\s\S]*<\/main>/);
      if (!m || !m[0].includes('tn-body')) { console.log('E 배치 아님, 건너뜀:', rel); skipped++; continue; }
      const $ = cheerio.load(m[0], null, false);
      const doc = $('.tn-doc').first();
      doc.html(`\n        ${body}\n      `);
      const used = new Set();
      const items = [];
      doc.find('h2').each((_, h) => {
        const $h = $(h);
        const t = $h.text().replace(/\s+/g, ' ').trim();
        const hid = slug(t, used);
        $h.attr('id', hid);
        items.push(`<a href="#${hid}">${esc(t)}</a>`);
      });
      $('nav.tn-tocline').remove();
      if (items.length >= TOC_MIN) $('.tn-body').first().before(`<nav class="tn-tocline" aria-label="${L.toc}"><span>${L.toc}</span>${items.join('')}</nav>\n      `);
      if (lede) { const p = $('.tn-head .tn-lede').first(); p.removeAttr('data-i18n'); p.text(lede); }
      // 목차 줄 앞뒤 빈 줄이 돌릴 때마다 쌓이지 않게 하나로 줄인다
      const main = $.html()
        .replace(/(?:\n[ \t]*){2,}(<nav class="tn-tocline")/g, '\n      $1')
        .replace(/(<\/div><\/div>)(?:\n[ \t]*){2,}(<div class="tn-body")/g, '$1\n      $2');
      const out = s.slice(0, m.index) + main + s.slice(m.index + m[0].length);
      if (out !== s) { fs.writeFileSync(page, crlf ? out.replace(/\n/g, '\r\n') : out); n++; }
    }
  }
}
console.log(`설명 글 넣음: ${n}쪽${skipped ? `, 건너뜀 ${skipped}` : ''}`);
