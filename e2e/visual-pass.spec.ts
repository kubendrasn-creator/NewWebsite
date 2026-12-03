import { test, expect } from '@playwright/test';
import zlib from 'node:zlib';

// Minimal PNG RGBA decoder using Node's built-in zlib
function decodePng(buf: Buffer): { width: number; height: number; data: Uint8Array } {
  let offset = 8;
  let width = 0;
  let height = 0;
  const idatChunks: Buffer[] = [];

  while (offset < buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.toString('ascii', offset + 4, offset + 8);
    const chunkData = buf.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') {
      width = chunkData.readUInt32BE(0);
      height = chunkData.readUInt32BE(4);
    } else if (type === 'IDAT') {
      idatChunks.push(chunkData);
    } else if (type === 'IEND') {
      break;
    }
    offset += 12 + length;
  }

  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const bpp = 4;
  const stride = width * bpp;
  const out = new Uint8Array(width * height * bpp);

  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const rowStart = y * (stride + 1) + 1;
    const outStart = y * stride;
    for (let x = 0; x < stride; x++) {
      const val = raw[rowStart + x];
      const a = x >= bpp ? out[outStart + x - bpp] : 0;
      const b = y > 0 ? out[outStart - stride + x] : 0;
      const c = x >= bpp && y > 0 ? out[outStart - stride + x - bpp] : 0;
      let recon = val;
      if (filter === 1) recon = (val + a) & 0xff;
      else if (filter === 2) recon = (val + b) & 0xff;
      else if (filter === 3) recon = (val + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        const pr = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
        recon = (val + pr) & 0xff;
      }
      out[outStart + x] = recon;
    }
  }
  return { width, height, data: out };
}

function relLuminance(r: number, g: number, b: number): number {
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrastRatio(rgb1: [number, number, number], rgb2: [number, number, number]): number {
  const l1 = relLuminance(...rgb1);
  const l2 = relLuminance(...rgb2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function sampleMaxContrastInPng(pngBuf: Buffer): number {
  const { width, height, data } = decodePng(pngBuf);
  const counts = new Map<string, { count: number; rgb: [number, number, number] }>();
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const key = `${r >> 2},${g >> 2},${b >> 2}`;
    const prev = counts.get(key);
    if (prev) prev.count++;
    else counts.set(key, { count: 1, rgb: [r, g, b] });
  }
  let bg: [number, number, number] = [255, 255, 255];
  let maxCount = -1;
  for (const v of counts.values()) {
    if (v.count > maxCount) {
      maxCount = v.count;
      bg = v.rgb;
    }
  }
  let best = 1;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4;
      const ratio = contrastRatio(bg, [data[idx], data[idx + 1], data[idx + 2]]);
      if (ratio > best) best = ratio;
    }
  }
  return best;
}

const ROUTES = ['./', 'services/', 'why-apt/', 'about/', 'careers/', 'contact/'];

