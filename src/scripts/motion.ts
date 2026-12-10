// src/scripts/motion.ts
// Lightweight page lifecycle for Astro ClientRouter. No animation libraries.
//  • [data-reveal]  → lean-forward entrance (CSS in global.css) when scrolled into view
//  • .swash-draw    → Swash Line stroke draws when scrolled into view
//  • copy-to-clipboard buttons on the contact page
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

// Copy-to-clipboard (contact page) with visible + live-region feedback.
// The confirmation word comes from the button's data-done attribute (ui.yaml → copy.done).
function initCopy() {
  document.querySelectorAll<HTMLButtonElement>('.click-to-copy-btn').forEach((btn) => {
    const original = btn.textContent;
    let timer: number | undefined;
    const onCopy = async () => {
      const val = btn.getAttribute('data-copy') || '';
      if (!val) return;
      try {
        await navigator.clipboard.writeText(val);
        const done = btn.getAttribute('data-done') || '';
        const toast = document.getElementById('a11y-toast');
        if (toast) toast.textContent = `${done}: ${val}`;
        if (done) {
          btn.textContent = done;
          window.clearTimeout(timer);
          timer = window.setTimeout(() => { btn.textContent = original; }, 1800);
        }
      } catch {}
    };
    btn.addEventListener('click', onCopy);
    pageCleanups.push(() => { btn.removeEventListener('click', onCopy); window.clearTimeout(timer); });
  });
}

function initPage() {
  destroyPage();
  initReveal();
  initCopy();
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
