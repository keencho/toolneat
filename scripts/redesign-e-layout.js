#!/usr/bin/env node
/**
 * 새 틀로 바뀐 페이지를 시안 E 배치로 옮긴다 (docs/redesign/design.md). 여러 번 돌려도 같은 결과(.tn-body 가 있으면 건너뜀).
 *  도구:   도구 판(폭 전체) → 이 페이지에서 목차 줄 → [본문 | 오른쪽 칸(같은 분류 다른 도구, 세로 광고)]
 *  게임:   게임 판 + 퍼가기(표시 주석 유지) → 목차 줄 → [본문 | 오른쪽 칸(다른 게임, 세로 광고)]
 *  블로그: 목차 줄 → [글 | 오른쪽 칸(이 글에 나온 도구, 세로 광고)]
 *  블로그 목록, 소개·약관: [본문 | 오른쪽 칸]
 * 사용법: node scripts/redesign-e-layout.js [--only 경로조각]
 */
const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');
const { ALL_TOOLS } = require('../assets/js/tools-data.js');

const ROOT = path.join(__dirname, '..');
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : null;
const byPath = new Map(ALL_TOOLS.map((t) => [t.path, t]));
const T = {
  ko: { toc: '이 페이지에서', tocBlog: '이 글의 순서', ad: '광고', by: 'toolneat에서 만들고 직접 확인했어요. 마지막 확인 2026년 11월 29일', usedTools: '이 글에 나온 도구', cats: '도구 분류', site: '사이트 안내', others: (c) => `다른 ${c}`, cat: { dev: '개발 도구', life: '생활 도구', pdf: 'PDF 도구', game: '게임' } },
  en: { toc: 'On this page', tocBlog: 'In this post', ad: 'Advertisement', by: 'Built and checked by toolneat. Last checked November 29, 2026.', usedTools: 'Tools in this post', cats: 'Tool categories', site: 'About this site', others: (c) => `More ${c.toLowerCase()}`, cat: { dev: 'Dev tools', life: 'Life tools', pdf: 'PDF tools', game: 'Games' } },
};
const adTall = (lang) => `<div class="tn-ad tn-tall" aria-hidden="true"><span>${T[lang].ad}</span><div></div></div>`;

function slug(text, used) {
  let s = text.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^0-9a-z가-힣\s-]/g, '').trim().replace(/\s+/g, '-').slice(0, 40) || 's';
  let k = s, i = 2;
  while (used.has(k)) k = `${s}-${i++}`;
  used.add(k);
  return k;
}
// 본문 h2 에 id 를 달고 목차 줄을 만든다 (관련 링크 묶음 제목은 빼기)
function tocline($, scope, label) {
  const used = new Set();
  const items = [];
  scope.find('h2').each((_, h) => {
    const $h = $(h);
    if ($h.closest('.tn-more').length) return;
    const text = $h.text().replace(/\s+/g, ' ').trim();
    if (!text) return;
    const id = $h.attr('id') || slug(text, used);
    $h.attr('id', id);
    items.push(`<a href="#${id}">${text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</a>`);
  });
  return items.length >= 2 ? `<nav class="tn-tocline" aria-label="${label}"><span>${label}</span>${items.join('')}</nav>` : '';
}
function othersNav(cat, id, lang) {
  const list = ALL_TOOLS.filter((t) => t.category === cat);
  const i = list.findIndex((t) => t.id === id);
  const picked = [];
  for (let k = 1; k <= list.length && picked.length < 6; k++) { const t = list[(Math.max(i, 0) + k) % list.length]; if (t.id !== id) picked.push(t); }
  const title = T[lang].others(T[lang].cat[cat]);
  return `<nav class="tn-others" aria-label="${title}"><h2>${title}</h2>${picked.map((t) => `<a href="${lang === 'en' ? '/en' : ''}${t.path}">${t.name[lang] || t.name.ko}</a>`).join('')}</nav>`;
}

function rw(file, fn) {
  const src = fs.readFileSync(file, 'utf8');
  const crlf = src.includes('\r\n');
  const s = src.replace(/\r\n/g, '\n');
  const m = s.match(/<main\b[^>]*>[\s\S]*<\/main>/);
  if (!m || !m[0].includes('tn-page') || m[0].includes('tn-body')) return false;
  const $ = cheerio.load(m[0], null, false);
  if (fn($) === false) return false;
  const out = s.slice(0, m.index) + $.html() + s.slice(m.index + m[0].length);
  fs.writeFileSync(file, crlf ? out.replace(/\n/g, '\r\n') : out);
  return true;
}

