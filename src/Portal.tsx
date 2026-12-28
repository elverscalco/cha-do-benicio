import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { createAuthClient } from '@neon/auth'
import FotoPresente from './FotoPresente'
import { fotoPresente } from './presentesFotos'
import { Tabs, TabsList, TabsTrigger, TabsContent } from './components/ui/tabs'
import { Button } from './components/ui/button'
import { Card, CardContent } from './components/ui/card'
type Stats = { total:number; confirmadas:number; recusadas:number; checkins:number }
type Convidada={revisao?:string;contato?:string|null;whatsapp_consentimento_em?:string|null;id:string;nome:string;status:string;presente:string|null;tipo_presente:string|null;confirmada_em:string|null}
type Prevista={id:number;nome:string}
type Profile = {admin:{nome:string;papel:string};stats:Stats;convidadas:Convidada[];previstas:Prevista[]}
type Presente={id:string;nome:string;categoria:'item'|'fralda';tamanho:string|null;descricao:string|null;quantidade:number;reservados:number;disponiveis:number;ativo:boolean}
type Reserva={presente_id:string;convidada:string;reservado_em:string}
type Promessa={id:string;tipo:'sugestao'|'experiencia'|'valor';titulo:string;convidada:string;criado_em:string;valor_prometido?:number|string|null;valor_recebido?:number|string|null;recebido_em?:string|null}
type CheckResult = {status:'validado'|'utilizado'|'invalido'; nome?:string;checkedInAt?:string}
const authUrl = import.meta.env.VITE_NEON_AUTH_URL
const authClient = authUrl ? createAuthClient(authUrl) : null

// A versão instalada do Neon Auth usa o endpoint JWT via $fetch.
// Mantemos a autenticação exclusivamente no SDK, sem expor segredos ao navegador.
async function getPortalToken(): Promise<string | null> {
 if (!authClient) return null
 try {
  const {data,error}=await authClient.$fetch<{token:string}>('/token')
  if(error||!data?.token)return null
  return data.token
 }catch{return null}
}

