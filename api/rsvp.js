import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { db, respond } from './_db.js';
import { allowRequest } from './_rate.js';
export default async function handler(req, res) {
  if (req.method !== 'POST') return respond(res, 405, { error: 'Método não permitido' });
  if (Date.now() >= Date.parse('2027-01-29T00:00:00-03:00')) return respond(res, 410, {error:'Prazo de confirmação encerrado.'});
  const { nome, vai, recado, pessoas, site, whatsapp, consentimento } = req.body || {};
  if (site) return respond(res, 200, { ok: true });
  const n = typeof nome === 'string' ? nome.trim().replace(/\s+/g, ' ') : '';
  const texto = typeof recado === 'string' ? recado.trim() : '';
  const digits = typeof whatsapp === 'string' ? whatsapp.replace(/\D/g,'') : '';
  const celular = digits.length === 13 && digits.startsWith('55') ? digits.slice(2) : digits;
  if (!/^[1-9][0-9]9[0-9]{8}$/.test(celular)) return respond(res,400,{error:'Informe um WhatsApp válido com DDD e 9 dígitos.'});
  if (n.length < 2 || n.length > 80 || typeof vai !== 'boolean' || texto.length > 300 || pessoas !== 1)
    return respond(res, 400, { error: 'Dados inválidos' });
  try {
    const sql = db();
    if (!(await allowRequest(sql, req, 'rsvp', 6, 60))) return respond(res, 429, { error: 'Limite de confirmações atingido. Tente novamente mais tarde.' });
    const convidadaId = randomUUID();
    const token = vai ? randomBytes(32).toString('hex') : null;
    const hash = token ? createHash('sha256').update(token).digest('hex') : null;
    const statements = [
      sql`INSERT INTO convidadas(id, nome, contato, whatsapp_consentimento_em) VALUES (${convidadaId}, ${n}, ${'55'+celular}, ${consentimento === true ? new Date().toISOString() : null})`,
      sql`INSERT INTO confirmacoes(convidada_id, status, acompanhantes, recado) VALUES (${convidadaId}, ${vai ? 'confirmada' : 'recusada'}, ${vai ? pessoas - 1 : 0}, ${texto || null})`
    ];
    if (vai) statements.push(sql`INSERT INTO vouchers(convidada_id, token_hash) VALUES (${convidadaId}, ${hash})`);
    await sql.transaction(statements);
    return respond(res, 201, { ok: true, status: vai ? 'confirmada' : 'recusada', nome: n, token });
  } catch (err) {
    console.error('Erro ao confirmar RSVP', err?.code || 'database');
    return respond(res, 503, { error: 'Serviço temporariamente indisponível' });
  }
}
