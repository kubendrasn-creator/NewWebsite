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
const VISION_TEXT = 'Our Vision is to help small and mid-sized enterprises reap the benefits of modern technology and globalization.';

test.describe('Art Direction Phase 1 Verification', () => {
  test('0a & 12: Rendered-pixel contrast for buttons, links, footer, and statement words (rest, hover, focus)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('./', { waitUntil: 'networkidle' });

    const targets = [
      { loc: page.locator('header .btn-primary').first(), minRatio: 4.5, name: 'header primary btn' },
      { loc: page.locator('#top .btn-primary').first(), minRatio: 4.5, name: 'hero primary btn' },
      { loc: page.locator('#top .btn-secondary').first(), minRatio: 4.5, name: 'hero secondary btn' },
      { loc: page.locator('#services-index .btn-primary').first(), minRatio: 4.5, name: 'services primary btn' },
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
        await page.waitForTimeout(320);
        const hoverPng = await t.loc.screenshot();
        expect(sampleMaxContrastInPng(hoverPng), `${t.name} hover contrast`).toBeGreaterThanOrEqual(t.minRatio);

        await t.loc.focus();
        await page.waitForTimeout(100);
        const focusPng = await t.loc.screenshot();
        expect(sampleMaxContrastInPng(focusPng), `${t.name} focus contrast`).toBeGreaterThanOrEqual(t.minRatio);
      }
    }
  });

  test('0c: Plus Jakarta Sans variable font loads cleanly under /NewWebsite/ with no 404s', async ({ page }) => {
    const failedFonts: string[] = [];
    page.on('response', (res) => {
      if (res.url().includes('.woff2') && res.status() >= 400) {
        failedFonts.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.goto('./', { waitUntil: 'networkidle' });
    expect(failedFonts).toEqual([]);

    const fontCheck = await page.evaluate(async () => {
      await document.fonts.ready;
      await document.fonts.load('600 16px "Plus Jakarta Sans"');
      await document.fonts.load('italic 700 48px "Plus Jakarta Sans"');
      return {
        normal600: document.fonts.check('600 16px "Plus Jakarta Sans"'),
        italic700: document.fonts.check('italic 700 48px "Plus Jakarta Sans"'),
        loadedCount: Array.from(document.fonts).filter((f) => f.status === 'loaded').length,
      };
    });
    expect(fontCheck.normal600).toBe(true);
    expect(fontCheck.italic700).toBe(true);
    expect(fontCheck.loadedCount).toBeGreaterThanOrEqual(2);
  });

  test('0d: Service numerals follow displayed order 01..06 and vision sentence appears only in hero and /about/', async ({ page }) => {
    await page.goto('./');
    const nums = await page.locator('#services-index .service-row-num').allTextContents();
    expect(nums.map((s) => s.trim())).toEqual(['01', '02', '03', '04', '05', '06']);

    for (const route of ROUTES) {
      await page.goto(route);
      const bodyText = ((await page.locator('body').textContent()) || '').replace(/\s+/g, ' ');
      const matches = bodyText.split(VISION_TEXT).length - 1;
      if (route === './' || route === 'about/') {
        expect(matches, `Vision sentence count on ${route}`).toBe(1);
      } else {
        expect(matches, `Vision sentence count on ${route}`).toBe(0);
      }
    }
  });

  test('0b: Zero stuck opacity < 1 in <main> after scrolling every route', async ({ page }) => {
    for (const route of ROUTES) {
      await page.goto(route, { waitUntil: 'networkidle' });
      const totalH = await page.evaluate(() => document.body.scrollHeight);
      for (let y = 0; y <= totalH; y += 1000) {
        await page.evaluate((pos) => window.scrollTo(0, pos), y);
        await page.waitForTimeout(20);
      }
      await page.waitForTimeout(250);

      const stuck = await page.evaluate(() => {
        const main = document.querySelector('main');
        if (!main) return [];
        const issues: string[] = [];
        for (const el of Array.from(main.querySelectorAll('*'))) {
          const cs = getComputedStyle(el);
          if (cs.display === 'none') continue;
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;

          if (
            parseFloat(cs.opacity) < 1 &&
            !el.classList.contains('statement-word') &&
            !el.classList.contains('spotlight-range') &&
            !el.closest('#services-preview-panel')
          ) {
            issues.push(`opacity ${cs.opacity} on ${el.tagName}.${el.className}`);
          }
        }
        return issues;
      });
      expect(stuck, `Stuck elements on ${route}`).toEqual([]);
    }
  });

  test('2: Header height shrinks 72px -> 64px after 40px scroll and has single Contact Us CTA', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('./');
    const row = page.locator('#site-header .header-row');
    const hBefore = await row.evaluate((el) => el.getBoundingClientRect().height);
    expect(Math.round(hBefore)).toBe(72);

    await page.evaluate(() => window.scrollTo(0, 120));
    await page.waitForTimeout(300);
    const hAfter = await row.evaluate((el) => el.getBoundingClientRect().height);
    expect(Math.round(hAfter)).toBe(64);

    await expect(page.locator('#site-header .btn-primary:visible')).toHaveText('Contact Us');
  });

  test('3: Hero H1 and both buttons visible above fold at 5 viewports and 200% zoom, and single italic word', async ({ page }) => {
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
      await page.waitForTimeout(150);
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

    const italicWords = await page.locator('h1 em, h1 .italic').allTextContents();
    expect(italicWords).toEqual(['alike']);
  });

  test('4: Services Index keyboard focus drives preview, view-transition-name unique, mobile shows sentences without preview', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('./');

    // Unique view-transition-names
    const dupVt = await page.evaluate(() => {
      const names = Array.from(document.querySelectorAll<HTMLElement>('*'))
        .map((el) => getComputedStyle(el).viewTransitionName)
        .filter((n) => n && n !== 'none');
      return names.filter((n, i) => names.indexOf(n) !== i);
    });
    expect(dupVt).toEqual([]);

    // Keyboard focus on 3rd row drives preview slide 2
    const rows = page.locator('#services-index .service-index-row');
    await rows.nth(2).focus();
    await page.waitForTimeout(350);
    const slide2Opacity = await page.locator('#services-preview-panel .service-preview-slide').nth(2).evaluate((el) => getComputedStyle(el).opacity);
    expect(slide2Opacity).toBe('1');

    // Mobile (<1024px): preview panel hidden, sentences visible
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('./');
    await expect(page.locator('#services-preview-panel')).toBeHidden();
    await expect(rows.nth(0).locator('p')).toBeVisible();
  });

  test('1: Unified .container left-edge alignment at 1280, 1440, 1920', async ({ page }) => {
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
  });
});
