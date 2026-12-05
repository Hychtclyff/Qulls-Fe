import axios from 'axios';

function normalizeApiBaseUrl(raw?: string): string {
  const trimmed = (raw || 'http://localhost:8080/api/v1')
    .trim()
    .replace(/\/+$/, '');
  return trimmed.endsWith('/api/v1') ? trimmed : `${trimmed}/api/v1`;
}

export const baseURL = normalizeApiBaseUrl(process.env.NEXT_PUBLIC_API_URL);

export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});
