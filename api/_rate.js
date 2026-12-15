import { createHash } from 'node:crypto';
export async function allowRequest(sql, req, scope, limit, minutes) {
 const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
 const key = createHash('sha256').update(scope + ':' + ip + ':' + String(req.headers['user-agent'] || '')).digest('hex');
 const now = Math.floor(Date.now() / (minutes * 60_000)) * minutes * 60_000;
 const window = new Date(now).toISOString();
 const rows = await sql`INSERT INTO rate_limits(chave, janela, tentativas) VALUES (${key}, ${window}, 1)
 ON CONFLICT (chave, janela) DO UPDATE SET tentativas = rate_limits.tentativas + 1 RETURNING tentativas`;
 return Number(rows[0].tentativas) <= limit;
}
