import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readdir } from 'node:fs/promises';
import { resolve, relative } from 'node:path';
async function htmlPages(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (await Promise.all(entries.map(e => e.isDirectory() ? htmlPages(resolve(dir, e.name)) : e.name.endsWith('.html') ? [relative(resolve('site'), resolve(dir, e.name))] : []))).flat();
}
for (const path of await htmlPages(resolve('site'))) {
  for (const width of [375, 1440]) {
    test(`${path}: axe, keyboard and layout at ${width}px`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 900 });
      // Light is the default for every visitor, even when the device prefers dark (shared 0114).
      await page.emulateMedia({ colorScheme: 'dark' });
      const response = await page.goto('/' + path);
      expect(response.status()).toBe(200);
      await page.evaluate(() => document.fonts.ready);
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect(await page.evaluate(() => document.documentElement.hasAttribute('data-theme'))).toBe(false);
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe('light');
      await page.keyboard.press('Tab');
      await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.locator('main')).toBeInViewport();
      const heading = await page.locator('h1').boundingBox();
      const header = await page.locator('header').boundingBox();
      expect(heading.y).toBeGreaterThanOrEqual(header.y + header.height);
      for (const link of await page.locator('header nav a').all()) await expect(link).toBeVisible();
      if (path !== 'modules/_template.html') {
        await page.evaluate(() => { window.scrollTo(0, 0); document.activeElement?.blur(); });
        const shot = testInfo.outputPath(`${path.replace('.html', '')}-${width}.png`);
        await page.screenshot({ path: shot, fullPage: true });
        await testInfo.attach('page screenshot', { path: shot, contentType: 'image/png' });
      } else await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    });
  }
}
test('missing URLs return a usable 404 and the return link works', async ({ page }) => {
  const response = await page.goto('/missing-page');
  expect(response.status()).toBe(404);
  await page.getByRole('link', { name: 'Return home' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Open designs.');
});
test('the theme switch turns dark on, keeps the choice, and passes axe in dark', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('radio', { name: 'Dark' }).check();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('radio', { name: 'Dark' })).toBeChecked();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
  await page.getByRole('radio', { name: 'Light' }).check();
  expect(await page.evaluate(() => document.documentElement.hasAttribute('data-theme'))).toBe(false);
});
