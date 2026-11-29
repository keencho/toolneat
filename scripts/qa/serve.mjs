// 검사용 정적 서버 (Cloudflare Pages 처럼 /a/b → /a/b.html, 끝 슬래시 없음). npx serve 가 EMFILE 로 죽어서 따로 둔다.
// 사용법: node scripts/qa/serve.mjs [포트=4599] [폴더=저장소]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = process.argv[3] ? path.resolve(process.argv[3]) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PORT = Number(process.argv[2] || 4599);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.xml': 'application/xml', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.webp': 'image/webp', '.txt': 'text/plain; charset=utf-8', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };

function resolve(urlPath) {
  let p = decodeURIComponent(urlPath.split('?')[0]);
  if (p.endsWith('/') && p !== '/') p = p.slice(0, -1);
  const full = path.join(ROOT, p);
  if (!full.startsWith(ROOT)) return null;
  const tries = p === '/' ? [path.join(ROOT, 'index.html')] : [full, full + '.html', path.join(full, 'index.html')];
  return tries.find((f) => { try { return fs.statSync(f).isFile(); } catch { return false; } }) || null;
}

http.createServer((req, res) => {
  const file = resolve(req.url);
  if (!file) {
    res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
    fs.createReadStream(path.join(ROOT, '404.html')).on('error', () => res.end()).pipe(res);
    return;
  }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(file).on('error', () => res.end()).pipe(res);
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
