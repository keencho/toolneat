#!/usr/bin/env node
/**
 * 블로그 글(blog/*.html, en/blog/*.html)의 본문(.tn-article)을 검사한다. 기준은 docs/redesign/writing.md 와 docs/redesign/copy/BLOG.md.
 * 사용법: node scripts/qa/check-blog.js [파일 ...]   (기본: blog, en/blog 전체)
 * 통과 못 한 글이 있거나 3편 이상 반복되는 제목이 있으면 종료 코드 1.
 */
const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');

const ROOT = path.join(__dirname, '..', '..');
let files = process.argv.slice(2);
if (!files.length) for (const d of ['blog', 'en/blog']) for (const f of fs.readdirSync(path.join(ROOT, d))) if (f.endsWith('.html')) files.push(path.join(d, f));

const KO = [
  [/(입니다|습니다|합니다|됩니다|있습니다|없습니다)[.!?]/, '합니다체 (해요체로)'],
  [/알아보(겠|자|도록)|살펴보(겠|자|도록)|이 글에서(는)?/, '안내 멘트 ("알아보겠습니다", "이 글에서는")'],
  [/결론적으로|요약하면|정리하자면/, '마무리 상투어'],
  [/·/, '가운뎃점'],
  [/→|➜/, '화살표'],
  [/단순(한|히)[^.]{0,20}(아니라|뿐만)/, '대구 "단순한 X가 아니라"'],
  [/하시기 바랍니다|드립니다|제공(합|해)/, '상투 표현'],
  [/(혁신적|놀라운|완벽한|획기적)/, '과장'],
];
const EN = [
  [/\b(whether you're|whether you are)\b/i, '"Whether you\'re"'],
  [/\b(seamless(ly)?|effortless(ly)?|robust|leverage|delve|unlock|elevate|empower|game[- ]changer|cutting[- ]edge|powerful)\b/i, 'AI 상투어'],
  [/\b(in conclusion|to sum up|in summary|it's worth noting|it is important to note)\b/i, '마무리·당부 상투어'],
  [/\bnot just\b[^.]{0,40}\bbut\b/i, '대구 "not just X but Y"'],
  [/·|→/, '가운뎃점·화살표'],
];
const CLOSERS = /^(마무리|정리|정리하며|맺음말|결론|요약|자주 묻는 질문|Frequently Asked Questions|FAQ|Conclusion|Summary|Final Thoughts|Wrapping Up)$/i;

let fail = 0;
const heads = new Map();
for (const rel of files) {
  const en = rel.replace(/\\/g, '/').startsWith('en/');
  const $ = cheerio.load(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
  const a = $('.tn-article').first().clone();
  a.find('script, style, .tn-related, nav').remove();
  const t = a.text().replace(/\s+/g, ' ');
  const errs = [];
  for (const [re, label] of en ? EN : KO) { const m = t.match(new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g')); if (m) errs.push(`${label} ${m.length}곳: "${m[0].slice(0, 24)}"`); }
  const hs = a.find('h2').map((_, h) => $(h).text().replace(/\s+/g, ' ').trim()).get();
  for (const h of hs) { if (CLOSERS.test(h)) errs.push(`틀에 박힌 마무리 제목: "${h}"`); const k = (en ? 'en: ' : 'ko: ') + h; heads.set(k, (heads.get(k) || 0) + 1); }
  if (hs.length > 7) errs.push(`h2 ${hs.length}개 (7개까지)`);
  if (/<details|tn-qa/.test(a.html() || '')) errs.push('자주 묻는 질문 접기 (블로그에는 넣지 않음)');
  const n = en ? t.split(' ').filter(Boolean).length : t.replace(/\s/g, '').length;
  console.log(`${errs.length ? '✗' : '✓'} ${rel}  ${n}${en ? ' words' : '자'}  h2 ${hs.length}${errs.length ? '\n    - ' + errs.join('\n    - ') : ''}`);
  if (errs.length) fail++;
}
const dup = [...heads].filter(([, c]) => c >= 3);
if (dup.length) { console.log('\n3편 이상 반복되는 제목:'); dup.forEach(([h, c]) => console.log(`  ${c}편: ${h}`)); }
console.log(`\n${files.length}편 중 통과 ${files.length - fail}, 실패 ${fail}${dup.length ? `, 반복 제목 ${dup.length}` : ''}`);
process.exit(fail || dup.length ? 1 : 0);
