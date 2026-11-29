#!/usr/bin/env node
// 주색이 파랑→주황으로 바뀌며 생긴 어긋남을 고친다 (색으로 뜻을 나누는 화면, 화면 색을 가리키는 문장). 여러 번 돌려도 같은 결과.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const edits = [
  // 대출: 월 상환액 카드는 그래프의 원금(파랑)과 짝이라 파랑을 유지 (Tailwind blue 는 주황으로 매핑돼 sky 로)
  ['tools/life/loan-calculator.html', [[/(id="monthly-payment(?:-range)?" class="[^"]*?)text-blue-(\d+) dark:text-blue-(\d+)/g, '$1text-sky-$2 dark:text-sky-$3']]],
  ['en/tools/life/loan-calculator.html', [[/(id="monthly-payment(?:-range)?" class="[^"]*?)text-blue-(\d+) dark:text-blue-(\d+)/g, '$1text-sky-$2 dark:text-sky-$3']]],
  // 글자수 세기: 세 카드 색이 모두 주황이 되지 않게 바이트는 보라(violet), 줄 수는 하늘색
  ['tools/life/character-counter.html', [[/text-purple-600 dark:text-purple-400/g, 'text-violet-600 dark:text-violet-400'], [/(id="stat-lines" class="[^"]*?)text-orange-600 dark:text-orange-400/g, '$1text-sky-600 dark:text-sky-400'], [/파란색 첫 번째 카드/g, '주황색 첫 번째 카드']]],
  ['en/tools/life/character-counter.html', [[/text-purple-600 dark:text-purple-400/g, 'text-violet-600 dark:text-violet-400'], [/(id="stat-lines" class="[^"]*?)text-orange-600 dark:text-orange-400/g, '$1text-sky-600 dark:text-sky-400']]],
  // JWT: Payload 카드 배경·토큰 글자는 파랑(직접 적은 색값)이라 제목 글자도 파랑(sky)으로 맞춘다
  ['tools/dev/jwt-decoder.html', [[/(<!-- Payload -->[\s\S]*?<!-- Signature -->)/, (m) => m.replace(/-blue-/g, '-sky-')]]],
  ['en/tools/dev/jwt-decoder.html', [[/(<div class="jwt-part jwt-payload">[\s\S]*?<\/pre>)/, (m) => m.replace(/-blue-/g, '-sky-')]]],
  // 바뀐 색을 가리키는 문장
  ['tools/life/salary-calculator.html', [[/상단 파란색 카드/g, '상단 주황색 카드']]],
  ['en/tools/life/salary-calculator.html', [[/The blue card at the top/g, 'The orange card at the top']]],
  ['tools/life/image-resizer.html', [[/변경된 해상도가 파란색으로 표시됩니다/g, '변경된 해상도가 주황색으로 표시됩니다']]],
  ['en/tools/life/image-resizer.html', [[/new dimensions shown in blue underneath/g, 'new dimensions shown in orange underneath']]],
];
let n = 0;
for (const [rel, list] of edits) {
  const f = path.join(ROOT, rel);
  const src = fs.readFileSync(f, 'utf8');
  let s = src;
  for (const [re, to] of list) s = s.replace(re, to);
  if (s !== src) { fs.writeFileSync(f, s); n++; }
}
console.log(`색 어긋남 고침: ${n}개 파일`);