// O SDK pode lançar erros HTTP mesmo quando o servidor respondeu corretamente.
function loginErrorMessage(error: unknown): string {
 const e = error && typeof error === 'object' ? error as {status?:number;statusCode?:number;code?:string;error?:{code?:string;status?:number}} : {};
 const status = e.status ?? e.statusCode ?? e.error?.status;
 const code = String(e.error?.code ?? e.code ?? '').toLowerCase();
 if (['email_not_verified','email_not_confirmed'].includes(code)) return 'Seu e-mail precisa ser verificado. Use a opção Verificar meu e-mail.';
 if (status === 429 || code.includes('rate_limit')) return 'Muitas tentativas de acesso. Aguarde alguns minutos e tente novamente.';
 if (status === 401 || ['invalid_email_or_password','invalid_credentials','invalid_password','user_not_found','invalid_email','email_address_invalid','credential_account_not_found'].includes(code)) return 'E-mail ou senha incorretos. Confira os dados ou use a opção Criar ou recuperar senha pelo e-mail.';
 if (status === 403) return 'O acesso não foi autorizado. Verifique seu e-mail ou fale com a família.';
 if (typeof status === 'number' && status >= 500) return 'O serviço de autenticação está temporariamente indisponível. Tente novamente em alguns instantes.';
 if (typeof status === 'number' && status >= 400) return 'Não foi possível entrar. Confira os dados informados e tente novamente.';
 return 'Falha de conexão na autenticação. Verifique sua internet e tente novamente.';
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
 const [aba,setAba]=useState<'resumo'|'presentes'|'vouchers'>('resumo')
 const [filtroConvidadas,setFiltroConvidadas]=useState('')
 const [grupoConvidadas,setGrupoConvidadas]=useState<'confirmadas'|'recusadas'|'pendentes'|'todas'>('todas')
 const [presentes,setPresentes]=useState<Presente[]>([]),[reservas,setReservas]=useState<Reserva[]>([]),[promessas,setPromessas]=useState<Promessa[]>([])
 const [giftName,setGiftName]=useState(''),[giftType,setGiftType]=useState<'item'|'fralda'>('item'),[giftSize,setGiftSize]=useState('M'),[giftDescription,setGiftDescription]=useState(''),[giftQty,setGiftQty]=useState(1)
 const [editingGift,setEditingGift]=useState<string|null>(null)
 const giftsActivos=presentes.filter(p=>p.ativo)
 const semFoto=giftsActivos.filter(p=>!fotoPresente(p.nome,p.categoria,p.tamanho))
 const fotoFormulario=fotoPresente(giftName,giftType,giftType==='fralda'?giftSize:null)
 const totalUnidades=giftsActivos.reduce((sum,p)=>sum+p.quantidade,0)
 const totalReservadas=giftsActivos.reduce((sum,p)=>sum+p.reservados,0)
 const totalEscolhas=totalReservadas+promessas.length
 const totalDisponiveis=Math.max(0,totalUnidades-totalReservadas)
 const percentualReservado=totalUnidades?Math.round(totalReservadas/totalUnidades*100):0
 const ultimasEscolhas=[...reservas].filter(r=>giftsActivos.some(p=>p.id===r.presente_id)).sort((a,b)=>new Date(b.reservado_em).getTime()-new Date(a.reservado_em).getTime()).slice(0,6)

 const refresh=useCallback(async(requireSession=false)=>{
  if(!authClient)return
  try{
   const token = await getPortalToken()
   if(!token){setProfile(null);if(requireSession)setNotice('O login não conseguiu iniciar a sessão. Recarregue a página e tente novamente. Se persistir, confira a permissão de cookies do navegador.');return}
   const response=await fetch('/api/portal-me',{headers:{Authorization:'Bearer '+token},cache:'no-store'})
   if(!response.ok){setProfile(null);setNotice(response.status===403?'Sua conta está autenticada, mas precisa de autorização ou verificação do e-mail.':`Não foi possível abrir o painel (código ${response.status}).`);return}
   setProfile(await response.json());setNotice('')
  }catch{setProfile(null);setNotice('Falha de conexão com a gestão. Verifique a conexão e tente novamente.')}
 },[])
 useEffect(()=>{void refresh()},[refresh])
 const [filtroVoucher,setFiltroVoucher]=useState('')
 const financeiros=promessas.filter(p=>p.tipo==='valor')
 const previsto=(p:Promessa)=>Number(p.valor_prometido??0)
 const totalPrevisto=financeiros.reduce((s,p)=>s+previsto(p),0)
 const moeda=(n:number)=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
 function exportarVouchers(){
  const cel=(s:unknown)=>'"'+String(s??'').replace(/^[=+@\-]/,"'$&").replace(/"/g,'""')+'"'
  const linhas=[['Convidada','Voucher','Valor registrado'],...financeiros.map(p=>[p.convidada,p.titulo,previsto(p)])]
  const url=URL.createObjectURL(new Blob(['\uFEFF'+linhas.map(l=>l.map(cel).join(';')).join('\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='vouchers-benicio.csv';a.click();URL.revokeObjectURL(url)
 }
 const loadGifts=useCallback(async()=>{
  const token=await getPortalToken();if(!token)return
  const r=await fetch('/api/portal-presentes',{headers:{Authorization:'Bearer '+token},cache:'no-store'})
  if(r.ok){const data=await r.json();setPresentes(data.items||[]);setReservas(data.reservas||[]);setPromessas(data.promessas||[])}
  else setNotice('Não foi possível carregar a lista de presentes.')
 },[])
 useEffect(()=>{if(!profile)return;void loadGifts();const timer=window.setInterval(()=>void loadGifts(),10000);return()=>window.clearInterval(timer)},[profile?.admin.nome,loadGifts])
 async function saveGift(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setNotice('')
  try{
   const token=await getPortalToken();if(!token)throw new Error('Sessão expirada')
   const payload={id:editingGift,nome:giftType==='fralda'? 'Pampers Premium Care '+giftSize:giftName,categoria:giftType,tamanho:giftType==='fralda'?giftSize:null,descricao:giftDescription,quantidade:giftType==='item'?1:giftQty,ativo:true}
   const r=await fetch('/api/portal-presentes',{method:editingGift?'PATCH':'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(payload)})
   const data=await r.json();if(!r.ok)throw new Error(data.error||'Não foi possível salvar')
   setEditingGift(null);setGiftName('');setGiftDescription('');setGiftQty(1);await loadGifts();setNotice(fotoPresente(payload.nome,payload.categoria,payload.tamanho)?'Lista de presentes atualizada. Foto de referência vinculada.':'Presente salvo. A foto está pendente e entrou no acompanhamento de imagens.')
  }catch(e){setNotice(e instanceof Error?e.message:'Erro ao salvar')}finally{setBusy(false)}
 }
 function editGift(g:Presente){setEditingGift(g.id);setGiftName(g.nome);setGiftType(g.categoria);setGiftSize(g.tamanho||'M');setGiftDescription(g.descricao||'');setGiftQty(g.quantidade)}
 async function hideGift(id:string){
  setBusy(true);setNotice('')
  try{const token=await getPortalToken();if(!token)throw new Error('Sessão expirada')
   const r=await fetch('/api/portal-presentes',{method:'DELETE',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({id})})
   if(!r.ok)throw new Error('Não foi possível desativar');await loadGifts()
  }catch(e){setNotice(e instanceof Error?e.message:'Erro ao desativar')}finally{setBusy(false)}
 }
 async function login(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(!authClient)return;setBusy(true);setNotice('')
  try{
   const {error}=await authClient.signIn.email({email:email.trim(),password})
   if(error){setNotice(loginErrorMessage(error));return}
   setPassword('')
   await refresh(true)
  }catch(error){setNotice(loginErrorMessage(error))}finally{setBusy(false)}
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
 const normalizar=(nome:string)=>nome.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim()
 const registradas=profile?.convidadas||[]
 const previstas=profile?.previstas||[]
 const contarNome=(nome:string,lista:{nome:string}[])=>lista.filter(x=>normalizar(x.nome)===normalizar(nome)).length
 const idsCorrespondentes=new Set(registradas.filter(x=>contarNome(x.nome,registradas)===1&&contarNome(x.nome,previstas)===1).map(x=>normalizar(x.nome)))
 const pendentesPrevistas=previstas.filter(x=>!idsCorrespondentes.has(normalizar(x.nome)))
 const confirmadas=registradas.filter(x=>x.status==='confirmada')
 const recusadas=registradas.filter(x=>x.status==='recusada')
 const pendentesRegistradas=registradas.filter(x=>x.status==='pendente')
 const convidadasExibidas=[
  ...registradas.map(x=>({...x,id:'r-'+x.id,origem:'resposta' as const})),
  ...pendentesPrevistas.map(x=>({...x,id:'p-'+x.id,status:'pendente',revisao:'sem_presente',contato:null,whatsapp_consentimento_em:null,presente:null,tipo_presente:null,confirmada_em:null,origem:'prevista' as const}))
 ].filter(x=>(grupoConvidadas==='todas'||(grupoConvidadas==='confirmadas'&&x.status==='confirmada')||(grupoConvidadas==='recusadas'&&x.status==='recusada')||(grupoConvidadas==='pendentes'&&x.status==='pendente'))&&normalizar(x.nome).includes(normalizar(filtroConvidadas)))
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
    <Tabs value={aba} onValueChange={v=>setAba(v as 'resumo'|'presentes'|'vouchers')} className="spfc-dashboard-tabs">
     <TabsList aria-label="Áreas da gestão">
      <TabsTrigger value="resumo">Resumo e entradas</TabsTrigger>
      <TabsTrigger value="presentes">Lista de presentes</TabsTrigger><TabsTrigger value="vouchers">Vouchers e arrecadação</TabsTrigger>
     </TabsList>
     <TabsContent value="resumo">
    <div className="portal-stats">
     <Card><CardContent><strong>{profile.stats.total}</strong><span>Convidadas</span></CardContent></Card>
     <Card><CardContent><strong>{profile.stats.confirmadas}</strong><span>Confirmadas</span></CardContent></Card>
     <Card><CardContent><strong>{profile.stats.recusadas}</strong><span>Não poderão comparecer</span></CardContent></Card>
     <Card><CardContent><strong>{profile.stats.checkins}</strong><span>Entradas</span></CardContent></Card>
    </div>
    <section className="portal-convidadas" aria-labelledby="titulo-convidadas">
     <div className="portal-convidadas-head"><div><h2 id="titulo-convidadas">Lista de convidadas e presentes</h2><p>Consulte os nomes, as respostas e o que cada pessoa escolheu presentear.</p></div><Button variant="outline" type="button" onClick={()=>void refresh()}>Atualizar lista</Button></div>
     <div className="portal-convidadas-numeros">
      <div><strong>{confirmadas.length}</strong><span>Confirmadas</span></div>
      <div><strong>{recusadas.length}</strong><span>Não comparecerão</span></div>
      <div><strong>{pendentesPrevistas.length+pendentesRegistradas.length}</strong><span>Sem resposta identificada</span></div>
     </div>
     <p className="nota">A lista inicial contém {previstas.length} nomes. As respostas são associadas aos nomes previstos somente quando há correspondência exata e única, desconsiderando maiúsculas e acentos. Abreviações ou nomes repetidos precisam de conferência manual.</p>
     <div className="portal-convidadas-filtros">
      <label htmlFor="busca-convidada">Buscar convidada</label>
      <input id="busca-convidada" value={filtroConvidadas} onChange={e=>setFiltroConvidadas(e.target.value)} placeholder="Digite um nome"/>
      <label htmlFor="status-convidada">Mostrar</label>
      <select id="status-convidada" value={grupoConvidadas} onChange={e=>setGrupoConvidadas(e.target.value as typeof grupoConvidadas)}>
       <option value="todas">Todas</option><option value="confirmadas">Confirmadas</option><option value="recusadas">Não comparecerão</option><option value="pendentes">Sem resposta</option>
      </select>
     </div>
     <div className="portal-convidadas-tabela" role="region" aria-label="Relação de convidadas" tabIndex={0}>
      <table><thead><tr><th scope="col">Convidada</th><th scope="col">Situação</th><th scope="col">WhatsApp</th><th scope="col">Presente ou voucher</th></tr></thead>
       <tbody>{convidadasExibidas.map(x=><tr key={x.id}><td>{x.nome}{x.origem==='prevista'&&<small>Lista inicial</small>}</td><td><span className={'status-convidada status-'+x.status}>{x.status==='confirmada'?'Confirmada':x.status==='recusada'?'Não comparecerá':'Sem resposta'}</span></td><td>{x.contato? <><span>{x.contato}</span>{x.whatsapp_consentimento_em&&x.status==='confirmada'?<><br/><a target="_blank" rel="noopener noreferrer" href={'https://wa.me/'+x.contato.replace(/\D/g,'')+'?text='+encodeURIComponent('Olá, '+x.nome+'! Sua presença no Chá do Benício está confirmada. Esperamos você em 06/03/2027 às 15h!')}>Enviar confirmação</a><br/><a target="_blank" rel="noopener noreferrer" href={'https://wa.me/'+x.contato.replace(/\D/g,'')+'?text='+encodeURIComponent('Olá, '+x.nome+'! Lembrete do Chá do Benício: 06/03/2027 às 15h. Esperamos você!')}>Enviar lembrete</a></>:<small> Sem autorização ou presença confirmada</small>}</>:'Não informado'}</td><td>{x.presente||'Nenhum registrado'}<small>{x.revisao==='validado'?' ✓ Presentes validados':x.revisao==='pendente'?' Pendente de revisão':' Sem presente'}</small></td></tr>)}</tbody>
      </table>
      {convidadasExibidas.length===0&&<p>Nenhuma convidada corresponde à busca.</p>}
     </div>
    </section>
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
     </TabsContent>
     <TabsContent value="presentes"><section className="portal-gifts">
     <h2>Presentes do Benício</h2>
     <p>Cadastrem os presentes desejados. A disponibilidade será atualizada automaticamente após cada escolha. Para fraldas, definam quantas unidades desejam por tamanho.</p>
     {semFoto.length>0&&<aside className="portal-foto-alerta" role="status"><strong>📷 {semFoto.length} {semFoto.length===1?'presente sem foto':'presentes sem foto'}</strong><p>{[...new Set(semFoto.map(g=>g.nome))].join(', ')}</p><small>Esses itens já estão disponíveis no convite; a imagem será pesquisada no acompanhamento automático.</small></aside>}
     <section className="presentes-bi" aria-labelledby="presentes-bi-titulo">
      <div className="presentes-bi-head"><div><p className="pre">PAINEL DE PRESENTES</p><h3 id="presentes-bi-titulo">Como está a nossa lista?</h3><p>Reservas da lista, presentes livres e vouchers registrados. Escolha registrada não significa compra ou pagamento concluído.</p></div><Button variant="outline" type="button" disabled={busy} onClick={()=>void loadGifts()}>Atualizar indicadores</Button></div>
      <div className="presentes-bi-kpis">
       <div><span>Unidades da lista</span><strong>{totalUnidades}</strong></div>
       <div><span>Já reservadas</span><strong>{totalReservadas}</strong></div>
       <div><span>Ainda disponíveis</span><strong>{totalDisponiveis}</strong></div>
       <div><span>Escolhas registradas</span><strong>{totalEscolhas}</strong></div>
      </div>
      <div className="presentes-bi-progress">
       <div className="presentes-bi-progress-label"><strong>Andamento das reservas</strong><span>{percentualReservado}%</span></div>
       <div className="presentes-bi-meter" role="progressbar" aria-valuenow={percentualReservado} aria-valuemin={0} aria-valuemax={100} aria-label="Percentual de unidades reservadas"><span style={{width:percentualReservado+'%'}}/></div>
      </div>
      <div className="presentes-bi-promessas"><h4>Presentes sugeridos e vouchers</h4><div className="presentes-bi-kpis"><div><span>Presentes livres</span><strong>{promessas.filter(p=>p.tipo==='sugestao').length}</strong></div><div><span>Experiências prometidas</span><strong>{promessas.filter(p=>p.tipo==='experiencia').length}</strong></div><div><span>Vouchers de valor</span><strong>{promessas.filter(p=>p.tipo==='valor').length}</strong></div></div>{promessas.length===0?<p className="nota">Nenhuma sugestão ou voucher registrado ainda.</p>:<ul className="presentes-bi-activity">{promessas.map(p=><li key={p.id}><strong>{p.convidada}</strong><span>{p.tipo==='sugestao'?'Presente: ':p.tipo==='valor'?'Valor: ':'Experiência: '}{p.titulo}</span><small>{new Date(p.criado_em).toLocaleDateString('pt-BR')}</small></li>)}</ul>}</div>
      <div className="presentes-bi-columns">
       <div><h4>Reservas por presente</h4>{giftsActivos.length===0?<p>Não há itens ativos.</p>:giftsActivos.map(p=><div className="presentes-bi-item" key={p.id}><div><strong>{p.nome}</strong><span>{p.reservados} de {p.quantidade} reservado(s)</span></div><div className="presentes-bi-meter" role="progressbar" aria-label={'Reservas de '+p.nome} aria-valuemin={0} aria-valuemax={p.quantidade} aria-valuenow={p.reservados}><span style={{width:(p.quantidade?p.reservados/p.quantidade*100:0)+'%'}}/></div></div>)}</div>
       <div><h4>Últimas escolhas</h4>{ultimasEscolhas.length===0?<p>Nenhuma escolha registrada ainda.</p>:<ul className="presentes-bi-activity">{ultimasEscolhas.map((r,i)=><li key={r.presente_id+'-'+r.reservado_em+'-'+i}><strong>{r.convidada}</strong><span>{presentes.find(p=>p.id===r.presente_id)?.nome||'Presente'}</span><small>{new Date(r.reservado_em).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}</small></li>)}</ul>}</div>
      </div>
     </section>
     <form className="portal-gift-form" onSubmit={saveGift}>
      <label htmlFor="g-cat">Categoria</label>
      <select id="g-cat" value={giftType} onChange={e=>setGiftType(e.target.value as 'item'|'fralda')}><option value="item">Presente individual</option><option value="fralda">Fralda Pampers Premium Care</option></select>
      {giftType==='fralda'?<><label htmlFor="g-size">Tamanho</label><select id="g-size" value={giftSize} onChange={e=>setGiftSize(e.target.value)}>{['RN','P','M','G','XG','XXG'].map(t=><option key={t}>{t}</option>)}</select></>:<><label htmlFor="g-name">Nome do presente</label><input id="g-name" required minLength={2} maxLength={120} value={giftName} onChange={e=>setGiftName(e.target.value)} placeholder="Ex.: Banheira para bebê"/></>}
      {(giftType==='fralda'||giftName.trim().length>=2)&&<p className={fotoFormulario?'nota':'portal-foto-pendente'}>{fotoFormulario?'✓ Foto de referência disponível':'📷 Foto pendente: o item será identificado para busca automática após salvar.'}</p>}
      <label htmlFor="g-desc">Descrição ou preferência (opcional)</label>
      <input id="g-desc" maxLength={300} value={giftDescription} onChange={e=>setGiftDescription(e.target.value)} placeholder="Modelo, cor, tamanho ou detalhe"/>
      {giftType==='fralda'?<><label htmlFor="g-qty">Quantidade de pacotes desejados</label><input id="g-qty" type="number" required min={0} max={10000} value={giftQty} onChange={e=>setGiftQty(Number(e.target.value))}/></>:<p className="nota">Presente individual: uma unidade, reservada por uma única convidada.</p>}
      <Button disabled={busy} type="submit">{editingGift?'Salvar alterações':'Adicionar presente'}</Button>
      {editingGift&&<button className="sec" type="button" onClick={()=>{setEditingGift(null);setGiftName('');setGiftDescription('');setGiftQty(1)}}>Cancelar edição</button>}
     </form>
     <h3>Lista cadastrada</h3>
     {presentes.length===0?<p>Nenhum presente cadastrado ainda.</p>:<div className="admin-gifts">{presentes.map(g=><article className="presente-card" key={g.id}>
      <FotoPresente nome={g.nome} categoria={g.categoria} tamanho={g.tamanho}/><h4>{g.nome}</h4><p>{g.categoria==='fralda'?'Fraldas | Tamanho '+g.tamanho:'Presente'}{g.descricao?' | '+g.descricao:''}</p>
      <p><strong>{g.reservados}</strong> reservado(s) de <strong>{g.quantidade}</strong> | {g.disponiveis} disponível(is)</p>
      {!fotoPresente(g.nome,g.categoria,g.tamanho)&&g.ativo&&<small className="portal-foto-pendente">Foto pendente</small>}
      {!g.ativo&&<small>Oculto do convite</small>}
      <div className="portal-tabs"><Button variant="outline" type="button" onClick={()=>editGift(g)}>Editar</Button><Button variant="ghost" disabled={busy||!g.ativo} type="button" onClick={()=>void hideGift(g.id)}>Ocultar</Button></div>
      {reservas.filter(r=>r.presente_id===g.id).map((r,i)=><small key={i}>Reservado por: {r.convidada}</small>)}
     </article>)}</div>}
    </section></TabsContent>
    <TabsContent value="vouchers"><section className="portal-gifts">
    <h2>Vouchers e arrecadação</h2><p>Os valores registrados pelas convidadas são somados automaticamente. O registro não comprova a transferência Pix.</p>
    <div className="presentes-bi-kpis"><div><span>Total em vouchers registrados</span><strong>{moeda(totalPrevisto)}</strong></div><div><span>Vouchers financeiros</span><strong>{financeiros.length}</strong></div><div><span>Experiências</span><strong>{promessas.filter(p=>p.tipo==='experiencia').length}</strong></div></div>
    <Button variant="outline" onClick={()=>void loadGifts()}>Atualizar</Button> <Button variant="outline" onClick={exportarVouchers}>Exportar CSV para Excel</Button>
    <h3>Vouchers registrados</h3><label htmlFor="voucher-busca">Buscar convidada</label><input id="voucher-busca" value={filtroVoucher} onChange={e=>setFiltroVoucher(e.target.value)}/>
    <ul className="presentes-bi-activity">{financeiros.filter(p=>p.convidada.toLowerCase().includes(filtroVoucher.toLowerCase())).map(p=><li key={p.id}><strong>{p.convidada}</strong><span>{p.titulo}</span><small>{p.valor_prometido==null?'Valor livre':moeda(previsto(p))}</small></li>)}</ul>
    <h3>Experiências prometidas</h3><ul>{promessas.filter(p=>p.tipo==='experiencia').map(p=><li key={p.id}><strong>{p.convidada}</strong>: {p.titulo}</li>)}</ul>
    </section></TabsContent>
    </Tabs>
   </section>}
   {notice&&<p className="erro" role="alert">{notice}</p>}
  </div>
 </main>
}
