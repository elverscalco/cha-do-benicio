import { adminAuthorized,clearAdminCookie,safeEqual,setAdminCookie } from './_admin.js';
import { respond } from './_db.js';
export default function handler(req,res) {
 if (req.method==='GET') return respond(res,200,{authenticated:adminAuthorized(req)});
 if (req.method==='DELETE') { clearAdminCookie(res); return respond(res,200,{authenticated:false}); }
 if (req.method!=='POST') return respond(res,405,{error:'Método não permitido'});
 if (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length<16 || !process.env.SESSION_SECRET || process.env.SESSION_SECRET.length<32)
   return respond(res,503,{error:'Acesso administrativo ainda não configurado'});
 const origin=req.headers.origin;
 if (origin && origin!==('https://'+req.headers.host)) return respond(res,403,{error:'Origem não autorizada'});
 if (!safeEqual(req.body?.password||'',process.env.ADMIN_PASSWORD)) return respond(res,401,{error:'Credencial inválida'});
 setAdminCookie(res);
 return respond(res,200,{authenticated:true});
}
