// 색인·애드센스 관련 점검: h1 개수, noindex(이전 커밋과 비교), canonical, 광고 스크립트 중복, 깨진 내부 링크
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..', '..');
const SKIP = new Set(['node_modules', '.git', '.idea', '.claude', 'components', 'docs', 'src', 'scripts', 'embed']);
const files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(path.join(d, e.name)); } else if (e.name.endsWith('.html')) files.push(path.join(d, e.name)); } })(root);
const exists = (p) => { p = p.split('#')[0].split('?')[0].replace(/\/$/, ''); if (!p || p === '') p = '/index'; const f = path.join(root, p); return fs.existsSync(f + '.html') || fs.existsSync(path.join(f, 'index.html')) || (fs.existsSync(f) && fs.statSync(f).isFile()) || p === '/' ; };
const out = { pages: files.length, h1: [], noindexNew: [], noindexAll: 0, canonMissing: [], adsDup: [], broken: new Map() };
for (const f of files) {
  const rel = path.relative(root, f).split(path.sep).join('/');
  const s = fs.readFileSync(f, 'utf8');
  const h1 = (s.match(/<h1[\s>]/g) || []).length; if (h1 !== 1 && !/404|offline/.test(rel)) out.h1.push(`${rel}:${h1}`);
  const ni = /<meta name="robots" content="[^"]*noindex/.test(s); if (ni) out.noindexAll++;
  let old = ''; try { old = execFileSync('git', ['show', 'HEAD:' + rel], { cwd: root, encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); } catch {}
  if (ni && old && !/<meta name="robots" content="[^"]*noindex/.test(old)) out.noindexNew.push(rel);
  if (!/rel="canonical"/.test(s) && !/404|offline/.test(rel)) out.canonMissing.push(rel);
  const ads = (s.match(/adsbygoogle\.js/g) || []).length; if (ads > 1) out.adsDup.push(`${rel}:${ads}`);
  for (const m of s.matchAll(/href="(\/[^"#?]*)/g)) { const h = m[1]; if (h.startsWith('/assets') || h.endsWith('.xml') || h.endsWith('.json') || h.endsWith('.ico')) continue; if (!exists(h)) out.broken.set(h, (out.broken.get(h) || 0) + 1); }
}
console.log('페이지', out.pages, '| noindex 전체', out.noindexAll, '| 이번에 새로 noindex', out.noindexNew.length, out.noindexNew.slice(0, 5));
console.log('h1 이 1개가 아닌 페이지', out.h1.length, out.h1.slice(0, 8));
console.log('canonical 없음', out.canonMissing.length, out.canonMissing.slice(0, 5));
console.log('광고 스크립트 중복', out.adsDup.length, out.adsDup.slice(0, 5));
console.log('깨진 내부 링크', out.broken.size, [...out.broken].slice(0, 10));
