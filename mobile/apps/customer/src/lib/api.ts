import { loadTokens, saveTokens } from './auth';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/v1';

type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

async function withAuthHeaders(headers: HeadersInit = {}) {
  const { accessToken } = await loadTokens();
  return {
    'Content-Type': 'application/json',
    ...headers,
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {})
  };
}

async function refreshAccessToken() {
  const { refreshToken } = await loadTokens();
  if (!refreshToken) return null;

  const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken })
  });

  if (!response.ok) return null;
  const payload = await response.json();
  const accessToken = payload?.data?.accessToken;
  if (!accessToken) return null;

  await saveTokens(accessToken, refreshToken);
  return accessToken;
}

export async function apiRequest<T>(path: string, method: HttpMethod, body?: unknown): Promise<T> {
  const url = `${API_BASE_URL}${path}`;

  const firstAttempt = await fetch(url, {
    method,
    headers: await withAuthHeaders(),
    ...(body ? { body: JSON.stringify(body) } : {})
  });

  if (firstAttempt.status === 401) {
    const renewedToken = await refreshAccessToken();
    if (renewedToken) {
      const retry = await fetch(url, {
        method,
        headers: await withAuthHeaders(),
        ...(body ? { body: JSON.stringify(body) } : {})
      });
      const retryData = await retry.json();
      if (!retry.ok || !retryData.success) throw new Error(retryData?.error?.message ?? 'Request failed');
      return retryData.data as T;
    }
  }

  const data = await firstAttempt.json();
  if (!firstAttempt.ok || !data.success) {
    throw new Error(data?.error?.message ?? 'Request failed');
  }

  return data.data as T;
}

export const api = {
  get: <T>(path: string) => apiRequest<T>(path, 'GET'),
  post: <T>(path: string, body?: unknown) => apiRequest<T>(path, 'POST', body),
  patch: <T>(path: string, body?: unknown) => apiRequest<T>(path, 'PATCH', body),
  put: <T>(path: string, body?: unknown) => apiRequest<T>(path, 'PUT', body),
  delete: <T>(path: string, body?: unknown) => apiRequest<T>(path, 'DELETE', body)
};
