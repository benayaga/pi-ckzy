import axios from 'axios';
import { clearAccessToken, loadAccessToken } from './auth';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/v1';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

client.interceptors.request.use((config) => {
  const token = loadAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && typeof window !== 'undefined') {
      clearAccessToken();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export async function apiGet<T>(path: string): Promise<T> {
  const response = await client.get(path);
  return response.data?.data as T;
}

export async function apiPost<T>(path: string, body?: unknown): Promise<T> {
  const response = await client.post(path, body);
  return response.data?.data as T;
}

export async function apiPatch<T>(path: string, body?: unknown): Promise<T> {
  const response = await client.patch(path, body);
  return response.data?.data as T;
}
