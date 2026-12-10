import { test, expect } from '@playwright/test';

// Phase 1 redesign behaviour: preview safeguards, themes, placeholder system,
// navigation, service template. See docs/REDESIGN-PLAN.md.

test.describe('Preview safeguards', () => {
  test('preview banner is shown and pages are noindexed', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByRole('region', { name: 'Design preview notice' })).toContainText('content is placeholder');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  test('robots.txt disallows crawling in preview', async ({ request }) => {
    const res = await request.get('robots.txt');
    expect(res.ok()).toBeTruthy();
    expect(await res.text()).toContain('Disallow: /');
  });

  test('dev-only motion lab is not shipped', async ({ request }) => {
    const res = await request.get('motion-lab/');
    expect(res.status()).toBe(404);
  });
});

test.describe('Themes', () => {
  test('follows the system setting by default', async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: 'dark' });
    const page = await ctx.newPage();
    await page.goto('http://localhost:4321/NewWebsite/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await ctx.close();
  });

  test('sun/moon button toggles and the choice persists', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('./');
    const toggle = page.locator('[data-theme-toggle]');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('pages awaiting Phase 2 stay light and hide the toggle', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('about/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('[data-theme-toggle]')).toBeHidden();
  });
});

test.describe('Placeholder system', () => {
  test('markers are off by default and the switch reveals them', async ({ page }) => {
    await page.goto('./');
    const html = page.locator('html');
    await expect(html).not.toHaveAttribute('data-show-markers', '');
    const tag = page.locator('.ph-marker-tag').first();
    await expect(tag).toBeHidden();

    const sw = page.getByRole('switch', { name: 'Show placeholder markers' });
    await expect(sw).toHaveAttribute('aria-checked', 'false');
    await sw.click();
    await expect(sw).toHaveAttribute('aria-checked', 'true');
    await expect(html).toHaveAttribute('data-show-markers', '');
    await expect(page.locator('.ph-marker-tag').first()).toBeVisible();
  });

  test('placeholders are announced honestly and never use lorem ipsum', async ({ page }) => {
    await page.goto('./');
    expect(await page.locator('.sr-only', { hasText: 'Placeholder:' }).count()).toBeGreaterThan(5);
    await expect(page.locator('body')).not.toContainText(/lorem ipsum/i);
    // Client logo slots are neutral tiles, never real brands
    await expect(page.locator('.logo-tile').first()).toContainText('Client logo');
  });

  test('stat placeholders show [00+], never sample numbers', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('[data-placeholder="stat"]').first()).toContainText('[00+]');
  });
});

test.describe('Navigation', () => {
  test('services panel opens, closes on Escape and returns focus', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop navigation');
    await page.goto('./');
    const trigger = page.locator('[data-disclosure-trigger]');
    await trigger.click();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#services-panel')).toBeVisible();
    await expect(page.locator('#services-panel a')).toHaveCount(7);
    await page.keyboard.press('Escape');
    await expect(page.locator('#services-panel')).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('mobile menu opens and lists all services', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile navigation');
    await page.goto('./');
    // The header CTA collapses into the menu on phones
    await expect(page.locator('#site-header a.btn', { hasText: 'Start a project' }).first()).toBeHidden();
    await page.locator('[data-menu-toggle]').click();
    await expect(page.locator('#mobile-nav')).toBeVisible();
    await expect(page.locator('#mobile-nav a', { hasText: 'Modernization' })).toBeVisible();
  });

  test('home has no horizontal overflow', async ({ page }) => {
    await page.goto('./');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
  });
});

test.describe('Service page template', () => {
  test('modernization page has the full template and structured data', async ({ page }) => {
    await page.goto('services/application-modernization/');
    await expect(page.locator('h1')).toHaveText('Application Modernization');
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible();
    await expect(page.locator('#deliver li')).toHaveCount(4);
    await expect(page.locator('details[name="faq"]')).toHaveCount(4);
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    const types = ld.flatMap((t) => {
      const j = JSON.parse(t);
      return (Array.isArray(j) ? j : [j]).map((x) => x['@type']);
    });
    expect(types).toEqual(expect.arrayContaining(['Organization', 'Service', 'BreadcrumbList', 'FAQPage']));
  });

  test('brand font loads', async ({ page }) => {
    await page.goto('./');
    const loaded = await page.evaluate(async () => {
      await document.fonts.ready;
      return document.fonts.check('700 16px "Plus Jakarta Sans"');
    });
    expect(loaded).toBe(true);
  });
});
