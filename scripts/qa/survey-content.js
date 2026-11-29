// 도구 페이지 설명 글에서 여러 페이지에 되풀이되는 제목·문장을 센다 (템플릿 티 나는 곳 찾기)
const fs = require('fs'), path = require('path'), cheerio = require('cheerio');
const root = path.join(__dirname, '..', '..');
const lang = process.argv[2] || 'ko';
const base = lang === 'en' ? 'en/tools' : 'tools';
const heads = new Map(), sents = new Map(), patt = new Map();
let pages = 0;
for (const c of ['dev', 'life', 'pdf', 'game']) for (const f of fs.readdirSync(path.join(root, base, c))) {
  if (!f.endsWith('.html')) continue; pages++;
  const $ = cheerio.load(fs.readFileSync(path.join(root, base, c, f), 'utf8'));
  $('.tn-doc h2, .tn-doc h3').each((_, h) => {
    const t = $(h).text().replace(/\s+/g, ' ').trim();
    const name = $('h1').first().text().trim();
    const g = t.replace(name, '{도구}').replace(/^.{0,14}(란|이란|이란\?|란\?)$/, '{X}란?');
    heads.set(g, (heads.get(g) || 0) + 1);
  });
  $('.tn-doc p, .tn-doc li').each((_, p) => {
    for (const s of $(p).text().replace(/\s+/g, ' ').split(/(?<=[.!?다요])\s+/)) {
      const k = s.trim(); if (k.length < 18) continue;
      sents.set(k, (sents.get(k) || new Set()).add(f));
    }
  });
}
console.log('페이지', pages);
console.log('\n== 제목 빈도 (3회 이상) ==');
[...heads].filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).slice(0, 40).forEach(([h, n]) => console.log(n, h));
console.log('\n== 3쪽 이상 되풀이 문장 ==');
[...sents].filter(([, s]) => s.size >= 3).sort((a, b) => b[1].size - a[1].size).slice(0, 30).forEach(([k, s]) => console.log(s.size, k.slice(0, 110)));
