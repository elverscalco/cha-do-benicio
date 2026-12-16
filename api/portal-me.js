import { requirePortalAdmin } from './_portal-auth.js';
import { db, respond } from './_db.js';

export default async function handler(req,res) {
 if(req.method!=='GET')return respond(res,405,{error:'Método não permitido'});
 try {
  const admin=await requirePortalAdmin(req);
  if(!admin)return respond(res,403,{error:'Conta sem permissão administrativa'});
  const sql=db();
  const [data,convidadas,previstas]=await Promise.all([
   sql`SELECT
    (SELECT COUNT(*)::int FROM convidadas) AS total,
    (SELECT COUNT(*)::int FROM confirmacoes WHERE status='confirmada') AS confirmadas,
    (SELECT COUNT(*)::int FROM confirmacoes WHERE status='recusada') AS recusadas,
    (SELECT COUNT(*)::int FROM checkins) AS checkins`,
   sql`SELECT c.id,c.nome,COALESCE(f.status,'pendente') AS status,f.confirmada_em,
    COALESCE(p.nome,pr.titulo) AS presente,
    CASE WHEN p.id IS NOT NULL THEN 'lista' ELSE pr.tipo END AS tipo_presente
    FROM convidadas c
    LEFT JOIN LATERAL (SELECT status,confirmada_em FROM confirmacoes WHERE convidada_id=c.id ORDER BY confirmada_em DESC LIMIT 1) f ON true
    LEFT JOIN LATERAL (SELECT p.id,p.nome FROM presentes_reservas r JOIN presentes p ON p.id=r.presente_id WHERE r.convidada_id=c.id ORDER BY r.reservado_em DESC LIMIT 1) p ON true
    LEFT JOIN presentes_promessas pr ON pr.convidada_id=c.id
    ORDER BY c.criada_em DESC`,
   sql`SELECT id,nome FROM convidadas_previstas ORDER BY id`
  ]);
  return respond(res,200,{admin,stats:data[0],convidadas,previstas});
 }catch(error){
  console.error('Portal overview:',error?.code||'unavailable');
  return respond(res,503,{error:'Portal temporariamente indisponível'});
 }
}
