import { requirePortalAdmin } from './_portal-auth.js';
import { db, respond } from './_db.js';
export default async function handler(req,res) {
  if(req.method!=='GET') return respond(res,405,{error:'Método não permitido'});
  try {
    const admin=await requirePortalAdmin(req);
    if (!admin) return respond(res,403,{error:'Conta sem permissão administrativa'});
    const sql=db();
    const data=await sql`SELECT
      (SELECT COUNT(*)::int FROM convidadas) AS total,
      (SELECT COUNT(*)::int FROM confirmacoes WHERE status='confirmada') AS confirmadas,
      (SELECT COUNT(*)::int FROM confirmacoes WHERE status='recusada') AS recusadas,
      (SELECT COUNT(*)::int FROM checkins) AS checkins`;
    return respond(res,200,{admin,stats:data[0]});
  } catch(error) {
    console.error('Portal overview:',error?.code||'unavailable');
    return respond(res,503,{error:'Portal temporariamente indisponível'});
  }
}
