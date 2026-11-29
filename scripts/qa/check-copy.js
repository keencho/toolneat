#!/usr/bin/env node
/**
 * 설명 글 조각(docs/redesign/copy/<언어>/<분류>/<id>.html)을 검사한다. 규칙은 docs/redesign/writing.md.
 * 심화 페이지 목록: docs/redesign/copy/deep.json (나머지는 짧은 글).
 * 사용법: node scripts/qa/check-copy.js [파일 또는 폴더 ...]   (기본: docs/redesign/copy 의 모든 언어)
 * 통과 못 한 파일이 있거나, 3쪽 이상 반복되는 제목이 있으면 종료 코드 1.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const COPY = path.join(ROOT, 'docs/redesign/copy');
const DEEP = new Set(JSON.parse(fs.readFileSync(path.join(COPY, 'deep.json'), 'utf8')).pages);
const args = process.argv.slice(2);
const targets = args.length ? args : [COPY];
const files = [];
for (const t of targets) {
  const p = path.resolve(t);
  if (fs.statSync(p).isDirectory()) (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (e.name.endsWith('.html') && !/mockup/.test(f)) files.push(f); } })(p);
  else files.push(p);
}

// 분량 (공백 뺀 글자 수, 영어는 낱말 수). [최소, 최대]
const LIMITS = {
  ko: { short: [250, 1000], deep: [800, 2600], category: [150, 600], unit: '자' },
  en: { short: [60, 260], deep: [180, 650], category: [40, 160], unit: ' words' },
};

const COMMON = [
  [/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u, '이모지'],
  [/class="(?!tn-qa")[^"]*"/, 'class (tn-qa 말고는 넣지 않음)'],
  [/style="/, '인라인 style'],
  [/<li>\s*<(b|strong)>[^<]{1,30}<\/(b|strong)>\s*[:：]/, '굵은 머리말 목록'],
  [/<p>\s*<(b|strong)>[^<]{1,30}[:：]?<\/(b|strong)>/, '굵은 머리말 문단'],
  [/→|➜|⟶/, '화살표'],
  [/<h1/, 'h1'],
];
const BANNED = {
  ko: [
    [/·/, '가운뎃점(·)'],
    [/단순(한|히)\s?[^.。]{0,20}(아니라|뿐만)/, '대구 "단순한 X가 아니라"'],
    [/(입니다|습니다|합니다|됩니다|있습니다)[.!?]/, '합니다체 (해요체로)'],
    [/하시기 바랍니다|드립니다|드려요|제공(합|해)/, '상투 표현 (제공/드립니다)'],
    [/(혁신적|놀라운|완벽한|획기적|최고의 선택|강력한 기능)/, '과장 표현'],
    [/(중요한 점은|꼭 기억|잊지 마세요|명심)/, '교훈·당부'],
    [/그게 전부(예요|입니다)|이것이 바로|바로 이것/, '마무리 멋 문장'],
    [/전문가들은|많은 사람들이|연구에 따르면/, '막연한 근거'],
    [/toolneat에서 만들고|마지막 확인/, '"만든 곳" 줄 (넣지 않음)'],
  ],
  en: [
    [/\b(whether you're|whether you are)\b/i, '"Whether you\'re"'],
    [/\b(seamless(ly)?|effortless(ly)?|robust|leverage|delve|unlock|elevate|game[- ]changer|look no further|in today's|cutting[- ]edge|hassle[- ]free|powerful)\b/i, 'AI 상투어'],
    [/\b(it's worth noting|it is important to note|keep in mind that|remember that)\b/i, '당부 문구'],
    [/\bnot just\b[^.]{0,40}\bbut\b/i, '대구 "not just X but Y"'],
    [/·/, 'middle dot'],
    [/[가-힣]/, '한글이 섞임'],
  ],
};

const text = (h) => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();

let fail = 0;
const rows = [];
const heads = new Map();
for (const f of files) {
  const rel = path.relative(COPY, f).replace(/\\/g, '/');
  const [lang, cat, file] = rel.split('/');
  if (!LIMITS[lang]) continue;
  const id = `${cat}/${(file || '').replace(/\.html$/, '')}`;
  const kind = cat === 'category' ? 'category' : DEEP.has(id) ? 'deep' : 'short';
  const h = fs.readFileSync(f, 'utf8');
  const errs = [];
  const lede = (h.match(/<!--\s*lede:\s*([\s\S]*?)-->/) || [])[1];
  if (!lede || lede.trim().length < 10) errs.push('lede 주석 없음');
  else if (lang === 'ko' && /(입니다|습니다)[.]/.test(lede)) errs.push('lede 합니다체');
  const body = text(h);
  const n = lang === 'en' ? body.split(/\s+/).filter(Boolean).length : body.replace(/\s/g, '').length;
  const [lo, hi] = LIMITS[lang][kind];
  if (n < lo) errs.push(`본문 ${n}${LIMITS[lang].unit} (${kind} 최소 ${lo})`);
  if (n > hi) errs.push(`본문 ${n}${LIMITS[lang].unit} (${kind} 최대 ${hi}, 덜어 내기)`);
  const h2 = [...h.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => text(m[1]));
  if (kind === 'short' && h2.length > 3) errs.push(`h2 ${h2.length}개 (짧은 글은 3개까지)`);
  if (kind !== 'deep' && /<details|tn-qa/.test(h)) errs.push('자주 묻는 질문은 심화 페이지에만');
  for (const [re, label] of [...COMMON, ...BANNED[lang]]) { const m = h.match(re); if (m) errs.push(`${label}: "${(m[0] || '').slice(0, 30)}"`); }
  const long = lang === 'ko' ? body.split(/(?<=[.?!요])\s/).filter((s) => s.length > 110).length : body.split(/(?<=[.?!])\s/).filter((s) => s.split(' ').length > 32).length;
  if (long > 2) errs.push(`긴 문장 ${long}개 (끊기)`);
  for (const t of h2) heads.set(`${lang}: ${t}`, (heads.get(`${lang}: ${t}`) || 0) + 1);
  rows.push([rel, n, LIMITS[lang].unit, kind, h2.length, errs]);
  if (errs.length) fail++;
}
const dup = [...heads].filter(([, c]) => c >= 3);
for (const [rel, n, u, kind, h2, errs] of rows) console.log(`${errs.length ? '✗' : '✓'} ${rel}  ${n}${u}  ${kind}  h2 ${h2}${errs.length ? '\n    - ' + errs.join('\n    - ') : ''}`);
if (dup.length) { console.log('\n3쪽 이상 반복되는 제목 (바꿀 것):'); dup.forEach(([t, c]) => console.log(`  ${c}쪽: ${t}`)); }
console.log(`\n${rows.length}개 중 통과 ${rows.length - fail}, 실패 ${fail}${dup.length ? `, 반복 제목 ${dup.length}` : ''}`);
process.exit(fail || dup.length ? 1 : 0);
