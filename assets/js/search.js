/**
 * Toolneat - 도구 찾기 (명령 팔레트)
 * Ctrl+K 로 열고, 이름·설명·태그를 Fuse.js 로 찾는다. 한글 초성(ㅈㅅ → JSON 정렬 같은)도 받는다.
 * 노출: window.openSearch, window.closeSearch
 */
(function () {
  'use strict';

  const RECENT_KEY = 'toolneat-recent-searches';
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const LABELS = {
    ko: { ph: '도구 이름이나 하고 싶은 일', recent: '최근 연 도구', popular: '많이 쓰는 도구', tools: '도구', none: '맞는 도구가 없습니다. 다른 낱말로 찾아 보세요.', move: '이동', open: '열기', close: '닫기' },
    en: { ph: 'Tool name or what you want to do', recent: 'Recently opened', popular: 'Popular', tools: 'Tools', none: 'No tool matches. Try another word.', move: 'Move', open: 'Open', close: 'Close' }
  };
  const CATS = { dev: { ko: '개발', en: 'Dev' }, life: { ko: '생활', en: 'Life' }, pdf: { ko: 'PDF', en: 'PDF' }, game: { ko: '게임', en: 'Game' } };
  const ICONS = {
    dev: '<path d="M7 7 3 11l4 4M15 7l4 4-4 4M12.5 5l-3 12"/>',
    life: '<rect x="5" y="3" width="12" height="16" rx="2"/><path d="M8 7h6M8 11h1M11 11h1M8 15h1M11 15h1"/>',
    pdf: '<path d="M6 3h7l4 4v12H6z"/><path d="M13 3v4h4"/>',
    game: '<rect x="3" y="7" width="16" height="9" rx="3"/><path d="M7 10v3M5.5 11.5h3"/>'
  };

  let fuse = null;
  let pal = null;
  let input = null;
  let list = null;
  let items = [];
  let sel = 0;
  let lastFocus = null;

  const lang = () => (window.getCurrentLang ? window.getCurrentLang() : (location.pathname.startsWith('/en') ? 'en' : 'ko'));
  const t = (k) => (LABELS[lang()] || LABELS.ko)[k];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // 한글 글자를 초성으로 (가 → ㄱ). 한글이 아니면 그대로 둔다.
  function toCho(s) {
    let out = '';
    for (const ch of s) {
      const c = ch.charCodeAt(0) - 0xac00;
      out += c >= 0 && c < 11172 ? CHO[Math.floor(c / 588)] : ch;
    }
    return out;
  }
  const isChoOnly = (q) => /^[ㄱ-ㅎ\s]+$/.test(q);

  function getRecent() {
    try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); } catch (e) { return []; }
  }
  function saveRecent(id) {
    try {
      const r = getRecent().filter((x) => x !== id);
      r.unshift(id);
      localStorage.setItem(RECENT_KEY, JSON.stringify(r.slice(0, 5)));
    } catch (e) { /* 저장 못 해도 이동은 한다 */ }
  }

  // 검색어를 이름 안에서 찾아 표시한다 (이어진 글자만, 초성 검색은 같은 자리)
  function highlight(name, q) {
    if (!q) return esc(name);
    const qq = q.toLowerCase();
    const hay = isChoOnly(q) ? toCho(name) : name.toLowerCase();
    const i = hay.indexOf(qq);
    if (i < 0) return esc(name);
    return esc(name.slice(0, i)) + '<mark>' + esc(name.slice(i, i + qq.length)) + '</mark>' + esc(name.slice(i + qq.length));
  }

  function search(q) {
    if (typeof ALL_TOOLS === 'undefined') return [];
    const L = lang();
    if (isChoOnly(q)) {
      const qq = q.replace(/\s+/g, '');
      const flat = (s) => toCho(s).replace(/\s+/g, '');
      return ALL_TOOLS.filter((tool) => flat(getToolName(tool, L)).includes(qq) || flat(tool.name.ko).includes(qq)).slice(0, 12);
    }
    if (!fuse && typeof Fuse !== 'undefined') {
      fuse = new Fuse(ALL_TOOLS, {
        keys: [{ name: 'name.ko', weight: 3 }, { name: 'name.en', weight: 3 }, { name: 'description.ko', weight: 2 }, { name: 'description.en', weight: 2 }, { name: 'tags', weight: 1 }],
        threshold: 0.4, ignoreLocation: true
      });
    }
    if (fuse) return fuse.search(q).slice(0, 12).map((r) => r.item);
    const low = q.toLowerCase();
    return ALL_TOOLS.filter((tool) => (getToolName(tool, L) + ' ' + getToolDescription(tool, L) + ' ' + (tool.tags || []).join(' ')).toLowerCase().includes(low)).slice(0, 12);
  }

  function row(tool, q, idx) {
    const L = lang();
    const cat = CATS[tool.category] ? CATS[tool.category][L] : '';
    return `<a class="tn-it" role="option" id="tn-opt-${idx}" data-i="${idx}" href="${esc(getToolPath(tool, L))}" aria-selected="false">` +
      `<svg viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[tool.category] || ICONS.dev}</svg>` +
      `<span class="tn-nm">${highlight(getToolName(tool, L), q)}</span>` +
      `<span class="tn-ds">${esc(getToolDescription(tool, L))}</span>` +
      `<span class="tn-kind">${esc(cat)}</span></a>`;
  }

  function render() {
    const q = input.value.trim();
    let html = '';
    items = [];
    const add = (tool, qq) => { html += row(tool, qq, items.length); items.push(tool); };
    if (!q) {
      const recent = getRecent().map((id) => getToolById(id)).filter(Boolean).slice(0, 4);
      const popular = getPopularTools().filter((p) => !recent.includes(p)).slice(0, 8 - recent.length);
      if (recent.length) {
        html += `<div class="tn-grp">${t('recent')}</div>`;
        recent.forEach((tool) => add(tool, ''));
      }
      html += `<div class="tn-grp">${t('popular')}</div>`;
      popular.forEach((tool) => add(tool, ''));
    } else {
      const found = search(q);
      if (!found.length) {
        html = `<div class="tn-empty">${t('none')}</div>`;
      } else {
        html += `<div class="tn-grp">${t('tools')}</div>`;
        found.forEach((tool) => add(tool, q));
      }
    }
    list.innerHTML = html;
    sel = 0;
    mark();
  }

  function mark() {
    list.querySelectorAll('.tn-it').forEach((el) => {
      const on = Number(el.dataset.i) === sel;
      el.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) {
        input.setAttribute('aria-activedescendant', el.id);
        el.scrollIntoView({ block: 'nearest' });
      }
    });
    if (!items.length) input.removeAttribute('aria-activedescendant');
  }

  function go(i) {
    const tool = items[i];
    if (!tool) return;
    saveRecent(tool.id);
    location.href = getToolPath(tool, lang());
  }

  function build() {
    if (pal) pal.remove();
    pal = document.createElement('div');
    pal.className = 'tn-pal';
    pal.id = 'tn-search';
    pal.innerHTML =
      '<div class="tn-scrim" data-close></div>' +
      `<div class="tn-box" role="dialog" aria-modal="true" aria-label="${esc(t('ph'))}">` +
        '<div class="tn-q">' +
          '<svg viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 4 4"/></svg>' +
          `<input type="text" id="search-input" role="combobox" aria-expanded="true" aria-controls="tn-pal-list" autocomplete="off" spellcheck="false" placeholder="${esc(t('ph'))}">` +
        '</div>' +
        '<div class="tn-list" id="tn-pal-list" role="listbox"></div>' +
        `<div class="tn-ft"><span><kbd class="tn-kbd">↑↓</kbd> ${t('move')}</span><span><kbd class="tn-kbd">Enter</kbd> ${t('open')}</span><span><kbd class="tn-kbd">Esc</kbd> ${t('close')}</span></div>` +
      '</div>';
    document.body.appendChild(pal);
    input = pal.querySelector('input');
    list = pal.querySelector('.tn-list');

    input.addEventListener('input', render);
    pal.querySelector('[data-close]').addEventListener('click', closeSearch);
    list.addEventListener('mousemove', (e) => {
      const el = e.target.closest('.tn-it');
      if (el && Number(el.dataset.i) !== sel) { sel = Number(el.dataset.i); mark(); }
    });
    list.addEventListener('click', (e) => {
      const el = e.target.closest('.tn-it');
      if (!el || e.ctrlKey || e.metaKey || e.shiftKey) return; // 새 탭 열기는 브라우저에 맡긴다
      e.preventDefault();
      go(Number(el.dataset.i));
    });
    input.addEventListener('keydown', (e) => {
      if (e.isComposing) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); if (items.length) { sel = (sel + 1) % items.length; mark(); } }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (items.length) { sel = (sel - 1 + items.length) % items.length; mark(); } }
      else if (e.key === 'Enter') { e.preventDefault(); go(sel); }
    });
    // 포커스가 창 밖으로 나가지 않게
    pal.addEventListener('keydown', (e) => { if (e.key === 'Tab') { e.preventDefault(); input.focus(); } });
  }

  function openSearch() {
    if (!pal) build();
    if (pal.classList.contains('tn-open')) return;
    lastFocus = document.activeElement;
    pal.classList.add('tn-open');
    document.documentElement.style.overflow = 'hidden';
    input.value = '';
    render();
    input.focus();
  }

  function closeSearch() {
    if (!pal || !pal.classList.contains('tn-open')) return;
    pal.classList.remove('tn-open');
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function init() {
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        if (pal && pal.classList.contains('tn-open')) closeSearch(); else openSearch();
      } else if (e.key === 'Escape') {
        closeSearch();
      }
    });
    // 헤더가 늦게 주입될 수 있어 위임으로 받는다
    document.addEventListener('click', (e) => {
      const b = e.target.closest('#header-search-btn, #mobile-search-btn, #all-tools-search-btn, [data-open-search]');
      if (b) { e.preventDefault(); openSearch(); }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  // 언어가 바뀌면 문구를 새로 만든다
  document.addEventListener('i18nApplied', () => {
    if (!pal) return;
    const wasOpen = pal.classList.contains('tn-open');
    build();
    if (wasOpen) { pal.classList.add('tn-open'); render(); input.focus(); }
  });

  window.openSearch = openSearch;
  window.closeSearch = closeSearch;
})();
