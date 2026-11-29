#!/usr/bin/env node
/**
 * 목록 페이지(홈, 분류 4개, 모든 도구)를 새 틀로 다시 만든다. 한국어·영어 둘 다.
 * 도구 이름·설명은 assets/js/tools-data.js, 묶음 구성·설명 글·추천 목록은 지금 페이지에서 읽어 온다.
 * <main> 만 바꾸고 <head>(메타, 구조화 데이터)는 그대로 둔다. 여러 번 돌려도 같은 결과.
 * 사용법: node scripts/redesign-list-pages.js
 */
const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');
const { ALL_TOOLS } = require('../assets/js/tools-data.js');

const ROOT = path.join(__dirname, '..');
const byPath = new Map(ALL_TOOLS.map((t) => [t.path, t]));
const CATS = ['dev', 'life', 'pdf', 'game'];
const ICON = {
  dev: '<path d="M7 7 3 11l4 4M15 7l4 4-4 4M12.5 5l-3 12"/>',
  life: '<rect x="5" y="3" width="12" height="16" rx="2"/><path d="M8 7h6M8 11h1M11 11h1M8 15h1M11 15h1"/>',
  pdf: '<path d="M6 3h7l4 4v12H6z"/><path d="M13 3v4h4"/>',
  game: '<rect x="3" y="7" width="16" height="9" rx="3"/><path d="M7 10v3M5.5 11.5h3"/>',
};
const L = {
  ko: {
    pre: '', home: '홈', crumb: '위치', cat: { dev: '개발 도구', life: '생활 도구', pdf: 'PDF 도구', game: '게임' },
    find: '도구 이름이나 하고 싶은 일', popular: '많이 쓰는 도구', fresh: '새로 들어온 것', all: '모두 보기', count: (n) => `${n}개`,
    allTools: '모든 도구', jump: '첫 글자로 찾기', ad: '광고', faq: '자주 묻는 질문',
  },
  en: {
    pre: '/en', home: 'Home', crumb: 'Breadcrumb', cat: { dev: 'Dev tools', life: 'Life tools', pdf: 'PDF tools', game: 'Games' },
    find: 'Tool name or what you want to do', popular: 'Popular', fresh: 'Recently added', all: 'View all', count: (n) => `${n} tools`,
    allTools: 'All tools', jump: 'Jump to letter', ad: 'Advertisement', faq: 'FAQ',
  },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const svg = (cat) => `<svg viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[cat] || ICON.dev}</svg>`;
const ad = (kind, lang) => `<div class="tn-ad ${kind}" aria-hidden="true"><span>${L[lang].ad}</span><div></div></div>`;
const findBtn = (lang, id) => `<button type="button" class="tn-hero-find"${id ? ` id="${id}"` : ''} data-open-search><svg viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 4 4"/></svg><span>${L[lang].find}</span><kbd class="tn-kbd">Ctrl K</kbd></button>`;

// /en/tools/dev/base64, ./tools/dev/base64, /tools/dev/base64 → /tools/dev/base64
const norm = (href) => (href || '').replace(/^\.\//, '/').replace(/^\/en(?=\/)/, '').replace(/\/$/, '');
function row(tool, lang, extra = '') {
  return `<a class="tn-row" href="${L[lang].pre}${tool.path}"${extra}>${svg(tool.category)}<span class="tn-nm">${esc(tool.name[lang] || tool.name.ko)}</span><span class="tn-ds">${esc(tool.description[lang] || tool.description.ko)}</span><span></span></a>`;
}
function head(lang, { crumbs, h1, lede, flat, extra = '' }) {
  const c = crumbs ? `<nav class="tn-crumb" aria-label="${L[lang].crumb}">${crumbs.map(([t, h]) => `<a href="${h}">${t}</a>`).join('<span aria-hidden="true">/</span>')}</nav>` : '';
  return `
    <div class="tn-head${flat ? ' tn-flat' : ''}">
      <div class="container-main">
        ${c}
        ${h1}
        ${lede}
        ${extra}
      </div>
    </div>`;
}
function writeMain(file, html, main) {
  const src = fs.readFileSync(file, 'utf8');
  const crlf = src.includes('\r\n');
  const s = src.replace(/\r\n/g, '\n');
  const out = s.replace(/<main\b[^>]*>[\s\S]*<\/main>/, main);
  fs.writeFileSync(file, crlf ? out.replace(/\n/g, '\r\n') : out);
}
// 원본은 리디자인 직전 커밋(b91508e)에서 읽는다. 그래서 여러 번 돌려도 같은 결과가 나온다.
const SRC_COMMIT = process.env.REDESIGN_BASE || 'b91508e';
const { execFileSync } = require('child_process');
function source(file) {
  const rel = path.relative(ROOT, file).split(path.sep).join('/');
  const s = execFileSync('git', ['show', SRC_COMMIT + ':' + rel], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 });
  if (s.includes('tn-page')) throw new Error(SRC_COMMIT + ' 가 이미 새 틀입니다: ' + rel);
  return cheerio.load(s.match(/<main\b[^>]*>[\s\S]*<\/main>/)[0], null, false);
}
// 옛 페이지의 설명 글 section 들을 새 설명 칸으로
function docFrom($, sections, lang) {
  const parts = sections.map((el) => {
    const $s = $(el);
    $s.attr('class', 'tn-sec');
    $s.removeAttr('id');
    return $.html($s);
  });
  return parts.length ? `\n      <div class="tn-doc">\n        ${parts.join('\n        ')}\n      </div>` : '';
}
function h1Of($, sel, cls = '') {
  const h = $(sel).first();
  const key = h.attr('data-i18n') ? ` data-i18n="${h.attr('data-i18n')}"` : '';
  return `<h1${key}${cls}>${h.html().trim()}</h1>`;
}
function pOf($el) {
  if (!$el.length) return '';
  const key = $el.attr('data-i18n') ? ` data-i18n="${$el.attr('data-i18n')}"` : '';
  return `<p class="tn-lede"${key}>${$el.html().trim()}</p>`;
}

/* ───────── 시안 E 도우미 ───────── */
// 다시 쓴 글 조각 (docs/redesign/copy/<언어>/category/<name>.html). 그 언어 조각이 없으면 예전 글을 쓴다.
function fragment(lang, name) {
  const f = path.join(ROOT, 'docs/redesign/copy', lang, 'category', name + '.html');
  if (!fs.existsSync(f)) return null;
  const h = fs.readFileSync(f, 'utf8');
  return { lede: ((h.match(/<!--\s*lede:\s*([\s\S]*?)-->/) || [])[1] || '').trim(), body: h.replace(/<!--[\s\S]*?-->/g, '').trim() };
}
const adTall = (lang) => `<div class="tn-ad tn-tall" aria-hidden="true"><span>${L[lang].ad}</span><div></div></div>`;
const catsNav = (lang, current) => { const T = L[lang]; const h = lang === 'en' ? 'Tool categories' : '도구 분류'; return `<nav class="tn-others" aria-label="${h}"><h2>${h}</h2>${CATS.map((c) => `<a href="${T.pre}/tools/${c}"${c === current ? ' aria-current="page"' : ''}>${T.cat[c]} ${ALL_TOOLS.filter((t) => t.category === c).length}</a>`).join('')}<a href="${T.pre}/tools">${T.allTools}</a></nav>`; };
// 본문 HTML 에 h2 id 를 달고, 목차 줄 + [본문 | 오른쪽 칸] 을 만든다
function eBody(docHtml, lang, current) {
  if (!docHtml) return '';
  const $d = cheerio.load(`<div>${docHtml}</div>`, null, false);
  const used = new Set(); const items = [];
  $d('h2').each((_, h) => { const $h = $d(h); const t = $h.text().replace(/\s+/g, ' ').trim(); let k = t.toLowerCase().replace(/[^0-9a-z가-힣\s-]/g, '').trim().replace(/\s+/g, '-').slice(0, 40) || 's'; let id = k, i = 2; while (used.has(id)) id = `${k}-${i++}`; used.add(id); $h.attr('id', id); items.push(`<a href="#${id}">${esc(t)}</a>`); });
  const label = lang === 'en' ? 'On this page' : '이 페이지에서';
  const toc = items.length >= 2 ? `<nav class="tn-tocline" aria-label="${label}"><span>${label}</span>${items.join('')}</nav>` : '<div style="height:36px"></div>';
  return `
      ${toc}
      <div class="tn-body">
        <div class="tn-doc">${$d('div').first().html()}</div>
        <aside class="tn-rail">${catsNav(lang, current)}${adTall(lang)}</aside>
      </div>`;
}
// 옛 섹션들을 본문 HTML 로 (감싸개 없이)
function docHtmlFrom($, sections) {
  return sections.map((el) => { const $s = $(el); $s.attr('class', 'tn-sec'); $s.removeAttr('id'); return $.html($s); }).join('\n        ');
}
// 게임 미리보기 그림 (시안에서 가져옴, 색 이름만 사이트 토큰으로)
const THUMBS = (() => { try { const t = require('../docs/redesign/mockup/thumbs.js'); const o = {}; for (const [k, v] of Object.entries(t)) o[k] = v.split('var(--ink)').join('var(--tn-ink)').split('var(--line)').join('var(--tn-line)').split('var(--surface)').join('var(--tn-surface)').replace(' style="width:62%;height:auto"', ''); return o; } catch (e) { return {}; } })();
// 썸네일 안 낱말은 언어마다 바꾼다 (타자 게임 그림의 사과/바다)
const THUMB_WORDS = { en: { '사과': 'apple', '바다': 'ocean' } };
const thumbFor = (name, lang) => { let t = THUMBS[name]; if (!t) return ''; for (const [k, v] of Object.entries(THUMB_WORDS[lang] || {})) t = t.split(k).join(v); return t; };

/* ───────── 분류 페이지 ───────── */
function category(lang, cat) {
  const file = path.join(ROOT, lang === 'en' ? 'en/tools' : 'tools', `${cat}.html`);
  const $ = source(file);
  const T = L[lang];
  const groups = [];
  const docs = [];
  $('main section').each((_, el) => {
    const $s = $(el);
    const links = $s.find('a[href]').toArray().map((a) => norm($(a).attr('href'))).filter((h) => byPath.has(h) && byPath.get(h).category === cat);
    if (links.length >= 1 && $s.find('.tool-card, .grid').length) {
      groups.push({ id: $s.attr('id') || '', title: $s.find('h2').first().text().replace(/\s+/g, ' ').trim(), filter: $s.find('a.tool-card').first().attr('data-category') || $s.attr('id') || '', links });
    } else if ($s.find('h2').length) {
      docs.push(el);
    }
  });
  // 분류 페이지에 빠진 도구가 있으면 마지막 묶음 뒤에 붙인다
  const listed = new Set(groups.flatMap((g) => g.links));
  const missing = ALL_TOOLS.filter((t) => t.category === cat && !listed.has(t.path)).map((t) => t.path);
  if (missing.length) groups.push({ id: 'more', title: lang === 'en' ? 'More' : '그 밖의 도구', filter: 'more', links: missing });

  const total = new Set(groups.flatMap((g) => g.links)).size;
  const filters = groups.length > 1
    ? `<div class="tn-filter" role="group" aria-label="${lang === 'en' ? 'Filter' : '묶음'}"><button type="button" class="tn-chip" data-filter="all" aria-pressed="true">${lang === 'en' ? 'All' : '전체'} ${total}</button>${groups.map((g) => `<button type="button" class="tn-chip" data-filter="${esc(g.filter)}" aria-pressed="false">${esc(g.title)} ${g.links.length}</button>`).join('')}</div>`
    : '';
  const frag = fragment(lang, cat);
  const isGame = cat === 'game';
  const gameTiles = isGame ? `
      <div class="tn-tiles">${groups.flatMap((g) => g.links).filter((h, i, a) => a.indexOf(h) === i).map((h) => { const t = byPath.get(h); return `<a class="tn-tile" href="${T.pre}${t.path}"><div class="tn-pic" aria-hidden="true">${thumbFor(t.name.ko, lang) || svg(cat)}</div><b>${esc(t.name[lang] || t.name.ko)}</b><span>${esc(t.description[lang] || t.description.ko)}</span></a>`; }).join('')}</div>` : '';
  const body = isGame ? gameTiles : groups.map((g) => `
      <section class="tn-group" data-group="${esc(g.filter)}"${g.id ? ` id="${esc(g.id)}"` : ''}>
        <h2>${esc(g.title)}</h2>
        <div class="tn-rows tn-three">${g.links.map((h) => row(byPath.get(h), lang)).join('')}</div>
      </section>`).join('');

  const main = `<main class="flex-1 tn-page">${head(lang, {
    crumbs: [[T.home, lang === 'en' ? '/en' : '/']],
    h1: `<h1>${esc(T.cat[cat])}</h1>`,
    lede: frag && frag.lede ? `<p class="tn-lede">${esc(frag.lede)}</p>` : pOf($('main p').first()),
    flat: true,
    extra: isGame ? '' : filters,
  })}
    <div class="container-main tn-list">${body}${eBody(frag ? frag.body : docHtmlFrom($, docs), lang, cat)}
    </div>
  </main>`;
  writeMain(file, null, main);
}

/* ───────── 모든 도구 (첫 글자 색인) ───────── */
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const BASE = { 'ㄲ': 'ㄱ', 'ㄸ': 'ㄷ', 'ㅃ': 'ㅂ', 'ㅆ': 'ㅅ', 'ㅉ': 'ㅈ' };
function initial(name) {
  const ch = name.trim()[0];
  const c = ch.charCodeAt(0) - 0xac00;
  if (c >= 0 && c < 11172) { const k = CHO[Math.floor(c / 588)]; return BASE[k] || k; }
  if (/[a-z]/i.test(ch)) return ch.toUpperCase();
  return '#';
}
function allTools(lang) {
  const file = path.join(ROOT, lang === 'en' ? 'en/tools.html' : 'tools.html');
  const $ = source(file);
  const T = L[lang];
  const order = (lang === 'ko' ? 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ' : '') + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#';
  const buckets = new Map([...order].map((k) => [k, []]));
  for (const t of ALL_TOOLS) buckets.get(initial(t.name[lang] || t.name.ko)).push(t);
  const coll = new Intl.Collator(lang);
  const anchor = (k) => (k === '#' ? 'n0' : lang === 'ko' && /[ㄱ-ㅎ]/.test(k) ? 'k' + 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'.indexOf(k) : k.toLowerCase());
  const bar = `<nav class="tn-index-bar" aria-label="${T.jump}">${[...order].map((k) => buckets.get(k).length ? `<a href="#${anchor(k)}">${k}</a>` : "").join('')}</nav>`;
  const secs = [...order].filter((k) => buckets.get(k).length).map((k) => `
        <section id="${anchor(k)}">
          <h2>${k}</h2>
          <div class="tn-rows">${buckets.get(k).sort((a, b) => coll.compare(a.name[lang] || a.name.ko, b.name[lang] || b.name.ko)).map((t) => row(t, lang)).join('')}</div>
        </section>`).join('');
  const docs = $('main section').toArray().filter((el) => !$(el).find('.tool-card').length && $(el).find('h2').length);
  const main = `<main class="flex-1 tn-page">${head(lang, {
    crumbs: [[T.home, lang === 'en' ? '/en' : '/']],
    h1: h1Of($, 'main h1'),
    lede: pOf($('main h1').first().nextAll('p').first()),
    flat: true,
    extra: findBtn(lang, 'all-tools-search-btn'),
  })}
    <div class="container-main">
      ${bar}
      <div class="tn-index">${secs}
      </div>${eBody(docHtmlFrom($, docs), lang, '')}
    </div>
  </main>`;
  writeMain(file, null, main);
}

/* ───────── 홈 ───────── */
function home(lang) {
  const file = path.join(ROOT, lang === 'en' ? 'en.html' : 'index.html');
  const $ = source(file);
  const T = L[lang];
  const secs = $('main section').toArray();
  const linksIn = (el) => $(el).find('a[href]').toArray().map((a) => norm($(a).attr('href'))).filter((h) => byPath.has(h));
  const hero = secs[0];
  const quick = $(hero).find('ul a').toArray().map((a) => ({ href: norm($(a).attr('href')), text: $(a).text().trim() })).filter((q) => byPath.has(q.href));
  // 섹션을 제목 i18n 키로 찾는다
  const byKey = (k) => secs.find((el) => $(el).find(`h2 [data-i18n="${k}"], h2[data-i18n="${k}"]`).length);
  const popular = linksIn(byKey('home.popularTools'));
  const fresh = linksIn(byKey('home.newTools'));
  const preview = {
    dev: linksIn(byKey('home.devTools')), life: linksIn(byKey('home.lifeTools')),
    pdf: linksIn(secs.find((el) => $(el).find('h2 [data-i18n="nav.pdf"]').length)),
    game: linksIn(secs.find((el) => $(el).find('h2 [data-i18n="nav.game"]').length)),
  };
  const why = secs.find((el) => $(el).find('[data-i18n="home.whyTitle"]').length);

  const quickHtml = quick.length ? `<ul class="tn-quick">${quick.map((q) => `<li><a class="tn-chip" href="${T.pre}${q.href}">${esc(q.text)}</a></li>`).join('')}</ul>` : '';
  const catsHtml = `<div class="tn-cats">${CATS.map((c) => {
    const n = ALL_TOOLS.filter((t) => t.category === c).length;
    const picks = (preview[c] && preview[c].length ? preview[c] : ALL_TOOLS.filter((t) => t.category === c).map((t) => t.path)).slice(0, 5);
    return `<div class="tn-cat"><a class="tn-cat-hd" href="${T.pre}/tools/${c}">${svg(c)}<span>${esc(T.cat[c])}</span><small>${T.count(n)}</small></a><ul>${picks.map((h) => { const t = byPath.get(h); return `<li><a href="${T.pre}${t.path}">${esc(t.name[lang] || t.name.ko)}</a></li>`; }).join('')}</ul><a class="tn-cat-all" href="${T.pre}/tools/${c}">${T.all}</a></div>`;
  }).join('')}</div>`;

  // 왜/FAQ 섹션: FAQ 는 접는 목록으로
  let doc = '';
  const homeFrag = fragment(lang, 'home');
  if (homeFrag) doc = eBody(homeFrag.body, lang, '');
  else if (why) {
    const $w = $(why);
    const parts = [];
    const title = $w.find('h2').first();
    parts.push(`<h2${title.attr('data-i18n') ? ` data-i18n="${title.attr('data-i18n')}"` : ''}>${title.html().trim()}</h2>`);
    $w.find('h3').each((_, h) => {
      const $h = $(h);
      if ($h.attr('data-i18n') === 'home.faqTitle') return;
      const p = $h.nextAll('p').first();
      parts.push(`<h3 data-i18n="${$h.attr('data-i18n') || ''}">${$h.html().trim()}</h3>`);
      if (p.length) parts.push(`<p data-i18n="${p.attr('data-i18n') || ''}">${p.html().trim()}</p>`);
    });
    const faqTitle = $w.find('[data-i18n="home.faqTitle"]');
    const qa = $w.find('h4').toArray().map((q) => {
      const $q = $(q); const a = $q.nextAll('p').first();
      return `<details><summary data-i18n="${$q.attr('data-i18n') || ''}">${$q.html().trim()}</summary><p data-i18n="${a.attr('data-i18n') || ''}">${a.html().trim()}</p></details>`;
    });
    doc = `
      <div class="tn-doc">
        <section class="tn-sec tn-prose">${parts.join('\n          ')}</section>
        ${qa.length ? `<section class="tn-sec"><h2 data-i18n="home.faqTitle">${faqTitle.length ? faqTitle.html().trim() : T.faq}</h2><div class="tn-qa">${qa.join('')}</div></section>` : ''}
      </div>`;
  }

  const h1 = $('main h1').first();
  const sub = $(hero).find('p').first();
  const main = `<main class="flex-1 tn-page">${head(lang, {
    h1: `<h1 class="tn-home-h1" data-i18n="${h1.attr('data-i18n')}">${h1.text().trim()}</h1>`,
    lede: homeFrag && homeFrag.lede ? `<p class="tn-lede">${esc(homeFrag.lede)}</p>` : `<p class="tn-lede" data-i18n="${sub.attr('data-i18n')}">${sub.text().trim()}</p>`,
    extra: `${findBtn(lang)}${quickHtml}`,
  })}
    <div class="container-main tn-lift">
      <div class="tn-panel"><div class="tn-panel-body">${catsHtml}</div></div>
      <div class="tn-pair">
        <section><h2>${T.popular}</h2><div class="tn-rows tn-one">${popular.map((h) => row(byPath.get(h), lang)).join('')}</div></section>
        <section><h2>${T.fresh}</h2><div class="tn-rows tn-one">${fresh.map((h) => row(byPath.get(h), lang)).join('')}</div></section>
      </div>
${doc}
    </div>
  </main>`;
  writeMain(file, null, main);
}

for (const lang of ['ko', 'en']) {
  for (const c of CATS) category(lang, c);
  allTools(lang);
  home(lang);
}
console.log('목록 페이지 12개 다시 만듦');
