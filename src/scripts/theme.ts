// src/scripts/theme.ts
// Theme toggle. The initial state is applied before
// paint by the inline script in Base.astro; this module handles interaction.
// Uses event delegation, so it survives ClientRouter navigations.

const THEME_KEY = 'apt-theme';
const root = document.documentElement;

const isDark = () => root.getAttribute('data-theme') === 'dark';

function sync() {
  document.querySelectorAll('[data-theme-toggle]').forEach((b) => b.setAttribute('aria-pressed', String(isDark())));
}

function setTheme(next: 'light' | 'dark', persist: boolean) {
  const apply = () => {
    root.setAttribute('data-theme', next);
    sync();
  };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (doc.startViewTransition && !reduce) doc.startViewTransition(apply);
  else apply();
  if (persist) {
    try { localStorage.setItem(THEME_KEY, next); } catch {}
  }
}

document.addEventListener('click', (e) => {
  const target = e.target as Element | null;
  if (target?.closest('[data-theme-toggle]')) {
    setTheme(isDark() ? 'light' : 'dark', true);
  }
});

// Follow the system setting until the visitor makes an explicit choice.
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  let stored: string | null = null;
  try { stored = localStorage.getItem(THEME_KEY); } catch {}
  if (!stored) setTheme(e.matches ? 'dark' : 'light', false);
});

document.addEventListener('astro:page-load', sync);
sync();
