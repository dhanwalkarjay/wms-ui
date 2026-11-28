import type { APIRequestContext, Page } from '@playwright/test';

export function creds(role: 'admin' | 'auditor' | 'technician') {
  const prefix = role.toUpperCase();
  const username = process.env[`EVAL_${prefix}_USERNAME`];
  const password = process.env[`EVAL_${prefix}_PASSWORD`];
  if (!username || !password) throw new Error(`Missing EVAL_${prefix}_USERNAME or EVAL_${prefix}_PASSWORD`);
  return { username, password };
}

export async function apiLogin(request: APIRequestContext, role: 'admin' | 'auditor' | 'technician') {
  const api = process.env.API_BASE_URL ?? 'http://127.0.0.1:8001';
  const credential = creds(role);
  const response = await request.post(`${api}/api/auth/login/`, { data: credential });
  if (!response.ok()) throw new Error(`Login failed: ${response.status()}`);
  return (await response.json()).token as string;
}

export async function loginUI(page: Page, role: 'admin' | 'auditor' | 'technician') {
  const credential = creds(role);
  await page.goto('/login');
  await page.getByLabel('Username').fill(credential.username);
  await page.getByLabel('Password').fill(credential.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/\/map/);
}

export async function findFreeLocation(request: APIRequestContext, token: string) {
  const api = process.env.API_BASE_URL ?? 'http://127.0.0.1:8001';
  const response = await request.get(`${api}/api/warehouse/map/`, { headers: { Authorization: `Token ${token}` } });
  const data = await response.json();
  return data.locations.find((location: any) => !location.is_transfer_point && !location.occupied).code as string;
}

export function uniqueId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}`;
}
