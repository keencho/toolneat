#!/usr/bin/env node
/**
 * 파비콘 한 벌을 만든다 (2026-11-29, 주색 네모 안의 t).
 * favicon.svg 를 원본으로 16·32·48·180·192·512 PNG 와 favicon.ico(16·32·48 PNG 묶음)를 만든다.
 * 사용법: node scripts/make-favicons.js
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..');
const ICONS = path.join(ROOT, 'assets', 'icons');
const PRIMARY = '#d9480f';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="8" fill="${PRIMARY}"/>
  <path d="M9 11.5h14M16 11.5V24" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round"/>
</svg>
`;
// 휴대폰 홈 화면용은 모서리를 OS 가 깎으므로 꽉 찬 네모로
const svgFull = svg.replace('rx="8"', 'rx="0"');

function ico(pngs) {
  // ICO 헤더 + 디렉터리 + PNG 데이터 (Vista 이후 PNG 를 그대로 담을 수 있다)
  const head = Buffer.alloc(6 + 16 * pngs.length);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
  let off = head.length;
  pngs.forEach(({ size, buf }, i) => {
    const e = 6 + i * 16;
    head.writeUInt8(size >= 256 ? 0 : size, e); head.writeUInt8(size >= 256 ? 0 : size, e + 1);
    head.writeUInt8(0, e + 2); head.writeUInt8(0, e + 3);
    head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(buf.length, e + 8); head.writeUInt32LE(off, e + 12);
    off += buf.length;
  });
  return Buffer.concat([head, ...pngs.map((p) => p.buf)]);
}

(async () => {
  fs.writeFileSync(path.join(ICONS, 'favicon.svg'), svg);
  const out = {};
  for (const size of [16, 32, 48, 192, 512]) {
    out[size] = await sharp(Buffer.from(svg), { density: 72 * (size / 32) * 2 }).resize(size, size).png().toBuffer();
  }
  fs.writeFileSync(path.join(ICONS, 'favicon-16x16.png'), out[16]);
  fs.writeFileSync(path.join(ICONS, 'favicon-32x32.png'), out[32]);
  fs.writeFileSync(path.join(ICONS, 'favicon-48x48.png'), out[48]);
  fs.writeFileSync(path.join(ICONS, 'icon-192.png'), await sharp(Buffer.from(svgFull), { density: 900 }).resize(192, 192).png().toBuffer());
  fs.writeFileSync(path.join(ICONS, 'icon-512.png'), await sharp(Buffer.from(svgFull), { density: 1200 }).resize(512, 512).png().toBuffer());
  fs.writeFileSync(path.join(ICONS, 'apple-touch-icon.png'), await sharp(Buffer.from(svgFull), { density: 900 }).resize(180, 180).png().toBuffer());
  fs.writeFileSync(path.join(ROOT, 'favicon.ico'), ico([16, 32, 48].map((s) => ({ size: s, buf: out[s] }))));
  console.log('파비콘 생성 완료');
})();
