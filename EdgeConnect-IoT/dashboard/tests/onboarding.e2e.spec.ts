import { test, expect } from '@playwright/test';

test.describe('Onboarding E2E', () => {
  test('navigate to onboarding and simulate scan', async ({ page }) => {
    await page.goto('/onboarding');
    await expect(page.locator('text=Device Onboarding')).toBeVisible();
    await page.getByRole('button', { name: 'Simulate Scan' }).click();
  });
});


