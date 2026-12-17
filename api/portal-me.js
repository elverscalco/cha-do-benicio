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
   sql`SELECT c.id,c.nome,c.contato,c.whatsapp_consentimento_em, CASE WHEN jsonb_array_length(k.escolhas)=0 THEN 'sem_presente' WHEN c.presentes_revisao::jsonb=(SELECT jsonb_agg(e->'id' ORDER BY e->>'id') FROM jsonb_array_elements(k.escolhas) e) THEN 'validado' ELSE 'pendente' END AS revisao,COALESCE(f.status,'pendente') AS status,f.confirmada_em,
    g.presentes AS presente, NULL::text AS tipo_presente
    FROM convidadas c JOIN presentes_checklist k ON k.convidada_id=c.id
    LEFT JOIN LATERAL (SELECT status,confirmada_em FROM confirmacoes WHERE convidada_id=c.id ORDER BY confirmada_em DESC LIMIT 1) f ON true
    LEFT JOIN LATERAL (SELECT string_agg(titulo, ' | ' ORDER BY momento) AS presentes FROM (SELECT p.nome AS titulo,r.reservado_em AS momento FROM presentes_reservas r JOIN presentes p ON p.id=r.presente_id WHERE r.convidada_id=c.id UNION ALL SELECT pr.titulo,pr.criado_em FROM presentes_promessas pr WHERE pr.convidada_id=c.id) escolhas) g ON true
    ORDER BY c.criada_em DESC`,
   sql`SELECT id,nome FROM convidadas_previstas ORDER BY id`
  ]);
  return respond(res,200,{admin,stats:data[0],convidadas,previstas});
 }catch(error){
  console.error('Portal overview:',error?.code||'unavailable');
  return respond(res,503,{error:'Portal temporariamente indisponível'});
 }
}
