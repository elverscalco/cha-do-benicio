import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { createAuthClient } from '@neon/auth'
type Stats = { total:number; confirmadas:number; recusadas:number; checkins:number }
type Profile = {admin:{nome:string;papel:string};stats:Stats}
type CheckResult = {status:'validado'|'utilizado'|'invalido'; nome?:string;checkedInAt?:string}
const authUrl = import.meta.env.VITE_NEON_AUTH_URL
const authClient = authUrl ? createAuthClient(authUrl) : null

export default function Portal(){
 const [email,setEmail]=useState(''),[password,setPassword]=useState('')
 const [jwt,setJwt]=useState(''),[profile,setProfile]=useState<Profile|null>(null)
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState('')
 const [code,setCode]=useState(''),[checked,setChecked]=useState<CheckResult|null>(null)
 const refresh=useCallback(async()=>{
  if(!authClient)return
  try{
   const {data,error}=await authClient.token()
   if(error||!data?.token){setJwt('');setProfile(null);return}
   const response=await fetch('/api/portal-me',{headers:{Authorization:'Bearer '+data.token},cache:'no-store'})
   if(!response.ok){setProfile(null);setJwt('');if(response.status===403)setNotice('Esta conta não está autorizada como administradora do evento.');return}
   setJwt(data.token);setProfile(await response.json());setNotice('')
  }catch{setNotice('Não foi possível carregar os dados da gestão.')}
 },[])
 useEffect(()=>{void refresh()},[refresh])
 async function login(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(!authClient)return;setBusy(true);setNotice('')
  try{
   const {error}=await authClient.signIn.email({email:email.trim(),password})
   if(error){setNotice(error.message||'Não foi possível entrar.');return}
   setPassword('')
   await refresh()
  }catch{setNotice('Falha de conexão na autenticação.')}finally{setBusy(false)}
 }
 async function logout(){if(authClient)await authClient.signOut();setProfile(null);setJwt('');setChecked(null)}
 async function checkin(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(!authClient)return;setBusy(true);setChecked(null);setNotice('')
  try{
   const t=await authClient.token()
   if(!t.data?.token)throw new Error('Sua sessão expirou. Entre novamente.')
   const response=await fetch('/api/portal-checkin',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+t.data.token},body:JSON.stringify({token:code})})
   const data=await response.json()
   if(!response.ok)throw new Error(data.error||'Falha na validação.')
   setChecked(data);setCode('');await refresh()
  }catch(error){setNotice(error instanceof Error?error.message:'Erro ao validar ingresso')}finally{setBusy(false)}
 }
 return <main className="portal-adm band">
  <div className="miolo">
   <p className="pre">ÁREA RESTRITA</p>
   <h1>Portal de Gestão</h1>
   <p>Chá do Benício | Administração exclusiva da família</p>
   {!authClient?<p role="alert">A autenticação ainda precisa ser vinculada ao Neon. Configure VITE_NEON_AUTH_URL no ambiente de testes.</p>:
   !profile?<section className="portal-login">
    <h2>Acesso administrativo</h2>
    <p>Somente Elver e Ana, após ativação individual por e-mail, poderão acessar.</p>
    <form onSubmit={login}>
     <label htmlFor="portal-email">E-mail</label>
     <input id="portal-email" type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="username"/>
     <label htmlFor="portal-senha">Senha</label>
     <input id="portal-senha" type="password" required value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password"/>
     <button type="submit" disabled={busy}>{busy?'Autenticando...':'Acessar portal'}</button>
    </form>
    <p className="nota">A ativação inicial e a recuperação de senha serão liberadas depois que os e-mails das duas contas forem cadastrados com segurança.</p>
   </section>:<section>
    <div className="portal-top"><h2>Olá, {profile.admin.nome}</h2><button className="sec" type="button" onClick={logout}>Sair</button></div>
    <div className="portal-stats">
     <div><strong>{profile.stats.total}</strong><span>Convidadas</span></div>
     <div><strong>{profile.stats.confirmadas}</strong><span>Confirmadas</span></div>
     <div><strong>{profile.stats.recusadas}</strong><span>Não poderão comparecer</span></div>
     <div><strong>{profile.stats.checkins}</strong><span>Entradas</span></div>
    </div>
    <section className="portal-login">
     <h2>Credenciamento</h2>
     <p>Um ingresso permite apenas uma entrada. Na próxima etapa, adicionaremos o leitor pela câmera ao portal.</p>
     <form onSubmit={checkin}>
      <label htmlFor="portal-ingresso">Código do QR Code</label>
      <input id="portal-ingresso" required pattern="[a-fA-F0-9]{64}" maxLength={64} value={code} onChange={e=>setCode(e.target.value)} autoComplete="off" placeholder="Cole o código de 64 caracteres"/>
      <button type="submit" disabled={busy}>{busy?'Conferindo...':'Validar entrada'}</button>
     </form>
     {checked&&<div className="cred-result" role="status">
      <h3>{checked.status==='validado'?'Entrada autorizada':checked.status==='utilizado'?'Ingresso já utilizado':'Ingresso inválido'}</h3>
      {checked.nome&&<p>{checked.nome}</p>}
      {checked.checkedInAt&&<p>{new Date(checked.checkedInAt).toLocaleString('pt-BR')}</p>}
     </div>}
    </section>
   </section>}
   {notice&&<p className="erro" role="alert">{notice}</p>}
  </div>
 </main>
}
