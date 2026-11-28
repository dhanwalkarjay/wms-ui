import { test, expect } from '@playwright/test';
import { apiLogin, findFreeLocation, uniqueId, loginUI } from './helpers';

test('technician loads and unloads a pallet', async ({ page, request }) => {
  await loginUI(page, 'technician');
  const token = await apiLogin(request, 'technician');
  const location = await findFreeLocation(request, token);
  const palletNumber = uniqueId('PW');
  const barcode = uniqueId('BC').replace('-', '').slice(0, 20);

  await page.getByTestId('open-load').click();
  await page.getByLabel('Pallet number').fill('discard-this-value');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await page.getByTestId('open-load').click();
  await expect(page.getByLabel('Pallet number')).toHaveValue('');
  await expect(page.getByLabel('Barcode')).toHaveValue('');
  await expect(page.getByLabel('Item/product name')).toHaveValue('');
  await page.getByLabel('Pallet number').fill(palletNumber);
  await page.getByLabel('Barcode').fill(barcode);
  await page.getByLabel('Item/product name').fill('Playwright Test Item');
  await page.getByLabel('Quantity').fill('25');
  await page.getByLabel('Destination').selectOption(location);
  await page.getByTestId('submit-load').click();
  await expect(page.getByTestId(`cell-${location}`)).toContainText('Occupied');

  await page.getByTestId(`cell-${location}`).click();
  await expect(page.getByTestId('pallet-details')).toContainText(palletNumber);
  await page.getByTestId('open-unload').click();
  await page.getByTestId('confirm-unload').click();
  await expect(page.getByTestId(`cell-${location}`)).toContainText('Free');
});
