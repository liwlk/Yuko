import { expect, test } from '@playwright/test';
import { assertNoHorizontalOverflow, assertZeroAxeViolations } from './helpers/a11y';
import { CANONICAL_ROUTES, STORAGE_KEYS } from './helpers/constants';

test.describe('Acessibilidade WCAG 2.2 AA, responsividade e tema Oslo', () => {
  for (const route of CANONICAL_ROUTES) {
    test(`WCAG 2.2 AA e sem overflow horizontal em ${route}`, async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });
      page.on('pageerror', (err) => consoleErrors.push(err.message));

      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(route);
      await assertNoHorizontalOverflow(page, `${route} desktop`);
      await assertZeroAxeViolations(page, `${route} desktop`);

      await page.setViewportSize({ width: 390, height: 844 });
      await assertNoHorizontalOverflow(page, `${route} mobile`);

      expect(consoleErrors, `console/page errors on ${route}`).toEqual([]);
    });
  }

  test('alternância Claro/Escuro persiste em localStorage no padrão Oslo', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-seed', 'oslo');

    const darkToggle = page.locator('button[aria-label*="Escuro"], button:has-text("Escuro")').first();
    if (await darkToggle.isVisible()) {
      await darkToggle.click();
    } else {
      await page.locator('button[aria-label*="Aparência"], button:has-text("Aparência")').first().click();
      await page.locator('button:has-text("Escuro")').first().click();
    }

    await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
    const savedMode = await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEYS.mode);
    expect(savedMode).toBe('dark');
  });
});
