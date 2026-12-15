import { createHash, timingSafeEqual } from 'node:crypto';
import { db, respond } from './_db.js';
export default async function handler(req, res) {
  if (req.method !== 'POST') return respond(res, 405, { error: 'Método não permitido' });
  const expected = process.env.CHECKIN_SECRET;
  const provided = String(req.headers.authorization || '').replace(/^Bearer /i, '');
  if (!expected || Buffer.byteLength(expected) !== Buffer.byteLength(provided) || !timingSafeEqual(Buffer.from(expected), Buffer.from(provided)))
    return respond(res, 401, { error: 'Acesso restrito à organização' });
  const token = typeof req.body?.token === 'string' ? req.body.token : '';
  if (!/^[a-f0-9]{64}$/.test(token)) return respond(res, 400, { status: 'invalido' });
  try {
    const sql = db();
    const hash = createHash('sha256').update(token).digest('hex');
    const rows = await sql`SELECT v.id, c.nome, v.revogado_em, f.status FROM vouchers v JOIN convidadas c ON c.id = v.convidada_id JOIN confirmacoes f ON f.convidada_id = c.id WHERE v.token_hash = ${hash} LIMIT 1`;
    if (!rows.length || rows[0].revogado_em || rows[0].status !== 'confirmada') return respond(res, 200, { status: 'invalido' });
    const added = await sql`INSERT INTO checkins(voucher_id) VALUES (${rows[0].id}) ON CONFLICT (voucher_id) DO NOTHING RETURNING realizado_em`;
    if (added.length) return respond(res, 200, { status: 'validado', nome: rows[0].nome, checkedInAt: added[0].realizado_em });
    const prior = await sql`SELECT realizado_em FROM checkins WHERE voucher_id = ${rows[0].id}`;
    return respond(res, 200, { status: 'utilizado', nome: rows[0].nome, checkedInAt: prior[0]?.realizado_em });
  } catch (err) {
    console.error('Erro ao validar voucher', err?.code || 'database');
    return respond(res, 503, { error: 'Serviço temporariamente indisponível' });
  }
}
