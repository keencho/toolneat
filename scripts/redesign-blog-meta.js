#!/usr/bin/env node
/**
 * 블로그 글 제목 아래 줄("2026년 2월 14일 · 6분 읽기")을 고친다.
 *  - 가운뎃점(·)을 쉼표로 (AI 티 나는 메타 표기)
 *  - 읽는 시간을 지금 본문 길이로 다시 계산 (한국어 분당 500자, 영어 분당 220낱말, 최소 1분)
 * 여러 번 돌려도 같은 결과.  사용법: node scripts/redesign-blog-meta.js
 */
const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');

const ROOT = path.join(__dirname, '..');
let n = 0;
for (const [dir, en] of [['blog', false], ['en/blog', true]]) {
  for (const f of fs.readdirSync(path.join(ROOT, dir)).filter((x) => x.endsWith('.html'))) {
    const file = path.join(ROOT, dir, f);
    const src = fs.readFileSync(file, 'utf8');
    const $ = cheerio.load(src);
    const a = $('.tn-article').first().clone();
    a.find('script, style, svg, nav').remove();
    const t = a.text().replace(/\s+/g, ' ').trim();
    const min = Math.max(1, Math.round(en ? t.split(' ').length / 220 : t.replace(/\s/g, '').length / 500));
    const label = en ? ` (${min} min read)` : `, ${min}분 읽기`;
    // 예전 "날짜 · N분", 이미 고친 "날짜, N분 읽기" / "날짜 (N min read)" 모두 받는다
    const out = src.replace(/(<p class="tn-lede">)([^<]*)/, (m, open, body) => {
      // 끝에 붙은 읽는 시간 부분만 떼고 날짜를 남긴다 (영어 날짜 안의 쉼표는 건드리지 않음)
      const date = body.replace(/(\s*·\s*|,\s*|\s*\()\d+\s*(분 읽기|min read)\)?\s*$/, '').trim();
      return date === body.trim() ? m : `${open}${date}${label}`;
    });
    // 목차 줄을 지금 본문 h2 로 다시 만든다 (섹션을 합치거나 지우면 링크가 끊긴다). h2 4개 이상일 때만 둔다.
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const h2s = $('.tn-article h2').toArray().map((h) => ({ id: $(h).attr('id'), t: $(h).text().replace(/\s+/g, ' ').trim() })).filter((h) => h.id);
    const navRe = /<nav class="tn-tocline"[^>]*>[\s\S]*?<\/nav>\s*/;
    let out2 = out;
    const old = out.match(navRe);
    if (old) {
      const lbl = (old[0].match(/aria-label="([^"]*)"/) || [])[1] || (en ? 'In this article' : '이 글의 순서');
      const nav = h2s.length >= 4 ? `<nav class="tn-tocline" aria-label="${lbl}"><span>${lbl}</span>${h2s.map((h) => `<a href="#${esc(h.id)}">${esc(h.t)}</a>`).join('')}</nav>\n      ` : '';
      out2 = out.replace(navRe, nav);
    }
    if (out2 !== src) { fs.writeFileSync(file, out2); n++; }
  }
}
console.log(`머리 줄 고침: ${n}편`);
