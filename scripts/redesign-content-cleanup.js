#!/usr/bin/env node
/**
 * 도구 페이지 설명 글 정리 (애드센스 심사 기준: 대량 생성 티 줄이기, 내용 분량은 유지).
 *  1) 관련 링크 묶음: 말만 바꿔 돌려 쓴 제목(같이 보면 좋은 도구/이런 도구도 추천/Tools That Pair Well …)을
 *     없애고 맨 끝 한 줄(관련 도구 / 관련 글)로 모은다. 같은 분류가 아닌 엉뚱한 도구, 주제가 안 맞는 글,
 *     영어 페이지에 섞인 한국어 링크는 뺀다.
 *  2) 내용 없이 제목만 있는 상위 제목("○○ 가이드", "X Guide")을 지운다.
 *  3) "작동 원리/How It Works" 문단과 소개 문단의 겹침 정도를 잰다 (--sims 로 보기만 함, 지우지 않음).
 * 이미 정리된 페이지(tn-more 있음)는 건너뛴다.
 * 사용법: node scripts/redesign-content-cleanup.js [--dry] [--only 경로조각]
 */
const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');
const { ALL_TOOLS } = require('../assets/js/tools-data.js');

const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
const dry = args.includes('--dry');
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;

const RELATED = /^(같이 보면 좋은 도구|함께 쓰면 좋은 도구|비슷한 도구 살펴보기|이런 도구도 추천|관련 도구|관련 블로그 글|관련 가이드|함께 보면 도움되는 글|더 읽어볼 만한 글|함께 읽으면 좋은 글|관련 글|Tools That Pair Well|You Might Also Like|Related Tools|Similar Tools|Worth Exploring|Related Articles|Related Guides|Worth Reading|Further Reading|Related Posts|More Tools)$/i;
const HOWTO = /^(작동 원리|How It Works|The Mechanism)$/i;
const byPath = new Map(ALL_TOOLS.map((t) => [t.path, t]));
const hangul = /[가-힣]/;

function bigrams(s) {
  const t = s.toLowerCase().replace(/[^0-9a-z가-힣]/g, '');
  const set = new Set();
  for (let i = 0; i < t.length - 1; i++) set.add(t.slice(i, i + 2));
  return set;
}
function sim(a, b) {
  const A = bigrams(a), B = bigrams(b);
  let n = 0;
  for (const x of A) if (B.has(x)) n++;
  return n / Math.max(1, Math.min(A.size, B.size));
}
function words(t) {
  return new Set([t.id, ...t.id.split('-'), ...(t.tags || []), ...t.name.ko.split(/\s+/), ...(t.name.en || '').toLowerCase().split(/\s+/)].map((w) => String(w).toLowerCase()).filter((w) => w.length >= 2));
}
// 두 도구가 이름·태그 낱말을 공유하는가 (도구·무료 같은 흔한 말은 빼고)
const COMMON = new Set(['tool', 'tools', 'online', 'free', '도구', '무료', '온라인', 'the', 'and', 'to', '&']);
function related(a, b) {
  const A = words(a), B = words(b);
  for (const w of A) if (!COMMON.has(w) && B.has(w)) return true;
  return false;
}
const blogTitle = (lang, slug) => {
  const f = path.join(ROOT, lang === 'en' ? 'en/blog' : 'blog', slug + '.html');
  if (!fs.existsSync(f)) return null;
  const m = fs.readFileSync(f, 'utf8').match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  return m ? m[1].replace(/<[^>]+>/g, '').trim() : null;
};
// 글 주제가 도구와 맞는지: 글 주소의 낱말이나 제목이 도구의 이름·태그와 겹치는가
function blogFits(tool, slug, title) {
  const w = words(tool);
  const parts = slug.toLowerCase().split('-').filter((x) => x.length >= 3);
  if (parts.some((p) => w.has(p) || [...w].some((x) => x.length >= 3 && (x.includes(p) || p.includes(x))))) return true;
  const tt = (title || '').toLowerCase();
  return [...w].some((x) => x.length >= 2 && tt.includes(x));
}

const report = { files: 0, related: 0, droppedLinks: 0, wrappers: 0, howto: 0, howtoKept: 0, sims: [] };

