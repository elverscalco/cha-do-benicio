import { useEffect,useState } from 'react'
import { createPortal } from 'react-dom'
import QRCode from 'qrcode'
import { evento } from './config'

type Props = { nome:string; token:string }

export default function Voucher({nome,token}:Props) {
 const [src,setSrc] = useState('')
 useEffect(()=>{
  let active=true
  setSrc('')
  QRCode.toDataURL(token,{errorCorrectionLevel:'M',width:480,margin:3,color:{dark:'#111111',light:'#ffffff'}})
   .then(url=>{if(active)setSrc(url)}).catch(()=>{if(active)setSrc('')})
  return ()=>{active=false}
 },[token])
 function imprimir(){if(src)window.print()}
 const nomeArquivo='ingresso-benicio-'+nome.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.png'
 return <>
  <div className="voucher-pessoal" id="voucher-pessoal" aria-label="Ingresso individual para o Chá do Benício">
   <p className="voucher-kicker">CONVOCADA PARA O JOGO MAIS ESPECIAL</p>
   <h3>CHÁ DO BENÍCIO</h3>
   <p className="voucher-nome">{nome}</p>
   <p>06 de março de 2027 | 15h</p>
   <p><a href={evento.mapa} target="_blank" rel="noopener noreferrer">Ver local do evento</a></p>
   {src ? <img className="voucher-qr" src={src} alt="QR Code individual para apresentar na entrada" width="240" height="240"/> : <p>Preparando seu QR Code...</p>}
   <p className="voucher-nota">Ingresso individual. Apresente este QR Code na chegada. Não compartilhe.</p>
   <div className="voucher-acoes">
    <button type="button" onClick={imprimir} disabled={!src}>{src?'Salvar ou imprimir ingresso':'Preparando ingresso...'}</button>
    {src && <a className="cta sec" download={nomeArquivo} href={src}>Baixar QR Code</a>}
   </div>
  </div>
  {createPortal(
   <article className="voucher-folha" aria-label={'Ingresso para '+nome}>
    <div className="voucher-folha-faixa"><span/><span/><span/></div>
    <div className="voucher-folha-corpo">
     <p className="voucher-folha-sub">CONVOCADA PARA O JOGO MAIS ESPECIAL</p>
     <h1>CHÁ DO BENÍCIO</h1>
     <p className="voucher-folha-chamada">INGRESSO INDIVIDUAL</p>
     <p className="voucher-folha-nome">{nome}</p>
     <div className="voucher-folha-evento"><div><small>DATA</small><strong>06/03/2027</strong></div><div><small>HORÁRIO</small><strong>15h</strong></div></div>
     {src && <img src={src} className="voucher-folha-qr" alt={'QR Code exclusivo de '+nome} width="260" height="260"/>}
     <p className="voucher-folha-nota">Apresente este QR Code na entrada do Chá do Benício. Cada ingresso permite uma entrada.</p>
     <p className="voucher-folha-rodape">Com carinho, Elver e Ana Maria.</p>
    </div>
   </article>,document.body
  )}
 </>
}
