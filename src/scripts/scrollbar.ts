// src/scripts/scrollbar.ts
// Overlay scrollbar, the same in every browser. The native page scrollbar is
// hidden (html.sb-custom in global.css), so no gutter strip is reserved, and a
// slim translucent thumb is drawn on top of the page instead. It appears while
// the page scrolls, when the pointer is near the right edge, or while dragging.
//
// Only enabled for mouse-like pointers; touch devices keep their own overlay
// scrollbars. Without JavaScript the normal browser scrollbar is used.
export {};

const doc = document.documentElement;
const EDGE_PX = 24;      // pointer this close to the right edge shows the bar
const HIDE_AFTER = 900;  // ms after the last scroll before the bar fades out
const MIN_THUMB = 40;    // px
const INSET = 2;         // px gap above and below the track

if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  doc.classList.add('sb-custom');

  let bar: HTMLDivElement;
  let thumb: HTMLDivElement;
  let scrolling = false;
  let nearEdge = false;
  let dragging = false;
  let timer: number | undefined;
  let thumbH = 0;
  let travel = 0;

  const maxScroll = () => doc.scrollHeight - window.innerHeight;

  function show() {
    bar.classList.toggle('is-visible', scrolling || nearEdge || dragging);
  }

  function layout() {
    const vh = window.innerHeight;
    const max = maxScroll();
    bar.hidden = max <= 0;
    if (max <= 0) return;
    const track = vh - INSET * 2;
    thumbH = Math.max(MIN_THUMB, (track * vh) / doc.scrollHeight);
    travel = track - thumbH;
    thumb.style.blockSize = `${thumbH}px`;
    thumb.style.transform = `translateY(${(window.scrollY / max) * travel}px)`;
  }

  function mount() {
    if (bar?.isConnected) return;
    bar = document.createElement('div');
    bar.className = 'sb';
    bar.setAttribute('aria-hidden', 'true');
    thumb = document.createElement('div');
    thumb.className = 'sb-thumb';
    bar.append(thumb);
    document.body.append(bar);

    // Drag the thumb.
    thumb.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      dragging = true;
      show();
      thumb.setPointerCapture(e.pointerId);
      const startY = e.clientY;
      const startScroll = window.scrollY;
      const move = (ev: PointerEvent) => {
        if (travel > 0) window.scrollTo({ top: startScroll + ((ev.clientY - startY) / travel) * maxScroll(), behavior: 'instant' });
      };
      const up = () => {
        dragging = false;
        show();
        thumb.removeEventListener('pointermove', move);
        thumb.removeEventListener('pointerup', up);
        thumb.removeEventListener('pointercancel', up);
      };
      thumb.addEventListener('pointermove', move);
      thumb.addEventListener('pointerup', up);
      thumb.addEventListener('pointercancel', up);
    });

    // Click the track to jump there.
    bar.addEventListener('pointerdown', (e) => {
      if (e.target !== bar || travel <= 0) return;
      const y = e.clientY - INSET - thumbH / 2;
      window.scrollTo({ top: (Math.min(Math.max(y, 0), travel) / travel) * maxScroll() });
    });

    layout();
  }

  mount();

  window.addEventListener('scroll', () => {
    layout();
    scrolling = true;
    show();
    window.clearTimeout(timer);
    timer = window.setTimeout(() => { scrolling = false; show(); }, HIDE_AFTER);
  }, { passive: true });

  window.addEventListener('resize', layout, { passive: true });
  const ro = new ResizeObserver(layout);
  ro.observe(document.body);

  document.addEventListener('pointermove', (e) => {
    const next = e.clientX >= doc.clientWidth - EDGE_PX;
    if (next !== nearEdge) { nearEdge = next; show(); }
  }, { passive: true });
  document.addEventListener('pointerleave', () => { nearEdge = false; show(); });

  // ClientRouter swaps <body>: put the bar back and re-measure on each page.
  document.addEventListener('astro:page-load', () => {
    mount();
    ro.disconnect();
    ro.observe(document.body);
    layout();
  });
}
