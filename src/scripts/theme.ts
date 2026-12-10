// src/scripts/theme.ts
// Theme toggle + placeholder-marker switch. The initial state is applied before
// paint by the inline script in Base.astro; this module handles interaction.
// Uses event delegation, so it survives ClientRouter navigations.

const THEME_KEY = 'apt-theme';
const MARKER_KEY = 'apt-markers';
const root = document.documentElement;

const isDark = () => root.getAttribute('data-theme') === 'dark';
const markersOn = () => root.hasAttribute('data-show-markers');

function sync() {
  document.querySelectorAll('[data-theme-toggle]').forEach((b) => b.setAttribute('aria-pressed', String(isDark())));
  document.querySelectorAll('[data-marker-toggle]').forEach((b) => b.setAttribute('aria-checked', String(markersOn())));
}

function setTheme(next: 'light' | 'dark', persist: boolean) {
  if (root.hasAttribute('data-theme-lock')) return;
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
  if (target?.closest('[data-marker-toggle]')) {
    const next = !markersOn();
    root.toggleAttribute('data-show-markers', next);
    try { localStorage.setItem(MARKER_KEY, next ? 'on' : 'off'); } catch {}
    sync();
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
