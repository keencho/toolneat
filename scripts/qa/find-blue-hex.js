// 도구 페이지에 남은 파랑·남색 계열 색값(Tailwind 단계 밖 포함)을 찾는다
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..');
const SKIP = /color-converter|color-contrast|gradient-generator|color-palette|color-picker|emoji-picker|screen-color-test|dead-pixel|screen-burn|pixel-fixer|loan-calculator|compound-calculator|jwt-decoder/;
const hsl = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); const l = (mx + mn) / 2; let s = 0, hue = 0; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); hue = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hue *= 60; } return [hue, s, l]; };
const found = new Map();
for (const base of ['tools', 'en/tools']) for (const c of ['dev', 'life', 'pdf']) for (const f of fs.readdirSync(path.join(root, base, c))) {
  if (!f.endsWith('.html') || SKIP.test(f)) continue;
  const s = fs.readFileSync(path.join(root, base, c, f), 'utf8');
  for (const m of s.matchAll(/#[0-9a-fA-F]{6}(?![0-9a-fA-F])/g)) {
    const h = m[0].toLowerCase(); const [hue, sat, l] = hsl(h);
    if (hue >= 195 && hue <= 260 && sat > 0.2) { const k = `${h} h${hue.toFixed(0)} s${(sat * 100).toFixed(0)} l${(l * 100).toFixed(0)}`; (found.get(k) || found.set(k, new Set()).get(k)).add(`${c}/${f}`); }
  }
}
[...found].sort((a, b) => b[1].size - a[1].size).forEach(([k, v]) => console.log(k, '|', v.size, [...v].slice(0, 4).join(' ')));
