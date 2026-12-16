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
  if(!/^[a-f0-9]{64}$/.test(token)) return respond(res,400,{error:'Convite inválido'});
  const tokenHash=createHash('sha256').update(token).digest('hex');
  const tipo=String(req.body?.tipo||'lista');
  if(tipo==='sugestao'||tipo==='experiencia'||tipo==='valor'){
   const titulo=String(req.body?.titulo||'').trim().replace(/\\s+/g,' ');
   if(titulo.length<2||titulo.length>120) return respond(res,400,{error:'Descreva seu presente em até 120 caracteres'});
   if(tipo==='valor'&&!['Voucher carinho de R$ 50','Voucher presente de R$ 100','Voucher especial de R$ 150','Voucher torcida de R$ 200','Voucher livre: combinar com a família'].includes(titulo)) return respond(res,400,{error:'Escolha uma sugestão de voucher de valor'});
   const results=await sql`SELECT * FROM registrar_presente_promessa(${tokenHash},${tipo},${titulo})`;
   const result=results[0];
   const statuses={reservado:200,ja_reservado:409,convite_invalido:403,dados_invalidos:400};
   return respond(res,statuses[result?.resultado]??500,{status:result?.resultado??'erro',nome:result?.nome_presente??null});
  }
  if(tipo!=='lista')return respond(res,400,{error:'Tipo de presente inválido'});
  const id=String(req.body?.presenteId||'');
  if(!/^[0-9a-f-]{36}$/i.test(id)) return respond(res,400,{error:'Presente inválido'});
  const results=await sql`SELECT * FROM reservar_presente(${tokenHash},${id}::uuid)`;
  const result=results[0];
  const statuses={reservado:200,ja_reservado:409,esgotado:409,convite_invalido:403};
  return respond(res,statuses[result?.resultado]??500,{status:result?.resultado??'erro',nome:result?.nome_presente??null});
 } catch(e) { console.error('Presentes:',e?.code||'erro');return respond(res,503,{error:'Serviço de presentes temporariamente indisponível'}); }
}
