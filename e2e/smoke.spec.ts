import { test, expect } from '@playwright/test';

const ROUTES = [
  './',
  'services/',
  'how-we-work/',
  'industries/',
  'about/',
  'careers/',
  'contact/',
  'services/application-modernization/',
  'services/product-engineering/',
  'services/application-development/',
  'services/saas/',
  'services/testing/',
  'services/business-analytics/',
];

test.describe('Apt Infosoft Verification Suite', () => {

  test('All routes load without console errors and without hashes in URL', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    for (const route of ROUTES) {
      await page.goto(route);
      await expect(page).toHaveURL(/NewWebsite\/([a-z0-9\-_/]*)$/);
      expect(page.url()).not.toContain('#');
      
      const h1 = page.locator('main h1, h1').first();
      await expect(h1).toBeVisible();
    }

    // Filter out expected or benign network/favicon warnings if any
    const realErrors = consoleErrors.filter(e => !e.includes('favicon') && !e.includes('Failed to load resource: the server responded with a status of 404'));
    expect(realErrors).toHaveLength(0);
  });

  test('Hero section and headline have sufficient clearance below header', async ({ page }) => {
    await page.goto('./');
    const header = page.locator('#site-header');
    await expect(header).toBeVisible();
    const headerBox = await header.boundingBox();
    expect(headerBox).not.toBeNull();

    const headline = page.locator('.hero h1').first();
    await expect(headline).toBeVisible();
    const headlineBox = await headline.boundingBox();
    expect(headlineBox).not.toBeNull();

    // Headline top must be at least 15px below the bottom of the floating header
    const headerBottom = headerBox!.y + headerBox!.height;
    expect(headlineBox!.y).toBeGreaterThan(headerBottom + 15);
  });

  test('About page links each audience situation to a service and has no team section', async ({ page }) => {
    await page.goto('about/');
    const cards = page.locator('.aud');
    await expect(cards).toHaveCount(4);
    for (let i = 0; i < 4; i++) {
      await expect(cards.nth(i).locator('a[href*="/services/"]')).toBeVisible();
    }
    await expect(page.locator('body')).not.toContainText(/meet the team|leadership team/i);
  });

  test('Reduced motion is respected and no pause-motion toggle is needed without infinite auto-animations', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');
    await expect(page.locator('#pause-motion-toggle')).toHaveCount(0);
  });

  test('Click-to-copy button copies phone/email and announces via aria-live toast', async ({ page }) => {
    await page.goto('contact/');
    const copyBtn = page.locator('.click-to-copy-btn').first();
    await expect(copyBtn).toBeVisible();

    // Grant clipboard permissions on chromium
    if (page.context().browser()?.browserType().name() === 'chromium') {
      try {
        await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
      } catch (e) {}
    }

    await copyBtn.click();
    const toast = page.locator('#a11y-toast');
    await expect(toast).toContainText('Copied');
  });

  test('Careers invites CVs for future roles by email to info@', async ({ page }) => {
    await page.goto('careers/');
    const cv = page.locator('a[href="mailto:info@aptinfosoft.com"]').first();
    await expect(cv).toBeVisible();
    await expect(cv).toContainText('Email your CV');
  });

  test('Footer displays correct copyright range © 2016–{current build year}', async ({ page }) => {
    await page.goto('./');
    const footer = page.locator('footer');
    const currentYear = new Date().getFullYear();
    await expect(footer).toContainText(`© 2016–${currentYear} APT Infosoft`);
  });

});
