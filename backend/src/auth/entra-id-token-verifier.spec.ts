import { generateKeyPairSync } from 'crypto';
import * as jwt from 'jsonwebtoken';
import { verifyEntraIdToken } from './entra-id-token-verifier';

describe('verifyEntraIdToken', () => {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const issuer = 'https://login.microsoftonline.com/test-tenant/v2.0';
  const audience = 'test-client-id';
  const resolveSigningKey = async () => publicKey.export({ type: 'pkcs1', format: 'pem' }).toString();

  function signToken(overrides: Partial<jwt.SignOptions & { claims: Record<string, unknown> }> = {}) {
    const { claims, ...signOptions } = overrides;
    return jwt.sign(
      { sub: 'user-123', roles: ['researcher'], ...claims },
      privateKey,
      { algorithm: 'RS256', issuer, audience, expiresIn: '5m', keyid: 'kid-1', ...signOptions },
    );
  }

  it('acepta un token firmado, con issuer/audience correctos y no expirado', async () => {
    const token = signToken();
    const claims = await verifyEntraIdToken(token, { issuer, audience }, resolveSigningKey);
    expect(claims.sub).toBe('user-123');
    expect(claims.roles).toEqual(['researcher']);
  });

  it('rechaza un token con audience incorrecta', async () => {
    const token = signToken({ audience: 'otro-client-id' });
    await expect(verifyEntraIdToken(token, { issuer, audience }, resolveSigningKey)).rejects.toBeDefined();
  });

  it('rechaza un token con issuer incorrecto', async () => {
    const token = signToken({ issuer: 'https://login.microsoftonline.com/otro-tenant/v2.0' });
    await expect(verifyEntraIdToken(token, { issuer, audience }, resolveSigningKey)).rejects.toBeDefined();
  });

  it('rechaza un token expirado', async () => {
    const token = signToken({ expiresIn: '-1s' });
    await expect(verifyEntraIdToken(token, { issuer, audience }, resolveSigningKey)).rejects.toBeDefined();
  });

  it('rechaza un token firmado con una clave privada distinta', async () => {
    const otherKeyPair = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const token = jwt.sign(
      { sub: 'user-123', roles: ['researcher'] },
      otherKeyPair.privateKey,
      { algorithm: 'RS256', issuer, audience, expiresIn: '5m' },
    );
    await expect(verifyEntraIdToken(token, { issuer, audience }, resolveSigningKey)).rejects.toBeDefined();
  });
});
