const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';
const STORAGE_KEY = 'herramientaublt.devAccessToken';

/**
 * Mientras AUTH_MODE del backend sea "local" (modo demo, sin Entra ID real),
 * el frontend obtiene un token del mismo identity provider de desarrollo en
 * vez de pasar por MSAL. Ver plan.md, sección "Modo demo vs. modo real".
 */
function tokenExpirado(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return !payload.exp || Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
}

export async function getDevAccessToken(): Promise<string> {
  const cached = typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : null;
  if (cached && !tokenExpirado(cached)) {
    return cached;
  }

  const response = await fetch(`${API_BASE_URL}/auth/dev-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sub: 'demo-researcher', roles: ['researcher', 'pm', 'admin'] }),
  });
  if (!response.ok) {
    throw new Error('No se pudo obtener un token del identity provider local de demo');
  }
  const { accessToken } = await response.json();
  window.localStorage.setItem(STORAGE_KEY, accessToken);
  return accessToken;
}
