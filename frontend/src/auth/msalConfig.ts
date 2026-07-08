import { Configuration } from '@azure/msal-browser';

// Pendiente de aprovisionar: tenant y app registration reales de Entra ID de BCP
// (NEXT_PUBLIC_ENTRA_TENANT_ID / NEXT_PUBLIC_ENTRA_CLIENT_ID). Sin esos valores,
// el login no funcionara contra un tenant real.
export const msalConfig: Configuration = {
  auth: {
    clientId: process.env.NEXT_PUBLIC_ENTRA_CLIENT_ID ?? '',
    authority: `https://login.microsoftonline.com/${process.env.NEXT_PUBLIC_ENTRA_TENANT_ID ?? ''}`,
    redirectUri: '/',
  },
};

export const loginRequest = {
  scopes: [process.env.NEXT_PUBLIC_ENTRA_API_SCOPE ?? 'api://herramientaublt/access_as_user'],
};
