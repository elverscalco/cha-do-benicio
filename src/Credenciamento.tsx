import {useEffect,useRef,useState,type FormEvent} from 'react'
type Scan = { status:'validado'|'utilizado'|'invalido'; nome?:string; checkedInAt?:string }
type Detector = { detect:(source:HTMLVideoElement)=>Promise<Array<{rawValue:string}>> }
export default function Credenciamento(){
 const [logged,setLogged]=useState(false),[password,setPassword]=useState(''),[token,setToken]=useState('')
 const [msg,setMsg]=useState(''),[scan,setScan]=useState<Scan|null>(null),[camera,setCamera]=useState(false)
 const video=useRef<HTMLVideoElement>(null)
 useEffect(()=>{fetch('/api/admin-session').then(r=>r.json()).then(v=>setLogged(Boolean(v.authenticated))).catch(()=>{})},[])
 useEffect(()=>{
  if(!logged||!camera)return
  let stopped=false,stream:MediaStream|null=null,timer:number|undefined,processing=false
  const DetectorClass=(window as unknown as {BarcodeDetector?:new(options:{formats:string[]})=>Detector}).BarcodeDetector
  if(!DetectorClass){setMsg('Leitura pela câmera indisponível neste navegador. Use o código manual.');setCamera(false);return}
  const detector=new DetectorClass({formats:['qr_code']})
  navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}}).then(s=>{
   if(stopped){s.getTracks().forEach(t=>t.stop());return}
   stream=s
   if(video.current){video.current.srcObject=s;void video.current.play()}
   timer=window.setInterval(async()=>{
    if(processing||!video.current||video.current.readyState<2)return
    processing=true
    try{const codes=await detector.detect(video.current);if(codes.length && /^[0-9a-f]{64}$/.test(codes[0].rawValue)){setToken(codes[0].rawValue);setCamera(false)}}finally{processing=false}
   },900)
  }).catch(()=>{setMsg('Sem acesso à câmera. Use o código manual.');setCamera(false)})
  return ()=>{stopped=true;if(timer)clearInterval(timer);stream?.getTracks().forEach(t=>t.stop())}
 },[camera,logged])
 async function login(e:FormEvent){e.preventDefault();setMsg('')
  const res=await fetch('/api/admin-session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password}),credentials:'same-origin'})
  if(res.ok){setLogged(true);setPassword('')}else setMsg((await res.json()).error||'Falha na autenticação')
 }
 async function verificar(e:FormEvent){e.preventDefault();setMsg('');setScan(null)
  const res=await fetch('/api/checkin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:token.trim().toLowerCase()}),credentials:'same-origin'})
  const data=await res.json()
  if(!res.ok){setMsg(data.error||'Não foi possível validar');if(res.status===401)setLogged(false);return}
  setScan(data)
 }
 async function sair(){await fetch('/api/admin-session',{method:'DELETE'});setLogged(false);setScan(null);setToken('');setCamera(false)}
 return <section className="band credenciamento"><div className="miolo">
  <h2>Credenciamento do Chá do Benício</h2>
  <p className="sub">Acesso exclusivo à organização. Cada QR Code só permite um check-in.</p>
  {!logged?<form className="cred-form" onSubmit={login}>
   <label htmlFor="admin-password">Senha da organização</label>
   <input id="admin-password" type="password" minLength={16} value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password"/>
   <button type="submit">Entrar no credenciamento</button>
  </form>:<div className="cred-form">
   <button type="button" className="sec" onClick={sair}>Sair</button>
   <button type="button" onClick={()=>setCamera(v=>!v)}>{camera?'Parar câmera':'Ler QR Code com câmera'}</button>
   {camera&&<video ref={video} playsInline muted style={{width:'100%',maxWidth:360}} aria-label="Leitor de QR Code"/>}
   <form onSubmit={verificar}>
    <label htmlFor="qr-token">Código do ingresso</label>
    <input id="qr-token" value={token} onChange={e=>setToken(e.target.value)} pattern="[0-9a-fA-F]{64}" maxLength={64} required autoComplete="off" placeholder="Código de 64 caracteres"/>
    <button type="submit">Validar entrada</button>
   </form>
   {scan&&<div role="status" className="cred-result">
    <h3>{scan.status==='validado'?'Entrada autorizada':scan.status==='utilizado'?'Ingresso já utilizado':'Ingresso inválido'}</h3>
    {scan.nome&&<p>{scan.nome}</p>}
    {scan.checkedInAt&&<p>{new Date(scan.checkedInAt).toLocaleString('pt-BR')}</p>}
   </div>}
  </div>}
  {msg&&<p role="alert">{msg}</p>}
 </div></section>
}
