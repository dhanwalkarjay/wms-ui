import { test, expect } from '@playwright/test';
import { creds, loginUI } from './helpers';

test('role logins and invalid password', async ({ page }) => {
  await loginUI(page, 'technician');
  await expect(page.getByRole('heading', { name: 'Warehouse map' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Load pallet' })).toBeVisible();

  await page.goto('/login');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByLabel('Username').fill(creds('admin').username);
  await page.getByLabel('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByTestId('login-error')).toBeVisible();
});
