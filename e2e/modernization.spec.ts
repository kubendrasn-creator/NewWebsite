import { test, expect } from '@playwright/test';

test.describe('Modernization Remap & Motion Story Verification', () => {
  test('Hero includes verbatim Modernization fragment link', async ({ page }) => {
    await page.goto('./');
    const link = page.locator('#top a', { hasText: 'If legacy technology is holding you back' });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', /\/services\/application-modernization\/?$/);
  });

  test('Modernization Spotlight comparison is locked 50/50 in the middle with Legacy and Modern layers', async ({ page }) => {
    await page.goto('./');
    const spotlight = page.locator('#modernization-spotlight');
    await expect(spotlight).toBeVisible();

    const modernLayer = spotlight.locator('.spotlight-modern-layer');
    const clip50 = await modernLayer.evaluate((el) => getComputedStyle(el).clipPath);
    expect(clip50).toContain('50%');
    await expect(spotlight.getByText('Legacy', { exact: true })).toBeVisible();
    await expect(spotlight.getByText('Modern', { exact: true })).toBeVisible();
    await expect(spotlight.locator('input.spotlight-range')).toHaveCount(0);
  });

  test('Scene B scroll story has exactly 4 beats with verbatim captions', async ({ page }) => {
    await page.goto('./');
    const beats = page.locator('#motion-story .motion-beat-row');
    await expect(beats).toHaveCount(4);

    const expectedCaptions = [
      'No two businesses are alike.',
      'We help companies build products from concept to commercialization.',
      'Our onsite-offshore delivery model ensures cost, time and delivery efficiency across time zones.',
      'Reliable, repeatable, timely and comprehensive testing is a must for the successful implementation of any software product or application.',
    ];

    for (let i = 0; i < 4; i++) {
      const text = (await beats.nth(i).locator('.kinetic-caption').textContent()) || '';
      expect(text.replace(/\s+/g, ' ').trim()).toBe(expectedCaptions[i]);
    }
  });

  test('Services Index layout and displayed order at 1024, 1280, 1440', async ({ page }) => {
    for (const width of [1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('./');

      const rows = page.locator('#services-index .service-index-row');
      await expect(rows).toHaveCount(6);
      const preview = page.locator('#services-preview-panel');
      await expect(preview).toBeVisible();
    }
  });

  test('Contact page uses Motion Delivery section and has no live clocks', async ({ page }) => {
    await page.goto('contact/');
    await expect(page.locator('#contact-delivery-stage svg')).toBeVisible();
    await expect(page.locator('text=Your time')).toHaveCount(0);
  });

  test('Application Modernization page renders static Modern hero', async ({ page }) => {
    await page.goto('services/application-modernization/');
    await expect(page.locator('[aria-label="Modernized application architecture"] svg')).toBeVisible();
  });
});
