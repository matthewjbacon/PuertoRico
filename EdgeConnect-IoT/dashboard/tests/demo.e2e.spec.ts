import { test, expect } from '@playwright/test';

test.describe('Demo Control E2E', () => {
  test('start demo and render telemetry on chart', async ({ page }) => {
    await page.goto('/medical');
    await expect(page.locator('text=Demo Control')).toBeVisible();
    await page.getByRole('button', { name: 'Start Demo' }).click();
    await expect(page.locator('text=Session:')).toBeVisible();
    await expect(page.locator('text=Real-time Temperature')).toBeVisible();
    // Trigger a medical temperature alert scenario to force telemetry
    await page.getByRole('button', { name: 'Medical Temp Alert' }).click();
    // Wait for Recharts to render a line path (SVG path element)
    const chartSvg = page.locator('div:has-text("Real-time Temperature")').locator('svg');
    await expect(chartSvg).toBeVisible();
    await expect(chartSvg.locator('path').first()).toBeVisible();
  });
});


