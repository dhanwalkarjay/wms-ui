import { test, expect } from '@playwright/test';
import { apiLogin, loginUI } from './helpers';

test('auditor sees no operations and API rejects load', async ({ page, request }) => {
  await loginUI(page, 'auditor');
  await expect(page.getByRole('heading', { name: 'Warehouse map' })).toBeVisible();
  await expect(page.getByTestId('open-load')).not.toBeVisible();
  await page.goto('/users');
  await expect(page).toHaveURL(/\/map/);

  const token = await apiLogin(request, 'auditor');
  const api = process.env.API_BASE_URL ?? 'http://127.0.0.1:8001';
  const response = await request.post(`${api}/api/pallets/load/`, {
    headers: { Authorization: `Token ${token}` },
    data: { pallet_number: 'X', barcode: 'BCODE1', item_name: 'Item', quantity: 1, destination: 'B2' },
  });
  expect(response.status()).toBe(403);
});
