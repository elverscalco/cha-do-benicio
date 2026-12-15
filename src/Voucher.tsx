import { useEffect,useState } from 'react'
import QRCode from 'qrcode'
import { evento } from './config'
type Props = { nome:string; token:string }
export default function Voucher({nome,token}:Props) {
 const [src,setSrc] = useState('')
 useEffect(()=>{
  let active=true
  QRCode.toDataURL(token,{errorCorrectionLevel:'M',width:480,margin:3,color:{dark:'#111111',light:'#ffffff'}}).then(url=>{if(active)setSrc(url)}).catch(()=>setSrc(''))
  return ()=>{active=false}
 },[token])
 function imprimir(){window.print()}
 return <div className="voucher-pessoal" id="voucher-pessoal" aria-label="Ingresso individual para o Chá do Benício">
  <p className="voucher-kicker">CONVOCADA PARA O JOGO MAIS ESPECIAL</p>
  <h3>CHÁ DO BENÍCIO</h3>
  <p className="voucher-nome">{nome}</p>
  <p>06 de março de 2027 | 15h</p>
  <p><a href={evento.mapa} target="_blank" rel="noopener noreferrer">Ver local do evento</a></p>
  {src ? <img className="voucher-qr" src={src} alt="QR Code individual para apresentar na entrada" width="240" height="240"/> : <p>Preparando seu QR Code...</p>}
  <p className="voucher-nota">Ingresso individual. Apresente este QR Code na chegada. Não compartilhe.</p>
  <div className="voucher-acoes">
   <button type="button" onClick={imprimir}>Salvar ou imprimir ingresso</button>
   {src && <a className="cta sec" download="cha-do-benicio-qr.png" href={src}>Baixar QR Code</a>}
  </div>
 </div>
}
