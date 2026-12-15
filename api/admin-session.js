import { adminAuthorized,clearAdminCookie,safeEqual,setAdminCookie } from './_admin.js';
import { db, respond } from './_db.js';
import { allowRequest } from './_rate.js';
export default async function handler(req,res) {
 if (req.method==='GET') return respond(res,200,{authenticated:adminAuthorized(req)});
 if (req.method==='DELETE') { clearAdminCookie(res); return respond(res,200,{authenticated:false}); }
 if (req.method!=='POST') return respond(res,405,{error:'Método não permitido'});
 if (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length<16 || !process.env.SESSION_SECRET || process.env.SESSION_SECRET.length<32)
   return respond(res,503,{error:'Acesso administrativo ainda não configurado'});
 const origin=req.headers.origin;
 if (origin && origin!==('https://'+req.headers.host)) return respond(res,403,{error:'Origem não autorizada'});
 try { if (!(await allowRequest(db(),req,'admin-login',8,15))) return respond(res,429,{error:'Muitas tentativas. Tente novamente depois.'}); } catch { return respond(res,503,{error:'Autenticação temporariamente indisponível'}); }
 if (!safeEqual(req.body?.password||'',process.env.ADMIN_PASSWORD)) return respond(res,401,{error:'Credencial inválida'});
 setAdminCookie(res);
 return respond(res,200,{authenticated:true});
}
