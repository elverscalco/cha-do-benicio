import { createHash } from 'node:crypto';
import { db, respond } from './_db.js';
import { allowRequest } from './_rate.js';

export default async function handler(req,res) {
 if(req.method!=='GET' && req.method!=='POST') return respond(res,405,{error:'Método não permitido'});
 try {
  const sql=db();
  if(req.method==='GET') {
   const items=await sql`SELECT id,nome,categoria,tamanho,descricao,quantidade,reservados,(quantidade-reservados)::int AS disponiveis FROM presentes WHERE ativo=true AND quantidade>0 ORDER BY categoria DESC,ordem,nome`;
   return respond(res,200,{items});
  }
  const origin=req.headers.origin;
  if(origin && origin!=='https://'+req.headers.host) return respond(res,403,{error:'Origem não autorizada'});
  if(!(await allowRequest(sql,req,'presente_reserva',15,60))) return respond(res,429,{error:'Muitas tentativas. Tente novamente mais tarde.'});
  const token=String(req.body?.token||'').trim().toLowerCase();
  const id=String(req.body?.presenteId||'');
  if(!/^[a-f0-9]{64}$/.test(token)||!/^[0-9a-f-]{36}$/i.test(id)) return respond(res,400,{error:'Convite ou presente inválido'});
  const tokenHash=createHash('sha256').update(token).digest('hex');
  const results=await sql`SELECT * FROM reservar_presente(${tokenHash},${id}::uuid)`;
  const result=results[0];
  const statuses={reservado:200,ja_reservado:409,esgotado:409,convite_invalido:403};
  return respond(res,statuses[result?.resultado]??500,{status:result?.resultado??'erro',nome:result?.nome_presente??null});
 } catch(e) { console.error('Presentes:',e?.code||'erro');return respond(res,503,{error:'Serviço de presentes temporariamente indisponível'}); }
}
