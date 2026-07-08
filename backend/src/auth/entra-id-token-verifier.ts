import * as jwt from 'jsonwebtoken';

export interface EntraIdTokenClaims {
  sub: string;
  roles?: string[];
  preferred_username?: string;
  [key: string]: unknown;
}

export interface VerifyEntraIdTokenOptions {
  issuer: string;
  audience: string;
}

export type SigningKeyResolver = (kid: string | undefined) => Promise<string>;

export async function verifyEntraIdToken(
  token: string,
  options: VerifyEntraIdTokenOptions,
  resolveSigningKey: SigningKeyResolver,
): Promise<EntraIdTokenClaims> {
  const decodedHeader = jwt.decode(token, { complete: true });
  if (!decodedHeader || typeof decodedHeader === 'string') {
    throw new Error('Token invalido: no se pudo leer el header');
  }

  const signingKey = await resolveSigningKey(decodedHeader.header.kid);

  return new Promise((resolve, reject) => {
    jwt.verify(
      token,
      signingKey,
      { algorithms: ['RS256'], issuer: options.issuer, audience: options.audience },
      (err, payload) => {
        if (err || !payload || typeof payload === 'string') {
          reject(err ?? new Error('Token invalido'));
          return;
        }
        resolve(payload as EntraIdTokenClaims);
      },
    );
  });
}
