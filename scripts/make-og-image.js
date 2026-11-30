#!/usr/bin/env node
/**
 * 공유 썸네일(og:image) 을 새 디자인으로 만든다 (2026-11-30).
 * 카톡·슬랙 미리보기에 옛 파란 그림이 나오던 것을 바꿈. 색은 src/tn.css 토큰과 같다.
 * 결과: assets/images/og-image.png (1200×630), og-image.svg (원본)
 * 사용법: node scripts/make-og-image.js
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const OUT = path.join(__dirname, '..', 'assets', 'images');
const SHELL = '#1c1f24';
const INK = '#f3f2ef';
const DIM = '#a8acb3';
const PRIMARY = '#d9480f';
const FONT = "Pretendard, 'Malgun Gothic', sans-serif";

// 상자·알약 칩은 design.md 금지 목록이라 글줄로
const dot = `&#160;&#160;<tspan fill="${PRIMARY}">·</tspan>&#160;&#160;`;
const chips = `<text x="120" y="500" font-family="${FONT}" font-size="30" fill="${INK}">개발 도구${dot}생활 도구${dot}PDF 도구${dot}게임</text>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${SHELL}"/>
  <rect x="0" y="0" width="1200" height="8" fill="${PRIMARY}"/>
  <g transform="translate(120 150) scale(3.5)">
    <rect width="32" height="32" rx="8" fill="${PRIMARY}"/>
    <path d="M9 11.5h14M16 11.5V24" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round"/>
  </g>
  <text x="264" y="233" font-family="${FONT}" font-size="92" font-weight="700" fill="${INK}" letter-spacing="-2">toolneat</text>
  <text x="120" y="340" font-family="${FONT}" font-size="48" font-weight="700" fill="${INK}">가입 없이 바로 쓰는 무료 웹 도구</text>
  <text x="120" y="396" font-family="${FONT}" font-size="30" fill="${DIM}">Free online tools, no sign-up · toolneat.com</text>
  ${chips}
</svg>
`;

fs.writeFileSync(path.join(OUT, 'og-image.svg'), svg);
sharp(Buffer.from(svg)).png().toFile(path.join(OUT, 'og-image.png'))
  .then((i) => console.log('og-image.png', i.width + 'x' + i.height, i.size + ' bytes'));