// 도구·게임
function toolPage($, lang, cat, id) {
  const doc = $('.tn-doc').first();
  if (!doc.length) return false;
  doc.prepend(`\n        <p class="tn-by">${T[lang].by}</p>`);
  const toc = tocline($, doc, T[lang].toc);
  const rail = `<aside class="tn-rail">${othersNav(cat, id, lang)}${adTall(lang)}</aside>`;
  $('.tn-ad.tn-rect, .tn-ad.tn-side').remove();
  if (cat === 'game') {
    doc.replaceWith(`${toc}\n      <div class="tn-body">\n        ${$.html(doc)}\n        ${rail}\n      </div>`);
  } else {
    const work = $('.tn-work').first();
    const panel = work.find('.tn-panel').first();
    panel.removeClass('tn-main');
    work.replaceWith($.html(panel));
    doc.replaceWith(`${toc}\n      <div class="tn-body">\n        ${$.html(doc)}\n        ${rail}\n      </div>`);
  }
}

// 블로그 글
function blogPost($, lang) {
  const art = $('article.tn-article').first();
  if (!art.length) return false;
  const toc = tocline($, art, T[lang].tocBlog);
  const seen = new Set();
  const tools = [];
  art.find('a[href]').each((_, a) => {
    const h = ($(a).attr('href') || '').replace(/^\/en(?=\/)/, '').replace(/\/$/, '');
    const t = byPath.get(h);
    if (t && !seen.has(t.id) && tools.length < 6) { seen.add(t.id); tools.push(t); }
  });
  const used = tools.length ? `<nav class="tn-others" aria-label="${T[lang].usedTools}"><h2>${T[lang].usedTools}</h2>${tools.map((t) => `<a href="${lang === 'en' ? '/en' : ''}${t.path}">${t.name[lang] || t.name.ko}</a>`).join('')}</nav>` : catsNav(lang);
  art.replaceWith(`${toc}\n      <div class="tn-body">\n        ${$.html(art)}\n        <aside class="tn-rail">${used}${adTall(lang)}</aside>\n      </div>`);
}
const catsNav = (lang) => `<nav class="tn-others" aria-label="${T[lang].cats}"><h2>${T[lang].cats}</h2>${['dev', 'life', 'pdf', 'game'].map((c) => `<a href="${lang === 'en' ? '/en' : ''}/tools/${c}">${T[lang].cat[c]} ${ALL_TOOLS.filter((t) => t.category === c).length}</a>`).join('')}</nav>`;
const siteNav = (lang) => { const p = lang === 'en' ? '/en' : ''; const L = lang === 'en' ? [['about', 'About'], ['contact', 'Contact'], ['privacy', 'Privacy policy'], ['terms', 'Terms of use']] : [['about', '소개'], ['contact', '문의'], ['privacy', '개인정보처리방침'], ['terms', '이용약관']]; return `<nav class="tn-others" aria-label="${T[lang].site}"><h2>${T[lang].site}</h2>${L.map(([k, n]) => `<a href="${p}/pages/${k}">${n}</a>`).join('')}</nav>`; };

function blogIndex($, lang) {
  const posts = $('.tn-posts').first();
  if (!posts.length) return false;
  posts.css('max-width', 'none').css('padding-top', '0');
  posts.replaceWith(`<div class="tn-body" style="margin-top:28px">\n        ${$.html(posts)}\n        <aside class="tn-rail">${catsNav(lang)}${adTall(lang)}</aside>\n      </div>`);
}
function sitePage($, lang) {
  const art = $('article.tn-article').first();
  if (!art.length) return false;
  art.replaceWith(`<div class="tn-body" style="margin-top:36px">\n        ${$.html(art).replace('class="tn-doc tn-article"', 'class="tn-doc tn-article" style="padding-top:0"')}\n        <aside class="tn-rail">${siteNav(lang)}${catsNav(lang)}</aside>\n      </div>`);
}

let n = 0;
const run = (rel, fn) => { if (only && !rel.includes(only)) return; const f = path.join(ROOT, rel); if (fs.existsSync(f) && rw(f, fn)) n++; };
for (const [base, lang] of [['', 'ko'], ['en/', 'en']]) {
  for (const cat of ['dev', 'life', 'pdf', 'game']) {
    const dir = path.join(ROOT, base + 'tools', cat);
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.html'))) run(`${base}tools/${cat}/${f}`, ($) => toolPage($, lang, cat, f.replace(/\.html$/, '')));
  }
  for (const f of fs.readdirSync(path.join(ROOT, base + 'blog')).filter((x) => x.endsWith('.html'))) run(`${base}blog/${f}`, ($) => blogPost($, lang));
  run(`${base}blog.html`, ($) => blogIndex($, lang));
  for (const f of fs.readdirSync(path.join(ROOT, base + 'pages')).filter((x) => x.endsWith('.html'))) run(`${base}pages/${f}`, ($) => sitePage($, lang));
}
console.log(`E 배치로 옮김: ${n}쪽`);