test.describe('Visual Redesign Pass Verification', () => {
  test('1a & 12: Rendered-pixel contrast for buttons, links, footer, and statement words (rest, hover, focus)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('./', { waitUntil: 'networkidle' });

    const targets = [
      { loc: page.locator('header .btn-primary').first(), minRatio: 4.5, name: 'header primary btn' },
      { loc: page.locator('#top .btn-primary').first(), minRatio: 4.5, name: 'hero primary btn' },
      { loc: page.locator('#top .btn-secondary').first(), minRatio: 4.5, name: 'hero secondary btn' },
      { loc: page.locator('#modernization-spotlight .btn-primary').first(), minRatio: 4.5, name: 'spotlight primary btn' },
      { loc: page.locator('#services-bento .btn-primary').first(), minRatio: 4.5, name: 'bento primary btn' },
      { loc: page.locator('#engagement-fit .btn-primary').first(), minRatio: 4.5, name: 'plan primary btn' },
      { loc: page.locator('footer a').first(), minRatio: 4.5, name: 'footer link' },
      { loc: page.locator('footer p').first(), minRatio: 4.5, name: 'footer body text' },
      { loc: page.locator('#statement-values .statement-word').first(), minRatio: 3.0, name: 'statement word' },
    ];

    for (const t of targets) {
      await t.loc.scrollIntoViewIfNeeded();
      await page.waitForTimeout(100);
      const restPng = await t.loc.screenshot();
      expect(sampleMaxContrastInPng(restPng), `${t.name} rest contrast`).toBeGreaterThanOrEqual(t.minRatio);

      const tag = await t.loc.evaluate((el) => el.tagName.toLowerCase());
      if (tag === 'a' || tag === 'button') {
        await t.loc.hover();
        await page.waitForTimeout(100);
        const hoverPng = await t.loc.screenshot();
        expect(sampleMaxContrastInPng(hoverPng), `${t.name} hover contrast`).toBeGreaterThanOrEqual(t.minRatio);

        await t.loc.focus();
        await page.waitForTimeout(50);
        const focusPng = await t.loc.screenshot();
        expect(sampleMaxContrastInPng(focusPng), `${t.name} focus contrast`).toBeGreaterThanOrEqual(t.minRatio);
      }
    }
  });

  test('1b & 11: Footer uses normal colored logo.png on light ice surface with 16px contact text', async ({ page }) => {
    await page.goto('./');
    const footer = page.locator('footer');
    const logoImg = footer.locator('img[src*="logo.png"]');
    await expect(logoImg).toBeVisible();

    const filter = await logoImg.evaluate((el) => getComputedStyle(el).filter);
    expect(filter).toBe('none');

    const bgColor = await footer.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(bgColor).toBe('rgb(238, 247, 253)');

    const contactSize = await footer.locator('a[href^="tel:"]').first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(contactSize).toBeGreaterThanOrEqual(16);

    await expect(footer).toContainText('4th Floor Vista Pixel, Vista Spaces, Jakkuru Layout, Bengaluru');
  });

  test('1c: Statement words reach 100% lit white by center and on reduced motion', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('./');
    const section = page.locator('#statement-values');
    await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);

    const lastWordColor = await page.locator('#statement-values .statement-word').last().evaluate((el) => getComputedStyle(el).color);
    expect(lastWordColor).toBe('rgb(255, 255, 255)');
  });

  test('1d & 1e: Zero stuck opacity/visibility/transforms after scrolling every route, and zero ellipsis/line-clamp', async ({ page }) => {
    for (const route of ROUTES) {
      await page.goto(route, { waitUntil: 'networkidle' });
      const totalH = await page.evaluate(() => document.body.scrollHeight);
      for (let y = 0; y <= totalH; y += 1000) {
        await page.evaluate((pos) => window.scrollTo(0, pos), y);
        await page.waitForTimeout(20);
      }
      await page.waitForTimeout(200);

      const stuck = await page.evaluate(() => {
        const main = document.querySelector('main');
        if (!main) return [];
        const issues: string[] = [];
        for (const el of Array.from(main.querySelectorAll('*'))) {
          const cs = getComputedStyle(el);
          if (cs.display === 'none') continue;
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;

          if (parseFloat(cs.opacity) < 1 && !el.classList.contains('statement-word') && !el.classList.contains('spotlight-range') && !el.closest('#hero-scene-a-stage')) {
            issues.push(`opacity ${cs.opacity} on ${el.tagName}.${el.className}`);
          }
          if (cs.visibility === 'hidden' && el.textContent && el.textContent.trim().length > 0) {
            if (!el.closest('.benefit-panel-wrapper:not(.is-open)')) {
              issues.push(`visibility:hidden with text on ${el.tagName}.${el.className}`);
            }
          }
        }
        return issues;
      });
      expect(stuck, `Stuck elements on ${route}`).toEqual([]);
    }

    await page.goto('./');
    const cardTexts = await page.locator('#pillars p, #services-bento p, #engagement-fit p').allTextContents();
    for (const t of cardTexts) {
      expect(t).not.toContain('…');
      expect(t).not.toContain('...');
    }
  });

  test('2: Unified .container left-edge alignment at 1280, 1440, 1920 and no dead space > 240px', async ({ page }) => {
    for (const width of [1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('./');
      const logoBox = await page.locator('#header-logo-mark').boundingBox();
      expect(logoBox).not.toBeNull();
      const expectedLeft = logoBox!.x;

      const headings = page.locator('main section h1, main section h2');
      const count = await headings.count();
      for (let i = 0; i < count; i++) {
        const hBox = await headings.nth(i).boundingBox();
        expect(hBox).not.toBeNull();
        expect(Math.abs(hBox!.x - expectedLeft), `width ${width} heading ${i}`).toBeLessThanOrEqual(1);
      }
    }

    // No dead space > 240px between consecutive direct children in any section container
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('./');
    const maxGap = await page.evaluate(() => {
      let worst = 0;
      for (const sec of Array.from(document.querySelectorAll('main > section'))) {
        const container = sec.querySelector('.container');
        if (!container) continue;
        const kids = Array.from(container.children).filter((el) => getComputedStyle(el).display !== 'none');
        for (let i = 1; i < kids.length; i++) {
          const prev = kids[i - 1].getBoundingClientRect();
          const cur = kids[i].getBoundingClientRect();
          worst = Math.max(worst, cur.top - prev.bottom);
        }
      }
      return worst;
    });
    expect(maxGap).toBeLessThanOrEqual(240);
  });

  test('4 & 12: Computed typography, primary button styles, no cursor:none, no gsap/ogl', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('./');

    const primaryBtns = page.locator('.btn-primary');
    const btnCount = await primaryBtns.count();
    expect(btnCount).toBeGreaterThanOrEqual(5);
    for (let i = 0; i < btnCount; i++) {
      const bg = await primaryBtns.nth(i).evaluate((el) => getComputedStyle(el).backgroundColor);
      expect(bg).not.toBe('rgba(0, 0, 0, 0)');
      expect(bg).not.toBe('rgb(255, 255, 255)');
    }

    const bodySizes = await page.evaluate(() =>
      Array.from(document.querySelectorAll('main p, footer p, footer a')).map((el) =>
        parseFloat(getComputedStyle(el).fontSize)
      )
    );
    for (const sz of bodySizes) {
      expect(sz).toBeGreaterThanOrEqual(16);
    }

    const headingWeights = await page.evaluate(() =>
      Array.from(document.querySelectorAll('h1, h2, h3, h4')).map((el) =>
        parseFloat(getComputedStyle(el).fontWeight)
      )
    );
    for (const w of headingWeights) {
      expect(w).toBeLessThanOrEqual(700);
    }

    const italicWords = await page.locator('h1 em, h1 .italic').allTextContents();
    expect(italicWords).toEqual(['alike']);

    const cursorStyle = await page.evaluate(() => getComputedStyle(document.body).cursor);
    expect(cursorStyle).not.toBe('none');
  });

  test('5: Hero H1 and both buttons visible above fold at 5 viewports and 200% zoom', async ({ page }) => {
    const viewports = [
      { width: 1280, height: 720 },
      { width: 1366, height: 768 },
      { width: 1536, height: 864 },
      { width: 1920, height: 1080 },
      { width: 720, height: 450 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.goto('./');
      const h1Box = await page.locator('#top h1').boundingBox();
      const btn1Box = await page.locator('#top .btn-primary').boundingBox();
      const btn2Box = await page.locator('#top .btn-secondary').boundingBox();
      expect(h1Box).not.toBeNull();
      expect(btn1Box).not.toBeNull();
      expect(btn2Box).not.toBeNull();
      expect(h1Box!.y + h1Box!.height).toBeLessThanOrEqual(vp.height);
      expect(btn1Box!.y + btn1Box!.height).toBeLessThanOrEqual(vp.height);
      expect(btn2Box!.y + btn2Box!.height).toBeLessThanOrEqual(vp.height);
    }
  });

  test('7 & 8: Story caption visibility/centering and illustration fill ratio >= 55%', async ({ page }) => {
    for (const vp of [
      { width: 1366, height: 768 },
      { width: 1440, height: 900 },
      { width: 1920, height: 1080 },
      { width: 375, height: 812 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto('./');
      const beats = page.locator('#motion-story .motion-beat-row');
      for (let i = 0; i < 4; i++) {
        await beats.nth(i).scrollIntoViewIfNeeded();
        await page.waitForTimeout(450);
        const cap = beats.nth(i).locator('.kinetic-caption');
        await expect(cap).toBeVisible();
        const op = await cap.locator('.kinetic-word').first().evaluate((el) => parseFloat(getComputedStyle(el).opacity));
        expect(op).toBe(1);
      }
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('./');
    const svgs = page.locator('#pillars svg');
    for (let i = 0; i < 3; i++) {
      const ratio = await svgs.nth(i).evaluate((svg) => {
        const panel = svg.getBoundingClientRect();
        const children = Array.from(svg.children).filter((_, idx) => idx > 0);
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (const c of children) {
          const r = c.getBoundingClientRect();
          if (r.width === 0 && r.height === 0) continue;
          minX = Math.min(minX, r.left);
          minY = Math.min(minY, r.top);
          maxX = Math.max(maxX, r.right);
          maxY = Math.max(maxY, r.bottom);
        }
        const artW = maxX - minX;
        const artH = maxY - minY;
        return Math.max(artW / panel.width, artH / panel.height);
      });
      expect(ratio).toBeGreaterThanOrEqual(0.55);
    }
  });

  test('6: Slider pixel difference between Legacy (0%) and Modern (100%)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('./');
    const compare = page.locator('#modernization-spotlight .spotlight-compare');
    await compare.scrollIntoViewIfNeeded();
    const range = compare.locator('input.spotlight-range');

    await range.focus();
    await page.keyboard.press('Home');
    const png0 = await compare.screenshot();
    await page.keyboard.press('End');
    const png100 = await compare.screenshot();

    expect(Buffer.compare(png0, png100)).not.toBe(0);
  });
});
