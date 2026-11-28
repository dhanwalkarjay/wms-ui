import { test, expect } from '@playwright/test';
import { loginUI } from './helpers';

test('warehouse map fits phone, tablet and desktop viewports', async ({ page }) => {
  await loginUI(page, 'technician');

  for (const width of [320, 360, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.getByTestId('cell-A1')).toBeVisible();
    const layout = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
      cells: document.querySelectorAll('[data-testid^="cell-"]').length,
      gridWidth: document.querySelector('[data-testid="cell-A1"]')?.parentElement?.parentElement?.getBoundingClientRect().width ?? 0,
    }));
    expect(layout.document, `horizontal page overflow at ${width}px`).toBeLessThanOrEqual(layout.viewport);
    expect(layout.cells).toBe(25);
    expect(layout.gridWidth).toBeLessThanOrEqual(layout.viewport);
  }
});
