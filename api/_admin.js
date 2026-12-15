import { createHmac, timingSafeEqual } from 'node:crypto';
const COOKIE = 'benicio_admin';
const maxAge = 8 * 60 * 60;
export function safeEqual(a,b) {
 const aa=Buffer.from(String(a)), bb=Buffer.from(String(b));
 return aa.length===bb.length && timingSafeEqual(aa,bb);
}
function signature(payload) { return createHmac('sha256',process.env.SESSION_SECRET).update(payload).digest('hex') }
export function adminAuthorized(req) {
 if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) return false;
 const cookie = String(req.headers.cookie || '').split(';').map(v=>v.trim()).find(v=>v.startsWith(COOKIE+'='));
 if (!cookie) return false;
 const [exp,sign]=decodeURIComponent(cookie.slice(COOKIE.length+1)).split('.');
 if (!/^\d{10,13}$/.test(exp || '') || !/^[a-f0-9]{64}$/.test(sign || '') || Date.now()>Number(exp)) return false;
 return safeEqual(signature(exp),sign);
}
export function setAdminCookie(res) {
 const exp=String(Date.now()+maxAge*1000);
 res.setHeader('Set-Cookie',COOKIE+'='+exp+'.'+signature(exp)+'; Path=/api; Max-Age='+maxAge+'; HttpOnly; Secure; SameSite=Strict');
}
export function clearAdminCookie(res) { res.setHeader('Set-Cookie',COOKIE+'=; Path=/api; Max-Age=0; HttpOnly; Secure; SameSite=Strict'); }
