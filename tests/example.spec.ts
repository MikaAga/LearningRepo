import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
  await page.goto('/');

  // Expect a title "to contain" a substring.
  await expect(page, 'Page title should contain "Playwright"').toHaveTitle(/Playwright/);
});

test('get started link', async ({ page }) => {
  await page.goto('/');

  // Click the get started link.
  await page.getByRole('link', { name: 'Get started' }).click();

  // Expects page to have a heading with the name of Installation.
  await expect(page.getByRole('heading', { name: 'Installation' }), 
    'Heading with the name "Installation" should be visible').toBeVisible();
});

test('API key is set', async ({ page }) => {
  expect(process.env.API_KEY, 'API key should be set').toBeDefined();
});