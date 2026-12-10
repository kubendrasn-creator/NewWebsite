import { test, expect } from '@playwright/test';

// Phase 1 redesign behaviour: preview safeguards, themes, placeholder system,
// navigation, service template. See docs/REDESIGN-PLAN.md.

test.describe('Preview safeguards', () => {
  test('no preview banner, and pages are still noindexed', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByRole('region', { name: 'Design preview notice' })).toHaveCount(0);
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

  test('every rebuilt page follows the theme (no light-locked pages)', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    for (const path of ['about/', 'careers/', 'contact/', 'services/', 'how-we-work/', 'industries/']) {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await expect(page.locator('[data-theme-toggle]').first()).toBeVisible();
    }
  });
});

test.describe('Placeholder system', () => {
  test('no raw placeholder text or lorem ipsum is visible', async ({ page }) => {
    for (const path of ['./', './services/application-modernization/']) {
      await page.goto(path);
      await expect(page.locator('body')).not.toContainText(/lorem ipsum/i);
      await expect(page.locator('body')).not.toContainText('[NEEDS INPUT');
    }
  });

  test('key facts show only confirmed facts (no client logos or invented numbers)', async ({ page }) => {
    await page.goto('./');
    const facts = page.locator('[aria-label="Key facts"]');
    await expect(facts).toContainText('2016');
    await expect(facts).toContainText('Healthcare');
    await expect(page.locator('.logo-tile')).toHaveCount(0);
    await expect(page.locator('[data-placeholder="stat"]')).toHaveCount(0);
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
  test('modernization page uses the lean structure and structured data', async ({ page }) => {
    await page.goto('services/application-modernization/');
    await expect(page.locator('main h1')).toHaveText('Retire the old system. Keep the business running.');
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible();
    await expect(page.locator('#problem-heading')).toBeVisible();
    await expect(page.locator('#approach li')).toHaveCount(5);
    await expect(page.locator('[data-signature="migration"]')).toBeVisible();
    // Service-only questions: a small collapsed list, not a full FAQ section
    await expect(page.locator('.mini-faq details')).toHaveCount(2);
    await expect(page.locator('.mini-faq details[open]')).toHaveCount(0);
    // Removed from service pages: engagement grid and generic deliverables
    await expect(page.locator('#engage-heading, #deliver')).toHaveCount(0);
    // Engagement models are a single line in the closing CTA
    await expect(page.locator('.cta-note')).toHaveAttribute('href', /\/how-we-work\/$/);
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    const types = ld.flatMap((t) => {
      const j = JSON.parse(t);
      return (Array.isArray(j) ? j : [j]).map((x) => x['@type']);
    });
    expect(types).toEqual(expect.arrayContaining(['Organization', 'Service', 'BreadcrumbList', 'FAQPage']));
  });

  test('each service has its own signature module', async ({ page }) => {
    const slugs = ['application-modernization', 'product-engineering', 'application-development', 'saas', 'testing', 'business-analytics'];
    const seen = new Set<string>();
    for (const slug of slugs) {
      await page.goto(`services/${slug}/`);
      const type = await page.locator('[data-signature]').getAttribute('data-signature');
      expect(type).toBeTruthy();
      seen.add(type!);
    }
    expect(seen.size).toBe(slugs.length);
  });

  test('analytics dashboard illustration shows no numbers', async ({ page }) => {
    await page.goto('services/business-analytics/');
    const dash = page.locator('.dash');
    await expect(dash).toHaveAttribute('role', 'img');
    expect(await dash.innerText()).not.toMatch(/\d/);
  });
});

test.describe('How we work, Industries and Contact', () => {
  test('how-we-work holds the site FAQ and engagement models', async ({ page }) => {
    await page.goto('how-we-work/');
    await expect(page.locator('#faq .faq-group').first()).toBeVisible();
    expect(await page.locator('#faq details').count()).toBeGreaterThanOrEqual(8);
    await expect(page.locator('#engagement .model')).toHaveCount(2);
  });

  test('old /why-apt/ URL redirects to /how-we-work/', async ({ page }) => {
    await page.goto('why-apt/');
    await page.waitForURL(/how-we-work\/$/);
  });

  test('industries page lists Healthcare and links its services', async ({ page }) => {
    await page.goto('industries/');
    await expect(page.locator('#healthcare-heading')).toHaveText('Healthcare');
    expect(await page.locator('#healthcare a[href*="/services/"]').count()).toBeGreaterThanOrEqual(1);
  });

  test('contact form validates required fields with content-file copy', async ({ page }) => {
    await page.goto('contact/');
    await expect(page.locator('astro-island:not([ssr])')).toHaveCount(1); // island hydrated
    await page.getByRole('button', { name: 'Send enquiry' }).click();
    await expect(page.getByRole('alert')).toContainText('Please add your name, email and a short message.');
    await expect(page.getByLabel(/Work email/)).toBeVisible();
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
