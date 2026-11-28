import { API_BASE_URL } from '../config';

export interface APIErrorBody {
  code?: string;
  message?: string;
  fields?: Record<string, string[]>;
}

export class APIError extends Error {
  body: APIErrorBody;
  status: number;
  constructor(status: number, body: APIErrorBody) {
    super(body.message || 'Request failed');
    this.status = status;
    this.body = body;
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('wms_token');
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Token ${token}`);
  const response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  if (response.status === 401) {
    localStorage.removeItem('wms_token');
    localStorage.removeItem('wms_user');
    window.dispatchEvent(new Event('wms-auth-expired'));
  }
  const text = await response.text();
  const data = text ? JSON.parse(text) : {};
  if (!response.ok) throw new APIError(response.status, data);
  return data as T;
}
