// Toolneat - Common JS

// Google Analytics (gtag.js)
(function() {
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=G-XFC6R4YHXS';
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XFC6R4YHXS');
  window.gtag = gtag;
})();

// Theme Management (Dark Mode)

(function() {
  'use strict';

  // Get saved theme or default to 'light'
  const getTheme = () => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved;
    // Default to dark (not system preference)
    return 'dark';
  };

  // Apply theme to document
  const applyTheme = (theme) => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Initialize theme immediately (before DOM loads)
  const currentTheme = getTheme();
  applyTheme(currentTheme);

  // 마지막으로 누른 자리 (테마 전환 원이 여기서 퍼진다)
  let lastPointer = { x: window.innerWidth - 40, y: 32 };
  document.addEventListener('pointerdown', (e) => { lastPointer = { x: e.clientX, y: e.clientY }; }, true);

  // Theme toggle function (global)
  // 누른 자리에서 원이 퍼지며 바뀐다. 지원하지 않거나 동작 줄이기를 켠 경우 색만 부드럽게 바꾼다.
  window.toggleTheme = () => {
    const root = document.documentElement;
    const isDark = root.classList.contains('dark');
    const newTheme = isDark ? 'light' : 'dark';
    const apply = () => {
      try { localStorage.setItem('theme', newTheme); } catch (e) {}
      applyTheme(newTheme);
      if (typeof updateThemeIcon === 'function') updateThemeIcon(newTheme === 'dark');
    };
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.startViewTransition && !reduce) {
      const { x, y } = lastPointer;
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const vt = document.startViewTransition(apply);
      vt.ready.then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
          { duration: 420, easing: 'cubic-bezier(.23,1,.32,1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(() => {});
    } else {
      root.classList.add('tn-theming');
      apply();
      setTimeout(() => root.classList.remove('tn-theming'), 320);
    }
  };

  // Update theme icon (global)
  window.updateThemeIcon = (isDark) => {
    const sunIcon = document.getElementById('sun-icon');
    const moonIcon = document.getElementById('moon-icon');

    if (sunIcon && moonIcon) {
      if (isDark) {
        sunIcon.classList.add('hidden');
        moonIcon.classList.remove('hidden');
      } else {
        sunIcon.classList.remove('hidden');
        moonIcon.classList.add('hidden');
      }
    }
  };

  // Initialize icon state after DOM loads
  document.addEventListener('DOMContentLoaded', () => {
    const isDark = document.documentElement.classList.contains('dark');
    updateThemeIcon(isDark);
  });
})();

// Utility: Copy to clipboard
window.copyToClipboard = async (text, buttonEl) => {
  try {
    await navigator.clipboard.writeText(text);

    if (buttonEl) {
      const originalHTML = buttonEl.innerHTML;
      buttonEl.innerHTML = `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>`;
      buttonEl.classList.add('text-blue-600');

      setTimeout(() => {
        buttonEl.innerHTML = originalHTML;
        buttonEl.classList.remove('text-blue-600');
      }, 1500);
    }

    return true;
  } catch (err) {
    console.error('Copy failed:', err);
    return false;
  }
};

// Utility: Format number with commas
window.formatNumber = (num) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

// Utility: Debounce function (trailing edge - waits then executes)
window.debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Utility: Immediate debounce (leading + trailing - executes immediately, then debounces)
window.debounceImmediate = (func, wait) => {
  let timeout;
  let lastRun = 0;
  return function executedFunction(...args) {
    const now = Date.now();
    clearTimeout(timeout);

    // Execute immediately if enough time has passed
    if (now - lastRun >= wait) {
      lastRun = now;
      func(...args);
    } else {
      // Schedule trailing execution
      timeout = setTimeout(() => {
        lastRun = Date.now();
        func(...args);
      }, wait - (now - lastRun));
    }
  };
};

// Utility: Throttle function (execute at most once per interval)
window.throttle = (func, limit) => {
  let inThrottle;
  let lastArgs;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
        if (lastArgs) {
          func(...lastArgs);
          lastArgs = null;
        }
      }, limit);
    } else {
      lastArgs = args;
    }
  };
};

// 알림 (새 틀: 화면 아래 가운데 먹색 알림. 종류는 왼쪽 점 색으로만 구분)
window.toast = (() => {
  let box = null;
  const DOT = { success: '#2f9e44', error: '#e03131', warning: '#f08c00', info: 'var(--tn-primary)' };
  const ensure = () => {
    if (box && document.body.contains(box)) return box;
    box = document.createElement('div');
    box.className = 'tn-toasts';
    box.setAttribute('role', 'status');
    box.setAttribute('aria-live', 'polite');
    document.body.appendChild(box);
    return box;
  };
  const remove = (el) => {
    if (!el || el._gone) return;
    el._gone = true;
    clearTimeout(el._t);
    el.classList.add('tn-out');
    setTimeout(() => el.remove(), 230);
  };
  const show = (message, type = 'info', duration = 3000) => {
    const el = document.createElement('div');
    el.className = 'tn-toast';
    const dot = document.createElement('span');
    dot.style.cssText = 'width:8px;height:8px;border-radius:50%;flex:none;background:' + (DOT[type] || DOT.info);
    const txt = document.createElement('span');
    txt.textContent = message;
    el.append(dot, txt);
    ensure().appendChild(el);
    el._t = setTimeout(() => remove(el), duration);
    el.addEventListener('click', () => remove(el));
    return el;
  };
  return {
    show,
    success: (msg, duration) => show(msg, 'success', duration),
    error: (msg, duration) => show(msg, 'error', duration),
    warning: (msg, duration) => show(msg, 'warning', duration),
    info: (msg, duration) => show(msg, 'info', duration)
  };
})();

// Service Worker Registration
(function() {
  'use strict';

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      // Calculate SW path based on current location
      const swPath = '/sw.js';

      navigator.serviceWorker.register(swPath)
        .then((registration) => {
          console.log('[SW] Registered:', registration.scope);

          // Check for updates periodically
          setInterval(() => {
            registration.update();
          }, 60 * 60 * 1000); // Check every hour

          // Handle updates
          registration.addEventListener('updatefound', () => {
            const newWorker = registration.installing;
            console.log('[SW] Update found');

            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // New version available
                console.log('[SW] New version available');
              }
            });
          });
        })
        .catch((error) => {
          console.error('[SW] Registration failed:', error);
        });
    });
  }
})();
