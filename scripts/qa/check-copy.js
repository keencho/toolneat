#!/usr/bin/env node
/**
 * 다시 쓴 설명 글 조각(docs/redesign/copy/ko/<분류>/<id>.html)을 검사한다. 규칙은 docs/redesign/writing.md.
 * 사용법: node scripts/qa/check-copy.js [파일 또는 폴더 ...]   (기본: docs/redesign/copy/ko 전체)
 * 통과 못 한 파일이 있으면 종료 코드 1.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const args = process.argv.slice(2);
const targets = args.length ? args : [path.join(ROOT, 'docs/redesign/copy/ko')];
const files = [];
for (const t of targets) {
  const p = path.resolve(t);
  if (fs.statSync(p).isDirectory()) (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (e.name.endsWith('.html')) files.push(f); } })(p);
  else files.push(p);
}

const BANNED = [
  [/·/, '가운뎃점(·)'],
  [/→|➜|⟶/, '화살표'],
  [/<li>\s*<(b|strong)>[^<]{1,30}<\/(b|strong)>\s*[:：]/, '굵은 머리말 목록 (<li><b>제목:</b>)'],
  [/<p>\s*<(b|strong)>[^<]{1,30}[:：]<\/(b|strong)>/, '굵은 머리말 문단'],
  [/단순(한|히)\s?[^.。]{0,20}(아니라|뿐만)/, '대구 "단순한 X가 아니라"'],
  [/(입니다|습니다|합니다|됩니다|있습니다)[.!?]/, '합니다체 (해요체로)'],
  [/하시기 바랍니다|드립니다|드려요|제공(합|해)/, '상투 표현 (제공/드립니다)'],
  [/(혁신적|놀라운|완벽한|획기적|최고의 선택|강력한 기능)/, '과장 표현'],
  [/(중요한 점은|꼭 기억|잊지 마세요|명심)/, '교훈·당부'],
  [/그게 전부(예요|입니다)|이것이 바로|바로 이것/, '마무리 멋 문장'],
  [/전문가들은|많은 사람들이|연구에 따르면/, '막연한 근거'],
  [/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u, '이모지'],
  [/class="[^"]*\b(text-|bg-|mt-|mb-|p-|px-|py-)/, 'Tailwind 클래스 (조각에는 스타일 클래스를 넣지 않음)'],
  [/style="/, '인라인 style'],
];

const text = (h) => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();

let fail = 0;
const rows = [];
const heads = new Map();
for (const f of files) {
  const h = fs.readFileSync(f, 'utf8');
  const errs = [];
  const lede = (h.match(/<!--\s*lede:\s*([\s\S]*?)-->/) || [])[1];
  if (!lede || lede.trim().length < 10) errs.push('lede 주석 없음');
  else if (/(입니다|습니다)[.]/.test(lede)) errs.push('lede 합니다체');
  const body = text(h);
  const n = body.replace(/\s/g, '').length;
  if (n < 1500) errs.push(`본문 ${n}자 (1,500자 이상)`);
  const h2 = [...h.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => text(m[1]));
  if (h2.length < 3) errs.push(`h2 ${h2.length}개 (3개 이상)`);
  if (!/<details>/.test(h)) errs.push('자주 묻는 질문(details) 없음');
  if (!/<table>/.test(h)) errs.push('표 없음 (따라 해 보는 예시나 문제 해결 표)');
  if (/<h1/.test(h)) errs.push('h1 금지');
  for (const [re, label] of BANNED) { const m = h.match(re); if (m) errs.push(`${label}: "${(m[0] || '').slice(0, 30)}"`); }
  // 긴 문장 (100자 넘는 문장이 많으면 경고)
  const long = body.split(/(?<=[.?!요])\s/).filter((s) => s.length > 110).length;
  if (long > 3) errs.push(`110자 넘는 문장 ${long}개 (끊기)`);
  for (const t of h2) if (t !== '자주 묻는 질문') heads.set(t, (heads.get(t) || 0) + 1);
  const rel = path.relative(ROOT, f);
  rows.push([rel, n, h2.length, errs]);
  if (errs.length) fail++;
}
// 같은 제목이 여러 쪽에 반복되면 템플릿 티
const dup = [...heads].filter(([, c]) => c >= 3);
for (const [rel, n, h2, errs] of rows) console.log(`${errs.length ? '✗' : '✓'} ${rel}  ${n}자  h2 ${h2}${errs.length ? '\n    - ' + errs.join('\n    - ') : ''}`);
if (dup.length) { console.log('\n3쪽 이상 반복되는 제목 (바꿀 것):'); dup.forEach(([t, c]) => console.log(`  ${c}쪽: ${t}`)); }
console.log(`\n${files.length}개 중 통과 ${files.length - fail}, 실패 ${fail}`);
process.exit(fail || dup.length ? 1 : 0);
