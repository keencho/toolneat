#!/usr/bin/env node
/**
 * 모든 HTML 에 새 틀 공통 사항을 넣는다 (여러 번 돌려도 같은 결과).
 * - theme-color 를 머리 띠 색(#1c1f24)으로
 * - search.js 다음에 tn.js 를 붙인다 (버전 꼬리표는 빌드의 stamp-assets 가 붙인다)
 * 사용법: node scripts/redesign-common.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SKIP = new Set(['node_modules', '.git', '.idea', '.claude', 'components', 'docs', 'src', 'scripts']);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(path.join(dir, e.name), out); }
    else if (e.name.endsWith('.html')) out.push(path.join(dir, e.name));
  }
  return out;
}

let n = 0;
for (const f of walk(ROOT)) {
  const src = fs.readFileSync(f, 'utf8');
  let s = src.replace(/(<meta name="theme-color" content=")#2563eb(")/gi, '$1#1c1f24$2');
  // 머리 띠가 있는데 검색 스크립트가 없는 페이지(소개·약관·404): 검색 버튼이 동작하도록 함께 넣는다
  if (!s.includes('/assets/js/search.js') && /<script src="\/assets\/js\/components\.js[^"]*"><\/script>/.test(s)) {
    s = s.replace(/(<script src="\/assets\/js\/components\.js[^"]*"><\/script>)(\r?\n)?/, (all, tag, nl) => {
      const e = nl || '\n';
      const data = s.includes('/assets/js/tools-data.js') ? '' : `  <script src="/assets/js/tools-data.js"></script>${e}`;
      return `${tag}${e}${data}  <script src="/assets/js/search.js" defer></script>${e}`;
    });
  }
  if (!s.includes('/assets/js/tn.js')) {
    s = s.replace(/(<script src="\/assets\/js\/search\.js[^"]*"[^>]*><\/script>)(\r?\n)?/, (all, tag, nl) => `${tag}${nl || '\n'}  <script src="/assets/js/tn.js" defer></script>${nl || '\n'}`);
  }
  if (s !== src) { fs.writeFileSync(f, s); n++; }
}
console.log(`공통 사항 반영: ${n}개 파일`);
