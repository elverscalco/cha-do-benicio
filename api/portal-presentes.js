import { db, respond } from './_db.js';
import { requirePortalAdmin } from './_portal-auth.js';

const SIZES=['RN','P','M','G','XG','XXG'];
export default async function handler(req,res) {
 if(!['GET','POST','PATCH','DELETE'].includes(req.method)) return respond(res,405,{error:'Método não permitido'});
 const origin=req.headers.origin;
 if(req.method!=='GET' && origin && origin!=='https://'+req.headers.host) return respond(res,403,{error:'Origem não autorizada'});
 try {
  const admin=await requirePortalAdmin(req);
  if(!admin) return respond(res,403,{error:'Acesso administrativo não autorizado'});
  const sql=db();
  if(req.method==='GET') {
   const items=await sql`SELECT id,nome,categoria,tamanho,descricao,quantidade,reservados,ativo,ordem, (quantidade-reservados)::int AS disponiveis FROM presentes ORDER BY categoria DESC,ordem,nome`;
   const reservas=await sql`SELECT r.presente_id,r.reservado_em,c.nome AS convidada FROM presentes_reservas r JOIN convidadas c ON c.id=r.convidada_id ORDER BY r.reservado_em DESC`;
   const promessas=await sql`SELECT p.id,p.tipo,p.titulo,p.criado_em,p.valor_prometido,p.valor_recebido,p.recebido_em,c.nome AS convidada FROM presentes_promessas p JOIN convidadas c ON c.id=p.convidada_id ORDER BY p.criado_em DESC`;
   return respond(res,200,{items,reservas,promessas});
  }
  const body=req.body||{};
  if(req.method==='PATCH' && body.acao==='recebimento'){
   const id=String(body.id||''); const valor=body.valor===null?null:Number(body.valor);
   if(!/^[0-9a-f-]{36}$/i.test(id)|| (valor!==null&&(!Number.isFinite(valor)||valor<=0||valor>99999999)))return respond(res,400,{error:'Valor inválido'});
   const rows=await sql`UPDATE presentes_promessas SET valor_recebido=${valor},recebido_em=CASE WHEN ${valor}::numeric IS NULL THEN NULL ELSE now() END WHERE id=${id}::uuid AND tipo='valor' RETURNING id`;
   return respond(res,rows.length?200:404,{ok:!!rows.length});
  }
  if(req.method==='DELETE') {
   const id=String(body.id||'');
   if(!/^[0-9a-f-]{36}$/i.test(id)) return respond(res,400,{error:'Identificador inválido'});
   await sql`UPDATE presentes SET ativo=false,atualizado_em=now() WHERE id=${id}::uuid`;
   return respond(res,200,{ok:true});
  }
  const nome=String(body.nome||'').trim(),categoria=body.categoria==='fralda'?'fralda':'item';
  const tamanho=categoria==='fralda'?String(body.tamanho||'').toUpperCase():null;
  const descricao=String(body.descricao||'').trim();
  const quantidade=Number(body.quantidade);
  if(nome.length<2||nome.length>120||descricao.length>300||!Number.isInteger(quantidade)||quantidade<0||quantidade>10000||(categoria==='item'&&quantidade!==1)||(categoria==='fralda'&&!SIZES.includes(tamanho))) return respond(res,400,{error:'Revise nome, tamanho e quantidade'});
  if(req.method==='POST') {
   const rows=await sql`INSERT INTO presentes(nome,categoria,tamanho,descricao,quantidade,ativo) VALUES(${nome},${categoria},${tamanho},${descricao||null},${quantidade},true) RETURNING id`;
   return respond(res,201,{ok:true,id:rows[0].id});
  }
  const id=String(body.id||'');
  if(!/^[0-9a-f-]{36}$/i.test(id))return respond(res,400,{error:'Identificador inválido'});
  const updated=await sql`UPDATE presentes SET nome=${nome},categoria=${categoria},tamanho=${tamanho},descricao=${descricao||null},quantidade=${quantidade},ativo=${body.ativo!==false},atualizado_em=now()
   WHERE id=${id}::uuid AND quantidade>=reservados AND ${quantidade}>=reservados RETURNING id`;
  if(!updated.length) return respond(res,409,{error:'Não é possível reduzir abaixo da quantidade reservada'});
  return respond(res,200,{ok:true});
 }catch(e){console.error('Gestão presentes:',e?.code||'erro');return respond(res,503,{error:'Não foi possível salvar. Confira os dados e tente novamente.'});}
}
