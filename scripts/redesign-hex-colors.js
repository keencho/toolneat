#!/usr/bin/env node
/**
 * 도구 페이지 안에 직접 적힌 옛 테마 색값을 새 테마 색으로 바꾼다. 여러 번 돌려도 같은 결과.
 *  - 주색: 옛 파랑·남색 → 주황 단계 (Tailwind blue/indigo 를 다시 매핑한 값과 같음)
 *  - 중립색: 옛 Tailwind gray·slate(푸른 끼 회색) → 새 중립색 단계 (Tailwind gray 재매핑과 같음)
 * 색 자체가 내용인 페이지(색 도구)는 둘 다 건드리지 않는다.
 * 색으로 뜻을 나누는 페이지(그래프, 화면 검사)와 게임은 주색만 건드리지 않는다.
 * 사용법: node scripts/redesign-hex-colors.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const ACCENT = {
  '#eff6ff': '#fff4ec', '#dbeafe': '#ffe4cc', '#bfdbfe': '#ffc89e', '#93c5fd': '#ffc89e',
  '#60a5fa': '#ffa66b', '#3b82f6': '#ff8a3d', '#2563eb': '#d9480f', '#1d4ed8': '#bf3f0c',
  '#1e40af': '#a3360b', '#1e3a8a': '#842c0b',
  // Tailwind 단계 밖 남색·연한 파랑 배경 (선택 상태 등)
  '#1e3a5f': '#4a2a10', '#312e81': '#4a2a10', '#f0f9ff': '#fff4ec', '#f5f3ff': '#fff4ec', '#eef2ff': '#fff4ec',
  '#3730a3': '#a3360b', '#c7d2fe': '#ffc89e', '#a5b4fc': '#ffa66b',
  '#6366f1': '#ff8a3d', '#4f46e5': '#d9480f', '#4338ca': '#bf3f0c', '#818cf8': '#ffa66b', '#e0e7ff': '#ffe4cc',
  'rgba(59, 130, 246': 'rgba(255, 138, 61', 'rgba(59,130,246': 'rgba(255,138,61',
  'rgba(37, 99, 235': 'rgba(217, 72, 15', 'rgba(37,99,235': 'rgba(217,72,15',
  'rgba(96, 165, 250': 'rgba(255, 166, 107', 'rgba(96,165,250': 'rgba(255,166,107',
  'rgba(99, 102, 241': 'rgba(255, 138, 61', 'rgba(99,102,241': 'rgba(255,138,61',
};
// 옛 gray / slate 단계 → 새 중립색 (src/input.css @theme 의 gray 와 같은 단계)
const N = ['#f6f6f4', '#eeeeeb', '#e1e1dd', '#c9cac5', '#9a9ca1', '#74777d', '#5d6067', '#2e3035', '#1b1c1f', '#111214', '#0b0c0e'];
const GRAY = ['#f9fafb', '#f3f4f6', '#e5e7eb', '#d1d5db', '#9ca3af', '#6b7280', '#4b5563', '#374151', '#1f2937', '#111827', '#030712'];
const SLATE = ['#f8fafc', '#f1f5f9', '#e2e8f0', '#cbd5e1', '#94a3b8', '#64748b', '#475569', '#334155', '#1e293b', '#0f172a', '#020617'];
const NEUTRAL = {};
GRAY.forEach((h, i) => { NEUTRAL[h] = N[i]; });
SLATE.forEach((h, i) => { NEUTRAL[h] = N[i]; });
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
for (const [from, to] of Object.entries(NEUTRAL)) {
  const a = rgb(from), b = rgb(to);
  NEUTRAL[`rgba(${a.join(', ')}`] = `rgba(${b.join(', ')}`;
  NEUTRAL[`rgba(${a.join(',')}`] = `rgba(${b.join(',')}`;
}

const COLOR_CONTENT = new Set(['dev/color-converter', 'dev/color-contrast', 'dev/gradient-generator', 'dev/color-palette', 'life/color-picker']);
const KEEP_ACCENT = new Set([
  'life/image-watermark', 'life/lottery-generator', 'life/emoji-picker', 'life/loan-calculator', 'life/compound-calculator', 'dev/jwt-decoder',
  'life/screen-color-test', 'life/dead-pixel-test', 'life/screen-burn-test', 'life/pixel-fixer',
]);
// 6자리 색값은 뒤에 16진 문자가 더 붙지 않을 때만 (#1f2937aa 같은 8자리는 따로 처리 안 함)
const esc = (k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + (k.startsWith('#') ? '(?![0-9a-fA-F])' : '');
const reOf = (map) => new RegExp(Object.keys(map).map(esc).join('|'), 'gi');
const RE_ACCENT = reOf(ACCENT);
const RE_NEUTRAL = reOf(NEUTRAL);

let files = 0;
let hits = 0;
for (const base of ['tools', 'en/tools']) {
  for (const cat of ['dev', 'life', 'pdf', 'game']) {
    const dir = path.join(ROOT, base, cat);
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.html'))) {
      const key = `${cat}/${f.replace(/\.html$/, '')}`;
      const file = path.join(dir, f);
      const src = fs.readFileSync(file, 'utf8');
      let n = 0;
      if (COLOR_CONTENT.has(key)) {
        // 색 도구: 견본·기본값은 내용이라 두고, <style> 안 화면 틀 색만 바꾼다
        const out = src.replace(/<style>[\s\S]*?<\/style>/g, (blk) => blk
          .replace(RE_NEUTRAL, (m) => { n++; return NEUTRAL[m.toLowerCase()] || NEUTRAL[m]; })
          .replace(RE_ACCENT, (m) => { n++; return ACCENT[m.toLowerCase()] || ACCENT[m]; }));
        if (out !== src) { fs.writeFileSync(file, out); files++; hits += n; }
        continue;
      }
      let out = src.replace(RE_NEUTRAL, (m) => { n++; return NEUTRAL[m.toLowerCase()] || NEUTRAL[m]; });
      if (cat !== 'game' && !KEEP_ACCENT.has(key)) out = out.replace(RE_ACCENT, (m) => { n++; return ACCENT[m.toLowerCase()] || ACCENT[m]; });
      if (out !== src) { fs.writeFileSync(file, out); files++; hits += n; }
    }
  }
}
console.log(`색값 바꿈: ${files}개 파일, ${hits}곳`);
