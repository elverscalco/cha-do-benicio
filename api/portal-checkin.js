import { createHash } from 'node:crypto';
import { requirePortalAdmin } from './_portal-auth.js';
import { db, respond } from './_db.js';
export default async function handler(req,res) {
 if(req.method!=='POST') return respond(res,405,{error:'Método não permitido'});
 const origin=req.headers.origin;
 if(origin && origin!=='https://'+req.headers.host) return respond(res,403,{error:'Origem não autorizada'});
 try{
  const admin=await requirePortalAdmin(req);
  if(!admin) return respond(res,403,{error:'Conta sem permissão administrativa'});
  const token=typeof req.body?.token==='string'?req.body.token.toLowerCase().trim():'';
  if(!/^[a-f0-9]{64}$/.test(token)) return respond(res,400,{status:'invalido'});
  const hash=createHash('sha256').update(token).digest('hex');
  const sql=db();
  const matches=await sql`SELECT v.id, c.nome FROM vouchers v
    JOIN convidadas c ON c.id=v.convidada_id
    JOIN confirmacoes f ON f.convidada_id=c.id
    WHERE v.token_hash=${hash} AND v.revogado_em IS NULL AND f.status='confirmada' LIMIT 1`;
  if(!matches.length) return respond(res,200,{status:'invalido'});
  const saved=await sql`INSERT INTO checkins(voucher_id) VALUES (${matches[0].id})
    ON CONFLICT (voucher_id) DO NOTHING RETURNING realizado_em`;
  if(saved.length) return respond(res,200,{status:'validado',nome:matches[0].nome,checkedInAt:saved[0].realizado_em});
  const prior=await sql`SELECT realizado_em FROM checkins WHERE voucher_id=${matches[0].id}`;
  return respond(res,200,{status:'utilizado',nome:matches[0].nome,checkedInAt:prior[0]?.realizado_em});
 }catch(error){
  console.error('Portal checkin:',error?.code||'unavailable');
  return respond(res,503,{error:'Credenciamento temporariamente indisponível'});
 }
}
