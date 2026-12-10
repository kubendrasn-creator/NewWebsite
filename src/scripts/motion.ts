// src/scripts/motion.ts
// Lightweight page lifecycle for Astro ClientRouter. No animation libraries.
//  • [data-reveal]  → lean-forward entrance (CSS in global.css) when scrolled into view
//  • .swash-draw    → Swash Line stroke draws when scrolled into view
//  • legacy handlers (About accordion, copy buttons, Why Apt tabs) until Phase 2
// Reduced motion: CSS shows everything in its final state; observers still mark
// elements so nothing can stay hidden.

let pageCleanups: Array<() => void> = [];

function destroyPage() {
  while (pageCleanups.length) {
    try { pageCleanups.pop()?.(); } catch {}
  }
}

function initReveal() {
  const targets = document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in), .swash-draw:not(.is-in)');
  if (!targets.length) return;

  // Normalise Swash Line paths so dash offsets work in path-length units.
  document.querySelectorAll<SVGPathElement>('.swash-draw path').forEach((p) => p.setAttribute('pathLength', '1'));

  if (!('IntersectionObserver' in window)) {
    targets.forEach((t) => t.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );
  targets.forEach((t) => io.observe(t));
  pageCleanups.push(() => io.disconnect());
}

function initLegacy() {
  // About accordion
  document.querySelectorAll<HTMLButtonElement>('.benefit-card-toggle').forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute('aria-controls') || '');
    const chevron = btn.querySelector('.benefit-chevron');
    if (!panel) return;
    const onToggle = () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      panel.classList.toggle('is-open', open);
      chevron?.classList.toggle('is-open', open);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') onToggle();
    };
    btn.addEventListener('click', onToggle);
    btn.addEventListener('keydown', onKey);
    pageCleanups.push(() => {
      btn.removeEventListener('click', onToggle);
      btn.removeEventListener('keydown', onKey);
    });
  });

  // Copy-to-clipboard with live-region feedback
  document.querySelectorAll<HTMLButtonElement>('.click-to-copy-btn').forEach((btn) => {
    const onCopy = async () => {
      const val = btn.getAttribute('data-copy-value') || btn.getAttribute('data-copy') || '';
      if (!val) return;
      try {
        await navigator.clipboard.writeText(val);
        const toast = document.getElementById('a11y-toast');
        if (toast) toast.textContent = `Copied ${val} to clipboard`;
      } catch {}
    };
    btn.addEventListener('click', onCopy);
    pageCleanups.push(() => btn.removeEventListener('click', onCopy));
  });

  // Why Apt engagement-model tabs
  const tabButtons = document.querySelectorAll<HTMLButtonElement>('.why-apt-tab-btn');
  const tabPanels = document.querySelectorAll<HTMLElement>('.why-apt-tab-panel');
  tabButtons.forEach((btn) => {
    const targetId = btn.getAttribute('data-tab-target');
    if (!targetId) return;
    const onClick = () => {
      tabButtons.forEach((b) => {
        const active = b === btn;
        b.setAttribute('aria-selected', String(active));
        b.classList.toggle('bg-[#0070a8]', active);
        b.classList.toggle('text-white', active);
        b.classList.toggle('bg-white', !active);
        b.classList.toggle('text-[#003074]', !active);
      });
      tabPanels.forEach((p) => p.classList.toggle('hidden', p.id !== targetId));
    };
    btn.addEventListener('click', onClick);
    pageCleanups.push(() => btn.removeEventListener('click', onClick));
  });
}

function initPage() {
  destroyPage();
  initReveal();
  initLegacy();
}

let hasNavigated = false;
document.addEventListener('astro:before-swap', destroyPage);
document.addEventListener('astro:page-load', () => {
  initPage();
  // After a client-side navigation, move focus to the new page's h1.
  if (hasNavigated && !location.hash) {
    const h1 = document.querySelector<HTMLElement>('main h1');
    if (h1) {
      h1.setAttribute('tabindex', '-1');
      h1.focus({ preventScroll: true });
      h1.addEventListener('blur', () => h1.removeAttribute('tabindex'), { once: true });
    }
  }
  hasNavigated = true;
});
