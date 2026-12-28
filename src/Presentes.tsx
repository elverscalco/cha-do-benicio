import { useEffect, useState } from 'react'
import FotoPresente from './FotoPresente'
import { Card, CardContent } from './components/ui/card'
import { listarIngressos, ingressoSelecionado, selecionarIngresso } from './ingressosLocais'
import { Button } from './components/ui/button'
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogCancel, AlertDialogAction } from './components/ui/alert-dialog'
type Presente={id:string;nome:string;categoria:'item'|'fralda';tamanho:string|null;descricao:string|null;quantidade:number;reservados:number;disponiveis:number}

export default function Presentes() {
 const [items,setItems]=useState<Presente[]>([])
 const [busy,setBusy]=useState<string|null>(null)
 const [notice,setNotice]=useState('')
 const [chosen,setChosen]=useState<string[]>([])
 const [revisao,setRevisao]=useState<{id:string;nome:string}[]>([])
 const [marcados,setMarcados]=useState<string[]>([])
 const [validado,setValidado]=useState(false)
 const [revisando,setRevisando]=useState(false)
 const [erroRevisao,setErroRevisao]=useState('')
 async function validarEscolhas(){setRevisando(true);setErroRevisao('');try{const r=await fetch('/api/presentes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:tokenSelecionado,tipo:'validar_checklist',ids:revisao.map(x=>x.id)})});const d=await r.json();if(!r.ok)throw Error(d.error);setValidado(true)}catch(e){setErroRevisao(e instanceof Error?e.message:'Falha ao validar')}finally{setRevisando(false)}}
 const [customGift,setCustomGift]=useState('')
 const [voucherChoice,setVoucherChoice]=useState('')
 const [pixCopied,setPixCopied]=useState(false)
 const chavePix='06546314924'
 const [experienceChoice,setExperienceChoice]=useState('')
 const sugestoes=['Roupinha para o Benício','Brinquedo educativo','Livro infantil','Kit de higiene','Manta ou cobertor','Outro presente especial']
 const experiencias=['Vou levar o Benício ao Morumbi!','Uma tarde de futebol com o Benício','Primeiro chute a gol comigo','Um passeio especial com o Benício','Dia de brincar e dar muitas risadas','Uma história antes de dormir']
 const valores=['Voucher carinho de R$ 50','Voucher presente de R$ 100','Voucher especial de R$ 150','Voucher torcida de R$ 200','Voucher livre: combinar com a família']
 const [ingressos,setIngressos]=useState(()=>listarIngressos().filter(x=>x.status==='confirmada'&&x.token))
 const [tokenSelecionado,setTokenSelecionado]=useState(()=>ingressoSelecionado()?.token||'')
 useEffect(()=>{let ativo=true;setRevisao([]);setMarcados([]);setValidado(false);if(!tokenSelecionado)return;setRevisando(true);setErroRevisao('');fetch('/api/presentes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:tokenSelecionado,tipo:'checklist'})}).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error);if(ativo){setRevisao(d.escolhas);setValidado(d.validado);setMarcados(d.validado?d.escolhas.map((x:{id:string})=>x.id):[])}}).catch(()=>{if(ativo)setErroRevisao('Não foi possível carregar suas escolhas. Atualize a página.')}).finally(()=>{if(ativo)setRevisando(false)});return()=>{ativo=false}},[tokenSelecionado,chosen])
 async function refresh(){try{const r=await fetch('/api/presentes',{cache:'no-store'});if(!r.ok)throw Error();const d=await r.json();setItems(d.items||[])}catch{setNotice('Não foi possível carregar os presentes.')}}
 useEffect(()=>{void refresh();const timer=window.setInterval(()=>void refresh(),10000);const atualizar=()=>{setIngressos(listarIngressos().filter(x=>x.status==='confirmada'&&x.token));setTokenSelecionado(ingressoSelecionado()?.token||'');setChosen([])};window.addEventListener('benicio-ingressos-atualizados',atualizar);return()=>{window.clearInterval(timer);window.removeEventListener('benicio-ingressos-atualizados',atualizar)}},[])
 async function prometer(tipo:'sugestao'|'experiencia'|'valor',titulo:string){
  const token=ingressoSelecionado()?.token||tokenSelecionado||''
  if(!token){setNotice('Confirme sua presença primeiro para registrar um presente.');return}
  if(titulo.trim().length<2){setNotice('Escolha ou escreva o presente que você deseja oferecer.');return}
  setBusy(tipo);setNotice('Registrando sua escolha...')
  try{
   const r=await fetch('/api/presentes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,tipo,titulo:titulo.trim()})})
   const d=await r.json()
   if(r.ok&&d.status==='reservado'){setChosen(old=>[...old,d.nome||titulo]);if(tipo==='sugestao')setCustomGift('');if(tipo==='experiencia')setExperienceChoice('');if(tipo==='valor')setVoucherChoice('');setNotice('Sua escolha foi registrada com carinho. Obrigada!')}
   else if(d.status==='ja_reservado'){setNotice('Esta escolha já foi registrada. Você pode escolher outra.')}
   else if(d.status==='convite_invalido')setNotice('Confirme primeiro a presença para escolher.')
   else setNotice(d.error||('Não foi possível salvar a escolha. Código '+r.status))
  }catch{setNotice('Falha de conexão. Tente novamente.')}finally{setBusy(null)}
 }
 async function reservar(id:string) {
  const token=tokenSelecionado||ingressoSelecionado()?.token||''
  if(!token){setNotice('Confirme sua presença primeiro para escolher o presente.');document.getElementById('confirmar')?.scrollIntoView({behavior:'smooth'});return}
  setBusy(id);setNotice('')
  try {
   const response=await fetch('/api/presentes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,presenteId:id})})
   const data=await response.json()
   if(data.status==='reservado'){setItems(old=>old.map(p=>p.id===id?{...p,reservados:p.reservados+1,disponiveis:Math.max(0,p.disponiveis-1)}:p));setChosen(old=>[...old,data.nome||'Presente']);setNotice('Presente reservado com sucesso. Obrigada pelo carinho!')}
   else if(data.status==='ja_reservado'){setNotice('Você já reservou este item. Escolha outro.')}
   else if(data.status==='esgotado'){setNotice('Esse presente acabou de ser reservado. Escolha outro disponível.')}
   else if(data.status==='convite_invalido'){setNotice('Seu ingresso não está válido para reservar. Confirme sua presença.')}
   else setNotice(data.error||'Não foi possível reservar.')
   await refresh()
  }catch{setNotice('Erro de conexão. Tente novamente.')}finally{setBusy(null)}
 }
 const fraldas=items.filter(x=>x.categoria==='fralda')
 const outros=items.filter(x=>x.categoria==='item')
 return <section className="presentes-escolha band" id="presentes">
  <div className="miolo"><p className="pre">LISTA DE PRESENTES</p><h2>Escolha seu presente para o Benício</h2>
   <p className="sub">Cada convidada pode escolher vários presentes, experiências e vouchers. A reserva é registrada na hora, evitando presentes repetidos. Fraldas têm cotas separadas por tamanho.</p>
   {ingressos.length>1 && <div className="presente-convidada"><label htmlFor="presente-convidada">Qual convidada vai escolher o presente?</label><select id="presente-convidada" value={tokenSelecionado} onChange={e=>{selecionarIngresso(e.target.value);setTokenSelecionado(e.target.value);setChosen([]);setNotice('')}}>{ingressos.map((x,i)=><option key={(x.token||'')+i} value={x.token||''}>{x.nome}</option>)}</select><p className="nota">Cada escolha fica registrada no ingresso individual da convidada selecionada.</p></div>}
   {notice&&<p role="status" className="nota">{notice}</p>}

   <p className="nota presente-foto-nota">As fotos são referências ilustrativas. Modelos, cores e embalagens podem variar, respeitando as preferências da família.</p>
   {fraldas.length>0&&<h3>Fraldas | Pampers Premium Care</h3>}
   {fraldas.length===0?null:<div className="presentes-grid">{fraldas.map(p=><Card key={p.id} className="presente-card"><CardContent><FotoPresente nome={p.nome} categoria={p.categoria} tamanho={p.tamanho}/><span className="presente-tipo">Pampers Premium Care</span><h4>Tamanho {p.tamanho}</h4><p>{p.descricao||'Pacote de fraldas Pampers Premium Care'}</p><small>{p.disponiveis>0? p.disponiveis+' disponível(is)':'Esgotado'}</small><AlertDialog><AlertDialogTrigger asChild><Button disabled={p.disponiveis===0||busy!==null}>{p.disponiveis>0?'Escolher tamanho':'Esgotado'}</Button></AlertDialogTrigger><AlertDialogContent><AlertDialogTitle>Reservar Pampers Premium Care tamanho {p.tamanho}?</AlertDialogTitle><AlertDialogDescription>Você pode escolher outros presentes após esta reserva. Depois de confirmar, essa escolha ficará registrada para a família.</AlertDialogDescription><div className="spfc-dialog-actions"><AlertDialogCancel asChild><Button variant="outline">Voltar</Button></AlertDialogCancel><AlertDialogAction asChild><Button onClick={()=>void reservar(p.id)}>Confirmar reserva</Button></AlertDialogAction></div></AlertDialogContent></AlertDialog></CardContent></Card>)}</div>}
   <h3>Presentes sugeridos pela família</h3><p className="nota">Cada item pode ser reservado uma única vez. Após a reserva, ficará indisponível para as demais convidadas.</p>
   {outros.length===0?<p className="nota">A família ainda está cadastrando os presentes.</p>:<div className="presentes-grid">{outros.map(p=><Card key={p.id} className="presente-card"><CardContent><FotoPresente nome={p.nome} categoria={p.categoria} tamanho={p.tamanho}/><span className="presente-tipo">Presente</span><h4>{p.nome}{outros.filter(x=>x.nome===p.nome).length>1?' · Unidade '+(outros.filter(x=>x.nome===p.nome).findIndex(x=>x.id===p.id)+1):''}</h4><p>{p.descricao||'Um mimo para o Benício'}</p><small>{p.disponiveis>0?'Disponível':'Reservado'}</small><AlertDialog><AlertDialogTrigger asChild><Button disabled={p.disponiveis===0||busy!==null}>{p.disponiveis>0?'Quero presentear':'Indisponível'}</Button></AlertDialogTrigger><AlertDialogContent><AlertDialogTitle>Confirmar presente: {p.nome}?</AlertDialogTitle><AlertDialogDescription>Esta escolha será vinculada ao seu ingresso. O presente ficará indisponível para outras convidadas.</AlertDialogDescription><div className="spfc-dialog-actions"><AlertDialogCancel asChild><Button variant="outline">Voltar</Button></AlertDialogCancel><AlertDialogAction asChild><Button onClick={()=>void reservar(p.id)}>Confirmar reserva</Button></AlertDialogAction></div></AlertDialogContent></AlertDialog></CardContent></Card>)}</div>}
   <div className="presentes-opcoes-abertas">
    <div className="presentes-extra-card">
     <span className="presente-tipo">SUGIRA SEU PRESENTE</span>
     <h3>Prefere escolher algo diferente?</h3>
     <p>Tem uma ideia carinhosa para o nosso camisa 10? Selecione uma sugestão ou escreva o que pretende dar.</p>
     <div className="sugestoes-fotos" role="group" aria-label="Sugestões de presente">
      {sugestoes.map(t=><button className="sugestao-foto-opcao" key={t} type="button" aria-pressed={customGift===t} onClick={()=>setCustomGift(t)}><FotoPresente nome={t} vincularFonte={false}/><span>{t}</span></button>)}
     </div>
     <label htmlFor="presente-livre">O que você deseja presentear?</label>
     <input id="presente-livre" type="text" maxLength={120} value={customGift} onChange={e=>setCustomGift(e.target.value)} placeholder="Escreva seu presente aqui"/>
     <Button disabled={busy!==null||customGift.trim().length<2} onClick={()=>void prometer('sugestao',customGift)}>Registrar meu presente</Button>
    </div>
    <div className="presentes-extra-card">
     <span className="presente-tipo">VOUCHERS DE EXPERIÊNCIA E VALOR</span>
     <h3>Um carinho para o futuro craque</h3>
     <div style={{display:"flex",flexDirection:"column",gap:8}}><h4>Vale experiência (opcional)</h4>
     
     <p>Escolha uma promessa divertida para o Benício. Este voucher é simbólico e não exige pagamento.</p>
     <label htmlFor="experiencia-opcao">Escolha sua aventura</label>
     <select id="experiencia-opcao" value={experienceChoice} onChange={e=>setExperienceChoice(e.target.value)}><option value="">Selecione uma experiência</option>{experiencias.map(t=><option key={t} value={t}>{t}</option>)}</select>
     <Button type="button" disabled={busy!==null||!experienceChoice} onClick={()=>void prometer('experiencia',experienceChoice)}>{busy==='experiencia'?'Registrando...':'Prometer essa experiência'}</Button>{notice&&<p role="status" aria-live="polite">{notice}</p>}
     </div><div style={{display:"flex",flexDirection:"column",gap:8,marginTop:20}}><h4>Voucher de valor (independente da experiência)</h4>
     <p>Se quiser, você pode presentear o Benício via Pix. Escolha um valor sugerido e faça a transferência diretamente no aplicativo do seu banco. O registro do voucher não confirma o pagamento.</p>
     <label htmlFor="valor-opcao">Valor que gostaria de oferecer</label>
     <select id="valor-opcao" value={voucherChoice} onChange={e=>setVoucherChoice(e.target.value)}><option value="">Escolha um voucher</option>{valores.map(v=><option key={v} value={v}>{v}</option>)}</select>
     <div className="voucher-pix"><span>Chave Pix CPF</span><strong>{chavePix}</strong><Button variant="outline" type="button" onClick={()=>{void navigator.clipboard.writeText(chavePix).then(()=>setPixCopied(true)).catch(()=>setNotice('Copie manualmente a chave Pix exibida.'))}}>{pixCopied?'Chave copiada!':'Copiar chave Pix'}</Button><small>Antes de transferir, confira o nome do destinatário no aplicativo do banco. O pagamento não é processado nem verificado pelo convite.</small></div>
     <Button type="button" disabled={busy!==null||!voucherChoice} onClick={()=>void prometer('valor',voucherChoice)}>{busy==='valor'?'Registrando...':'Registrar voucher financeiro'}</Button>{notice&&<p role="status" aria-live="polite" style={{padding:12,border:'1px solid currentColor',borderRadius:8}}>{notice}</p>}</div>
    </div>
   </div>
   {tokenSelecionado&&<div className="presentes-extra-card" style={{marginTop:24,border:'1px solid #c8102e'}}><h3>Tudo pronto para o nosso camisa 10? ❤️</h3><p>Confira os mimos escolhidos para o Benício e marque cada item que você realmente pretende oferecer. Presentear é opcional.</p>{revisando&&<p>Carregando revisão...</p>}{erroRevisao&&<p role="alert">{erroRevisao}</p>}{revisao.length===0&&!revisando&&<p>Nenhum presente escolhido ainda.</p>}{revisao.map(x=><label key={x.id} style={{display:'flex',alignItems:'center',gap:10}}><input type="checkbox" checked={marcados.includes(x.id)} disabled={validado||revisando} onChange={e=>setMarcados(old=>e.target.checked?[...old,x.id]:old.filter(id=>id!==x.id))}/>{x.nome}</label>)}{revisao.length>0&&<><p>{marcados.length} de {revisao.length} escolhas revisadas</p><Button type="button" disabled={validado||revisando||busy!==null||marcados.length!==revisao.length} onClick={()=>void validarEscolhas()}>{validado?'Escolhas confirmadas ✓':'Confirmar minhas escolhas'}</Button><p className="nota">A revisão não confirma pagamento Pix. Para corrigir uma escolha registrada, fale com a mamãe pelo <a href="https://wa.me/5545999051784">WhatsApp</a>.</p></>}</div>}
  </div>
 </section>
}
