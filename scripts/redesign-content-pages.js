#!/usr/bin/env node
/**
 * 글 페이지(블로그 글, 블로그 목록, 소개·문의·개인정보·약관)를 새 틀로 옮긴다. 한국어·영어.
 * 이미 바뀐 페이지(main 에 tn-head 가 있음)는 건너뛴다.
 * 사용법: node scripts/redesign-content-pages.js
 */
const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');

const ROOT = path.join(__dirname, '..');
const T = {
  ko: { home: '홈', blog: '블로그', crumb: '위치', pre: '' },
  en: { home: 'Home', blog: 'Blog', crumb: 'Breadcrumb', pre: '/en' },
};

function rw(file, fn) {
  const src = fs.readFileSync(file, 'utf8');
  const crlf = src.includes('\r\n');
  const s = src.replace(/\r\n/g, '\n');
  const m = s.match(/<main\b[^>]*>[\s\S]*<\/main>/);
  if (!m) throw new Error('main 없음');
  if (m[0].includes('tn-head')) return false;
  const $ = cheerio.load(m[0], null, false);
  const main = fn($);
  const out = s.slice(0, m.index) + main + s.slice(m.index + m[0].length);
  fs.writeFileSync(file, crlf ? out.replace(/\n/g, '\r\n') : out);
  return true;
}
const attr = (el, name) => (el.attr(name) ? ` ${name}="${el.attr(name)}"` : '');
const crumbs = (lang, list) => `<nav class="tn-crumb" aria-label="${T[lang].crumb}">${list.map(([t, h]) => `<a href="${h}">${t}</a>`).join('<span aria-hidden="true">/</span>')}</nav>`;
const headHtml = (crumb, h1, lede) => `
    <div class="tn-head tn-flat">
      <div class="container-main">
        ${crumb}
        ${h1}
        ${lede}
      </div>
    </div>`;

// 글 하나: 제목 묶음은 머리 띠로, 나머지는 읽기 칸으로
function docPage($, lang, crumbList) {
  const box = $('main').children().first();
  const h1 = $('main h1').first();
  const wrap = h1.parent();
  let lede = '';
  if (!wrap.is(box)) {
    const p = wrap.children('p').first();
    if (p.length) lede = `<p class="tn-lede"${attr(p, 'data-i18n')}>${p.html().trim()}</p>`;
    wrap.remove();
  } else {
    h1.remove();
  }
  // 본문 바깥 감싸개(prose)는 풀어서 읽기 칸이 직접 맡는다
  const inner = box.children().length === 1 && box.children().first().hasClass('prose') ? box.children().first() : box;
  inner.find('section').each((_, s) => { $(s).removeAttr('class'); });
  const body = inner.html().trim();
  return `<main class="flex-1 tn-page">${headHtml(crumbs(lang, crumbList), `<h1${attr(h1, 'data-i18n')}>${h1.html().trim()}</h1>`, lede)}
    <div class="container-main">
      <article class="tn-doc tn-article">
        ${body}
      </article>
    </div>
  </main>`;
}

function blogIndex($, lang) {
  const h1 = $('main h1').first();
  const p = h1.nextAll('p').first();
  const posts = $('main a[href] article').toArray().map((art) => {
    const a = $(art).closest('a');
    const tag = $(art).find('span').first().text().trim();
    const date = $(art).find('.flex span').first().text().trim();
    return `<a class="tn-post" href="${a.attr('href')}"><span class="tn-meta">${tag ? `<span class="tn-badge">${tag}</span>` : ''}<time>${date}</time></span><h2>${$(art).find('h2').first().html().trim()}</h2><p>${$(art).find('p').first().html().trim()}</p></a>`;
  });
  return `<main class="flex-1 tn-page">${headHtml(crumbs(lang, [[T[lang].home, lang === 'en' ? '/en' : '/']]), `<h1${attr(h1, 'data-i18n')}>${h1.html().trim()}</h1>`, p.length ? `<p class="tn-lede"${attr(p, 'data-i18n')}>${p.html().trim()}</p>` : '')}
    <div class="container-main">
      <div class="tn-posts">${posts.join('')}</div>
    </div>
  </main>`;
}

let n = 0;
const errors = [];
const run = (file, fn) => { try { if (rw(file, fn)) n++; } catch (e) { errors.push(`${path.relative(ROOT, file)}: ${e.message}`); } };
for (const lang of ['ko', 'en']) {
  const base = lang === 'en' ? path.join(ROOT, 'en') : ROOT;
  const home = lang === 'en' ? '/en' : '/';
  run(path.join(base, 'blog.html'), ($) => blogIndex($, lang));
  const bdir = path.join(base, 'blog');
  for (const f of fs.readdirSync(bdir).filter((x) => x.endsWith('.html'))) {
    run(path.join(bdir, f), ($) => docPage($, lang, [[T[lang].home, home], [T[lang].blog, `${T[lang].pre}/blog`]]));
  }
  const pdir = path.join(base, 'pages');
  for (const f of fs.readdirSync(pdir).filter((x) => x.endsWith('.html'))) {
    run(path.join(pdir, f), ($) => docPage($, lang, [[T[lang].home, home]]));
  }
}
console.log(`글 페이지 바꿈: ${n}, 실패 ${errors.length}`);
errors.forEach((e) => console.log('  ' + e));
