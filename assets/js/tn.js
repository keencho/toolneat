/**
 * Toolneat - 새 틀 공통 동작 (2026-11)
 * - 머리 메뉴에서 지금 분류 표시 (aria-current)
 * - .tn-tabs 탭 전환과 미끄러지는 표시줄
 * - [data-copy] 복사 버튼 (복사 뒤 잠깐 체크 표시)
 * - 광고 자리: 애드센스 승인 전에는 숨겨 둔다. 켤 때는 <html data-ads="on">
 */
(function () {
  'use strict';

  function markNav() {
    const p = location.pathname.replace(/^\/en(?=\/|$)/, '') || '/';
    document.querySelectorAll('.tn-nav a[data-nav]').forEach((a) => {
      const key = a.dataset.nav;
      const on = key === 'blog' ? p.startsWith('/blog') : p === '/tools/' + key || p.startsWith('/tools/' + key + '/');
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  function moveInd(tabs) {
    const ind = tabs.querySelector('.tn-ind');
    const cur = tabs.querySelector('[role="tab"][aria-selected="true"]');
    if (!ind || !cur) return;
    ind.style.width = cur.offsetWidth + 'px';
    ind.style.transform = 'translateX(' + cur.offsetLeft + 'px)';
  }

  function selectTab(tabs, tab, focus) {
    tabs.querySelectorAll('[role="tab"]').forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      const pane = document.getElementById(t.getAttribute('aria-controls'));
      if (pane) pane.hidden = !on;
    });
    if (focus) tab.focus();
    moveInd(tabs);
    tabs.dispatchEvent(new CustomEvent('tn-tab', { bubbles: true, detail: { id: tab.id } }));
  }

  function initTabs() {
    document.querySelectorAll('.tn-tabs').forEach((tabs) => {
      const list = Array.from(tabs.querySelectorAll('[role="tab"]'));
      if (!list.length) return;
      tabs.addEventListener('click', (e) => {
        const t = e.target.closest('[role="tab"]');
        if (t) selectTab(tabs, t, false);
      });
      tabs.addEventListener('keydown', (e) => {
        const i = list.indexOf(document.activeElement);
        if (i < 0) return;
        let n = -1;
        if (e.key === 'ArrowRight') n = (i + 1) % list.length;
        else if (e.key === 'ArrowLeft') n = (i - 1 + list.length) % list.length;
        else if (e.key === 'Home') n = 0;
        else if (e.key === 'End') n = list.length - 1;
        if (n >= 0) { e.preventDefault(); selectTab(tabs, list[n], true); }
      });
      // 처음에는 애니메이션 없이 자리만 잡는다
      const ind = tabs.querySelector('.tn-ind');
      if (ind) ind.style.transition = 'none';
      moveInd(tabs);
      requestAnimationFrame(() => { if (ind) ind.style.transition = ''; });
    });
    let raf = 0;
    addEventListener('resize', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => document.querySelectorAll('.tn-tabs').forEach(moveInd));
    });
    // 글꼴이 늦게 들어오면 탭 너비가 바뀐다
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => document.querySelectorAll('.tn-tabs').forEach(moveInd));
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      ta.remove();
      return ok;
    }
  }

  function initCopy() {
    document.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-copy]');
      if (!b) return;
      const sel = b.getAttribute('data-copy');
      const src = sel ? document.querySelector(sel) : null;
      const text = src ? ('value' in src ? src.value : src.textContent) : '';
      if (!text) return;
      if (src && src.select) src.select();
      const ok = await copyText(text);
      if (!ok) return;
      const label = b.querySelector('.tn-label');
      const done = b.getAttribute('data-done') || (document.documentElement.lang === 'en' ? 'Copied' : '복사했습니다');
      if (label) {
        if (!b.dataset.orig) b.dataset.orig = label.textContent;
        label.textContent = done;
      }
      b.classList.add('tn-done');
      clearTimeout(b._tnT);
      b._tnT = setTimeout(() => {
        b.classList.remove('tn-done');
        if (label && b.dataset.orig) label.textContent = b.dataset.orig;
      }, 1600);
    });
  }

  // 분류 페이지 묶음 거르기: .tn-filter [data-filter] → .tn-group[data-group]
  function initFilter() {
    const bar = document.querySelector('.tn-filter');
    if (!bar) return;
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('[data-filter]');
      if (!b) return;
      const f = b.dataset.filter;
      bar.querySelectorAll('[data-filter]').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      document.querySelectorAll('.tn-group[data-group]').forEach((g) => { g.hidden = f !== 'all' && g.dataset.group !== f; });
    });
  }

  function init() {
    markNav();
    initTabs();
    initCopy();
    initFilter();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.tnSelectTab = (id) => {
    const t = document.getElementById(id);
    const tabs = t && t.closest('.tn-tabs');
    if (tabs) selectTab(tabs, t, false);
  };
})();
