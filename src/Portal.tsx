import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { createAuthClient } from '@neon/auth'
type Stats = { total:number; confirmadas:number; recusadas:number; checkins:number }
type Profile = {admin:{nome:string;papel:string};stats:Stats}
type CheckResult = {status:'validado'|'utilizado'|'invalido'; nome?:string;checkedInAt?:string}
const authUrl = import.meta.env.VITE_NEON_AUTH_URL
const authClient = authUrl ? createAuthClient(authUrl) : null

// O SDK Neon Auth não expõe token() no tipo do cliente atual.
// O endpoint JWT /token fornece a credencial curta para nossas APIs protegidas.
async function getPortalToken(): Promise<string | null> {
 if (!authClient) return null
 const { data, error } = await authClient.$fetch<{ token: string }>('/token')
 if (error || !data?.token) return null
 return data.token
}

export default function Portal(){
 const [email,setEmail]=useState(''),[password,setPassword]=useState('')
 const [recover,setRecover]=useState(false),[newPassword,setNewPassword]=useState('')
 const [resetCodeSent,setResetCodeSent]=useState(false),[resetOtp,setResetOtp]=useState('')
 const [verifyEmail,setVerifyEmail]=useState(false),[otp,setOtp]=useState('')
 const resetToken=new URLSearchParams(window.location.search).get('token')
 const [profile,setProfile]=useState<Profile|null>(null)
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState('')
 const [code,setCode]=useState(''),[checked,setChecked]=useState<CheckResult|null>(null)
 const refresh=useCallback(async()=>{
  if(!authClient)return
  try{
   const token = await getPortalToken()
   if(!token){setProfile(null);return}
   const response=await fetch('/api/portal-me',{headers:{Authorization:'Bearer '+token},cache:'no-store'})
   if(!response.ok){setProfile(null);if(response.status===403)setNotice('Esta conta não está autorizada como administradora do evento.');return}
   setProfile(await response.json());setNotice('')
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
 async function recoverAccess(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(!authClient)return;setBusy(true);setNotice('')
  try{
   const {error}=await authClient.$fetch('/email-otp/request-password-reset',{method:'POST',body:{email:email.trim()}})
   if(error)throw new Error(error.message||'Não foi possível solicitar o código.')
   setResetCodeSent(true)
   setNotice('Se este e-mail estiver cadastrado, você receberá um código para definir sua senha.')
  }catch{setNotice('Não foi possível solicitar as instruções agora.')}finally{setBusy(false)}
 }
 async function requestVerification(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(!authClient)return;setBusy(true);setNotice('')
  try{
   const {error}=await authClient.$fetch('/email-otp/send-verification-otp',{method:'POST',body:{email:email.trim(),type:'email-verification'}})
   if(error)throw new Error(error.message||'Não foi possível enviar o código.')
   setNotice('Caso o e-mail esteja cadastrado, enviaremos um código de verificação. Confira sua caixa de entrada.')
  }catch(error){setNotice(error instanceof Error?error.message:'Falha ao solicitar verificação.')}finally{setBusy(false)}
 }
 async function confirmVerification(){
  if(!authClient)return;setBusy(true);setNotice('')
  try{
   const {error}=await authClient.$fetch('/email-otp/verify-email',{method:'POST',body:{email:email.trim(),otp:otp.trim()}})
   if(error)throw new Error(error.message||'Código inválido ou expirado.')
   setVerifyEmail(false);setOtp('')
   setNotice('E-mail confirmado. Agora entre com sua senha ou use Criar ou recuperar senha.')
  }catch(error){setNotice(error instanceof Error?error.message:'Não foi possível confirmar seu e-mail.')}finally{setBusy(false)}
 }
 async function resetPasswordWithOtp(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(!authClient)return
  if(newPassword.length<12){setNotice('Escolha uma senha com pelo menos 12 caracteres.');return}
  setBusy(true);setNotice('')
  try{
   const {error}=await authClient.$fetch('/email-otp/reset-password',{method:'POST',body:{email:email.trim(),otp:resetOtp.trim(),password:newPassword}})
   if(error)throw new Error(error.message||'Código inválido ou expirado.')
   setNewPassword('');setResetOtp('');setResetCodeSent(false);setRecover(false)
   setNotice('Senha definida com sucesso. Agora entre com seu e-mail e senha.')
  }catch(error){setNotice(error instanceof Error?error.message:'Não foi possível definir a senha.')}finally{setBusy(false)}
 }
 async function applyNewPassword(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(!authClient||!resetToken)return
  if(newPassword.length<12){setNotice('Escolha uma senha com pelo menos 12 caracteres.');return}
  setBusy(true);setNotice('')
  try{
   const {error}=await authClient.resetPassword({newPassword,token:resetToken})
   if(error){setNotice(error.message||'O link pode ter expirado. Solicite um novo.');return}
   setNewPassword('');setRecover(false)
   window.history.replaceState(null,'',window.location.pathname+'#gestao')
   setNotice('Senha criada com sucesso. Agora entre com seu e-mail e a nova senha.')
  }catch{setNotice('Não foi possível definir a senha.')}finally{setBusy(false)}
 }
 async function logout(){if(authClient)await authClient.signOut();setProfile(null);setChecked(null)}
 async function checkin(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(!authClient)return;setBusy(true);setChecked(null);setNotice('')
  try{
   const token=await getPortalToken()
   if(!token)throw new Error('Sua sessão expirou. Entre novamente.')
   const response=await fetch('/api/portal-checkin',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({token:code})})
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
    {resetToken?<form onSubmit={applyNewPassword}>
      <label htmlFor="portal-nova-senha">Crie sua senha de acesso</label>
      <input id="portal-nova-senha" type="password" minLength={12} required value={newPassword} onChange={e=>setNewPassword(e.target.value)} autoComplete="new-password"/>
      <button type="submit" disabled={busy}>{busy?'Salvando...':'Definir minha senha'}</button>
     </form>:recover?<div>
      <form onSubmit={recoverAccess}>
       <label htmlFor="portal-recuperacao">E-mail autorizado</label>
       <input id="portal-recuperacao" type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/>
       <button type="submit" disabled={busy}>Enviar código para criar senha</button>
      </form>
      {resetCodeSent&&<form onSubmit={resetPasswordWithOtp}>
       <label htmlFor="portal-reset-codigo">Código recebido</label>
       <input id="portal-reset-codigo" required inputMode="numeric" autoComplete="one-time-code" value={resetOtp} onChange={e=>setResetOtp(e.target.value)}/>
       <label htmlFor="portal-reset-senha">Nova senha</label>
       <input id="portal-reset-senha" type="password" required minLength={12} autoComplete="new-password" value={newPassword} onChange={e=>setNewPassword(e.target.value)}/>
       <button type="submit" disabled={busy}>Definir minha senha</button>
      </form>}
      <button type="button" className="sec" onClick={()=>{setRecover(false);setResetCodeSent(false)}}>Voltar ao login</button>
     </div>:<form onSubmit={login}>
      <label htmlFor="portal-email">E-mail</label>
      <input id="portal-email" type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="username"/>
      <label htmlFor="portal-senha">Senha</label>
      <input id="portal-senha" type="password" required value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password"/>
      <button type="submit" disabled={busy}>{busy?'Autenticando...':'Acessar portal'}</button>
      <button type="button" className="sec" onClick={()=>setRecover(true)}>Criar ou recuperar senha pelo e-mail</button>
     </form>}
    {!resetToken&&<div className="portal-verify">
     <button type="button" className="sec" onClick={()=>{setVerifyEmail(v=>!v);setNotice('')}}>Verificar meu e-mail</button>
     {verifyEmail&&<form onSubmit={requestVerification}>
      <label htmlFor="portal-email-verify">E-mail cadastrado</label>
      <input id="portal-email-verify" type="email" required value={email} onChange={e=>setEmail(e.target.value)}/>
      <button type="submit" disabled={busy}>Enviar código de verificação</button>
     </form>}
     {verifyEmail&&<div>
      <label htmlFor="portal-otp">Código recebido por e-mail</label>
      <input id="portal-otp" type="text" inputMode="numeric" autoComplete="one-time-code" required value={otp} onChange={e=>setOtp(e.target.value)} placeholder="Digite o código"/>
      <button type="button" onClick={()=>void confirmVerification()} disabled={busy||!otp.trim()}>Confirmar e-mail</button>
     </div>}
    </div>}
    <p className="nota">O acesso depende de convite autorizado pela família. Não há cadastro público.</p>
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
