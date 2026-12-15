import { useEffect, useState } from 'react'
import { Card, CardContent } from './components/ui/card'
import { Button } from './components/ui/button'
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogCancel, AlertDialogAction } from './components/ui/alert-dialog'
type Presente={id:string;nome:string;categoria:'item'|'fralda';tamanho:string|null;descricao:string|null;quantidade:number;reservados:number;disponiveis:number}
const STORAGE='cha-benicio-confirmado-v2'
export default function Presentes() {
 const [items,setItems]=useState<Presente[]>([])
 const [busy,setBusy]=useState<string|null>(null)
 const [notice,setNotice]=useState('')
 const [chosen,setChosen]=useState('')
 function refresh(){void fetch('/api/presentes',{cache:'no-store'}).then(r=>r.json()).then(d=>setItems(d.items||[])).catch(()=>setNotice('Não foi possível carregar os presentes.'))}
 useEffect(()=>{refresh()},[])
 async function reservar(id:string) {
  let token=''
  try{token=JSON.parse(localStorage.getItem(STORAGE)||'{}').token||''}catch{/* sem confirmação */}
  if(!token){setNotice('Confirme sua presença primeiro para escolher o presente.');document.getElementById('confirmar')?.scrollIntoView({behavior:'smooth'});return}
  setBusy(id);setNotice('')
  try {
   const response=await fetch('/api/presentes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,presenteId:id})})
   const data=await response.json()
   if(data.status==='reservado'){setChosen(data.nome||'Presente');setNotice('Presente reservado com sucesso. Obrigada pelo carinho!')}
   else if(data.status==='ja_reservado'){setChosen(data.nome||'');setNotice('Seu convite já possui uma escolha registrada.')}
   else if(data.status==='esgotado'){setNotice('Esse presente acabou de ser reservado. Escolha outro disponível.')}
   else if(data.status==='convite_invalido'){setNotice('Seu ingresso não está válido para reservar. Confirme sua presença.')}
   else setNotice(data.error||'Não foi possível reservar.')
   refresh()
  }catch{setNotice('Erro de conexão. Tente novamente.')}finally{setBusy(null)}
 }
 const fraldas=items.filter(x=>x.categoria==='fralda')
 const outros=items.filter(x=>x.categoria==='item')
 return <section className="presentes-escolha band" id="presentes">
  <div className="miolo"><p className="pre">LISTA DE PRESENTES</p><h2>Escolha seu presente para o Benício</h2>
   <p className="sub">Cada convidada pode escolher um presente. A reserva é registrada na hora, evitando presentes repetidos. Fraldas têm cotas separadas por tamanho.</p>
   {notice&&<p role="status" className="nota">{notice}</p>}
   {chosen&&<p className="nota">Sua escolha: <strong>{chosen}</strong></p>}
   <h3>Fraldas | Pampers Premium Care</h3>
   {fraldas.length===0?<p className="nota">Os tamanhos serão disponibilizados em breve pela família.</p>:<div className="presentes-grid">{fraldas.map(p=><Card key={p.id} className="presente-card"><CardContent><span className="presente-tipo">Pampers Premium Care</span><h4>Tamanho {p.tamanho}</h4><p>{p.descricao||'Pacote de fraldas Pampers Premium Care'}</p><small>{p.disponiveis>0? p.disponiveis+' disponível(is)':'Esgotado'}</small><AlertDialog><AlertDialogTrigger asChild><Button disabled={p.disponiveis===0||busy!==null||!!chosen}>{p.disponiveis>0?'Escolher tamanho':'Esgotado'}</Button></AlertDialogTrigger><AlertDialogContent><AlertDialogTitle>Reservar Pampers Premium Care tamanho {p.tamanho}?</AlertDialogTitle><AlertDialogDescription>Seu ingresso poderá reservar apenas um presente. Depois de confirmar, essa escolha ficará registrada para a família.</AlertDialogDescription><div className="spfc-dialog-actions"><AlertDialogCancel asChild><Button variant="outline">Voltar</Button></AlertDialogCancel><AlertDialogAction asChild><Button onClick={()=>void reservar(p.id)}>Confirmar reserva</Button></AlertDialogAction></div></AlertDialogContent></AlertDialog></CardContent></Card>)}</div>}
   <h3>Outros presentes</h3>
   {outros.length===0?<p className="nota">A família ainda está cadastrando os presentes.</p>:<div className="presentes-grid">{outros.map(p=><Card key={p.id} className="presente-card"><CardContent><span className="presente-tipo">Presente</span><h4>{p.nome}</h4><p>{p.descricao||'Um mimo para o Benício'}</p><small>{p.disponiveis>0?'Disponível':'Reservado'}</small><AlertDialog><AlertDialogTrigger asChild><Button disabled={p.disponiveis===0||busy!==null||!!chosen}>{p.disponiveis>0?'Quero presentear':'Indisponível'}</Button></AlertDialogTrigger><AlertDialogContent><AlertDialogTitle>Confirmar presente: {p.nome}?</AlertDialogTitle><AlertDialogDescription>Esta escolha será vinculada ao seu ingresso. O presente ficará indisponível para outras convidadas.</AlertDialogDescription><div className="spfc-dialog-actions"><AlertDialogCancel asChild><Button variant="outline">Voltar</Button></AlertDialogCancel><AlertDialogAction asChild><Button onClick={()=>void reservar(p.id)}>Confirmar reserva</Button></AlertDialogAction></div></AlertDialogContent></AlertDialog></CardContent></Card>)}</div>}
  </div>
 </section>
}