function clean(file, lang, cat, id) {
  const src = fs.readFileSync(file, 'utf8');
  const crlf = src.includes('\r\n');
  const s = src.replace(/\r\n/g, '\n');
  const m = s.match(/<main\b[^>]*>[\s\S]*<\/main>/);
  if (!m || m[0].includes('tn-more')) return;
  const $ = cheerio.load(m[0], null, false);
  const doc = $('.tn-doc');
  if (!doc.length) return;
  const self = byPath.get(`/tools/${cat}/${id}`);
  const name = $('h1').first().text().trim();
  const pre = lang === 'en' ? '/en' : '';

  // 1) 관련 링크
  const tools = new Map();
  const posts = new Map();
  doc.find('h2, h3, h4').each((_, h) => {
    const $h = $(h);
    if (!RELATED.test($h.text().replace(/\s+/g, ' ').trim())) return;
    report.related++;
    const list = $h.nextUntil('h2, h3, h4').filter('ul, ol, p, div');
    list.find('a[href]').each((__, a) => {
      const href = ($(a).attr('href') || '').replace(/\/$/, '');
      const bare = href.replace(/^\/en(?=\/)/, '');
      const tm = bare.match(/^\/tools\/(dev|life|pdf|game)\/[\w-]+$/);
      const bm = bare.match(/^\/blog\/([\w-]+)$/);
      if (tm) {
        const t = byPath.get(bare);
        if (!t || !self || t.id === self.id || !related(self, t)) { report.droppedLinks++; return; }
        tools.set(t.path, `<a href="${pre}${t.path}">${t.name[lang] || t.name.ko}</a>`);
      } else if (bm) {
        const title = blogTitle(lang, bm[1]);
        if (!title || (lang === 'en' && hangul.test(title)) || !self || !blogFits(self, bm[1], title)) { report.droppedLinks++; return; }
        posts.set(bm[1], `<a href="${pre}/blog/${bm[1]}">${title}</a>`);
      } else {
        report.droppedLinks++;
      }
    });
    list.remove();
    $h.remove();
  });

  // 2) 내용 없는 상위 제목
  doc.find('h2').each((_, h) => {
    const $h = $(h);
    const t = $h.text().replace(/\s+/g, ' ').trim();
    const isWrap = t === `${name} 가이드` || t === `${name} 안내` || /(^| )(Tool )?Guide$/.test(t) && t.startsWith(name.split(' ')[0]);
    const next = $h.nextAll().first();
    if (isWrap && (next.is('h3') || (next.is('div') && next.children().first().is('h3')))) { $h.remove(); report.wrappers++; }
  });

  // 3) 소개와 같은 말을 되풀이하는 "작동 원리"
  doc.find('h3, h2').each((_, h) => {
    const $h = $(h);
    if (!HOWTO.test($h.text().trim())) return;
    const body = $h.nextUntil('h2, h3');
    const intro = $h.prevAll('p').last();
    if (!intro.length || !body.length) return;
    const v = sim(intro.text(), body.text());
    report.sims.push([path.relative(ROOT, file), +v.toFixed(2)]);
    // 글자 쌍 비교는 영어에서 부풀려져 오판이 많다. 분량 유지가 우선이라 지우지 않고 수치만 남긴다.
    report.howtoKept++;
  });

  // 비어 버린 섹션 정리
  doc.find('.tn-sec').each((_, sec) => { if (!$(sec).text().trim()) $(sec).remove(); });

  const L = lang === 'en' ? { tools: 'Related tools', posts: 'Related reading' } : { tools: '관련 도구', posts: '관련 글' };
  let more = '';
  if (tools.size) more += `\n        <nav class="tn-more" aria-label="${L.tools}"><h2>${L.tools}</h2>${[...tools.values()].join('')}</nav>`;
  if (posts.size) more += `\n        <nav class="tn-more" aria-label="${L.posts}"><h2>${L.posts}</h2>${[...posts.values()].join('')}</nav>`;
  if (!more) more = '\n        <span class="tn-more" hidden></span>'; // 정리 끝 표시 (다시 돌리면 건너뜀)
  doc.append(more + '\n      ');

  report.files++;
  if (dry) return;
  const out = s.slice(0, m.index) + $.html() + s.slice(m.index + m[0].length);
  fs.writeFileSync(file, crlf ? out.replace(/\n/g, '\r\n') : out);
}

for (const [base, lang] of [['tools', 'ko'], ['en/tools', 'en']]) {
  for (const cat of ['dev', 'life', 'pdf', 'game']) {
    const dir = path.join(ROOT, base, cat);
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.html'))) {
      const rel = `${base}/${cat}/${f}`;
      if (only && !rel.includes(only)) continue;
      clean(path.join(dir, f), lang, cat, f.replace(/\.html$/, ''));
    }
  }
}
const { sims, ...r } = report;
console.log(JSON.stringify(r), dry ? '(dry)' : '');
if (args.includes('--sims')) sims.sort((a, b) => b[1] - a[1]).forEach((x) => console.log(x[1], x[0]));
