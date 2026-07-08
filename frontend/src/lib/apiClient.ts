import { getDevAccessToken } from './devAuth';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';
const AUTH_MODE = process.env.NEXT_PUBLIC_AUTH_MODE ?? 'local';

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT';
  body?: unknown;
  accessToken?: string;
  skipAuth?: boolean;
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };

  if (options.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`;
  } else if (!options.skipAuth && AUTH_MODE === 'local') {
    // Modo demo: sin Entra ID real, se obtiene el token del identity provider
    // local. Ver plan.md, sección "Modo demo vs. modo real".
    headers.Authorization = `Bearer ${await getDevAccessToken()}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    const detalle = await response.text();
    throw new Error(`Error ${response.status} al llamar ${path}: ${detalle}`);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return response.json() as Promise<T>;
}
