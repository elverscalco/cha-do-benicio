import { createRemoteJWKSet, jwtVerify } from 'jose';
import { db } from './_db.js';

export async function requirePortalAdmin(req) {
  const header = String(req.headers.authorization || '');
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const jwksUrl = process.env.NEON_AUTH_JWKS_URL;
  if (!token || !jwksUrl || !jwksUrl.startsWith('https://')) return null;
  let claims;
  try {
    const jwks = createRemoteJWKSet(new URL(jwksUrl));
    const result = await jwtVerify(token, jwks, { algorithms: ['EdDSA'], clockTolerance: 5 });
    claims = result.payload;
  } catch { return null; }
  if (!claims.sub || typeof claims.sub !== 'string') return null;
  const sql = db();
  const admins = await sql`SELECT nome,papel FROM portal_administradores
    WHERE auth_user_id = ${claims.sub} AND ativo = true LIMIT 1`;
  return admins[0] || null;
}
