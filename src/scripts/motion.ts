// src/scripts/motion.ts
// Lightweight native motion & lifecycle engine for Astro ClientRouter.
// Zero GSAP, zero OGL, zero custom cursor, zero scroll trapping.

declare global {
  interface Window {
    __apt_global_init?: boolean;
    __perf?: {
      scrollTriggers: () => number;
      lenisInstances: number;
      cursorInstances: number;
    };
  }
}

let pageCleanups: Array<() => void> = [];

function initGlobalSingletons() {
  if (typeof window === 'undefined' || window.__apt_global_init) return;
  window.__apt_global_init = true;

  history.scrollRestoration = 'auto';

  window.__perf = {
    scrollTriggers: () => 0,
    lenisInstances: 0,
    cursorInstances: 0,
  };
}

export function destroyPage() {
  while (pageCleanups.length > 0) {
    const fn = pageCleanups.pop();
    try {
      fn?.();
    } catch {}
  }
}

export function initPage() {
  initGlobalSingletons();
  destroyPage();

  const headerEl = document.getElementById('site-header');
  const headerH = headerEl?.offsetHeight || 80;
  document.documentElement.style.setProperty('--header-h', `${headerH}px`);

  // 1. Header shadow & Scroll Progress Bar
  const progressBar = document.getElementById('scroll-progress-bar');
  let rafScroll: number | null = null;
  const onScroll = () => {
    if (rafScroll !== null) return;
    rafScroll = window.requestAnimationFrame(() => {
      rafScroll = null;
      const y = window.scrollY || 0;
      if (headerEl) {
        const scrolled = y > 40;
        headerEl.classList.toggle('header-scrolled', scrolled);
        headerEl.classList.toggle('header-top', !scrolled);
        document.documentElement.style.setProperty('--header-h', scrolled ? '64px' : '72px');
      }
      if (progressBar) {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const p = docH > 0 ? Math.max(0, Math.min(1, y / docH)) : 0;
        progressBar.style.transform = `scaleX(${p.toFixed(4)})`;
      }
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  pageCleanups.push(() => {
    window.removeEventListener('scroll', onScroll);
    if (rafScroll !== null) window.cancelAnimationFrame(rafScroll);
  });

  // 2. Independently Expandable Accordion (/about/)
  const toggles = document.querySelectorAll<HTMLButtonElement>('.benefit-card-toggle');
  toggles.forEach((btn) => {
    const targetId = btn.getAttribute('aria-controls');
    if (!targetId) return;
    const panel = document.getElementById(targetId);
    const chevron = btn.querySelector('.benefit-chevron');
    if (!panel) return;

    const onToggle = () => {
      const isExpanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', isExpanded ? 'false' : 'true');
      panel.classList.toggle('is-open', !isExpanded);
      chevron?.classList.toggle('is-open', !isExpanded);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
        onToggle();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onToggle();
      }
    };

    btn.addEventListener('click', onToggle);
    btn.addEventListener('keydown', onKeyDown);

    pageCleanups.push(() => {
      btn.removeEventListener('click', onToggle);
      btn.removeEventListener('keydown', onKeyDown);
    });
  });

  // 3. Pause Motion Toggle (WCAG 2.2.2 compliance)
  const pauseToggleBtn = document.getElementById('pause-motion-toggle');
  const pauseToggleText = document.getElementById('pause-motion-text');
  if (pauseToggleBtn) {
    const updatePauseButtonUI = (isPaused: boolean) => {
      const label = isPaused ? 'Resume motion' : 'Pause motion';
      if (pauseToggleText) {
        pauseToggleText.textContent = label;
      } else {
        pauseToggleBtn.textContent = label;
      }
      pauseToggleBtn.setAttribute('aria-pressed', isPaused ? 'true' : 'false');
      if (isPaused) {
        document.documentElement.setAttribute('data-motion', 'paused');
      } else {
        document.documentElement.removeAttribute('data-motion');
      }
    };

    let initialPaused = false;
    try {
      initialPaused = sessionStorage.getItem('apt_motion_paused') === 'true';
    } catch {}
    updatePauseButtonUI(initialPaused);

    const onTogglePause = () => {
      let isPaused = false;
      try {
        isPaused = sessionStorage.getItem('apt_motion_paused') === 'true';
        isPaused = !isPaused;
        sessionStorage.setItem('apt_motion_paused', isPaused ? 'true' : 'false');
      } catch {
        isPaused = !document.documentElement.hasAttribute('data-motion');
      }
      updatePauseButtonUI(isPaused);
      window.dispatchEvent(new CustomEvent('apt:motion-change', { detail: { paused: isPaused } }));
    };

    pauseToggleBtn.addEventListener('click', onTogglePause);
    pageCleanups.push(() => pauseToggleBtn.removeEventListener('click', onTogglePause));
  }

  // 4. Click to Copy Handler with ARIA Live Toast
  const copyButtons = document.querySelectorAll<HTMLButtonElement>('.click-to-copy-btn');
  copyButtons.forEach((btn) => {
    const onCopy = async () => {
      const val = btn.getAttribute('data-copy-value') || btn.getAttribute('data-copy') || '';
      if (!val) return;
      try {
        await navigator.clipboard.writeText(val);
        const toast = document.getElementById('a11y-toast');
        if (toast) {
          toast.textContent = `Copied ${val} to clipboard`;
        }
      } catch (err) {
        console.warn('Clipboard write failed:', err);
      }
    };
    btn.addEventListener('click', onCopy);
    pageCleanups.push(() => btn.removeEventListener('click', onCopy));
  });

  // 5. Why Apt Model Tabs (/why-apt/)
  const tabButtons = document.querySelectorAll<HTMLButtonElement>('.why-apt-tab-btn');
  const tabPanels = document.querySelectorAll<HTMLElement>('.why-apt-tab-panel');
  if (tabButtons.length && tabPanels.length) {
    tabButtons.forEach((btn) => {
      const targetId = btn.getAttribute('data-tab-target');
      if (!targetId) return;
      const onClick = () => {
        tabButtons.forEach((b) => {
          const active = b === btn;
          b.setAttribute('aria-selected', active ? 'true' : 'false');
          b.classList.toggle('bg-[#0070a8]', active);
          b.classList.toggle('text-white', active);
          b.classList.toggle('bg-white', !active);
          b.classList.toggle('text-[#003074]', !active);
        });
        tabPanels.forEach((p) => {
          const match = p.id === targetId;
          p.classList.toggle('hidden', !match);
        });
      };
      btn.addEventListener('click', onClick);
      pageCleanups.push(() => btn.removeEventListener('click', onClick));
    });
  }
}

if (typeof window !== 'undefined') {
  document.addEventListener('astro:before-swap', (event: any) => {
    destroyPage();
    try {
      const isMotionPaused = sessionStorage.getItem('apt_motion_paused') === 'true';
      if (isMotionPaused && event?.newDocument?.documentElement) {
        event.newDocument.documentElement.setAttribute('data-motion', 'paused');
      }
    } catch {}
  });

  let hasInitialLoaded = false;

  document.addEventListener('astro:page-load', () => {
    initPage();

    if (hasInitialLoaded) {
      const h1 = (document.querySelector('main h1') || document.querySelector('h1')) as HTMLElement | null;
      if (h1) {
        h1.setAttribute('tabindex', '-1');
        h1.focus({ preventScroll: true });
        h1.addEventListener('blur', () => h1.removeAttribute('tabindex'), { once: true });
      }
    }
    hasInitialLoaded = true;
  });

  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    initPage();
  } else {
    document.addEventListener('DOMContentLoaded', initPage);
  }
}
