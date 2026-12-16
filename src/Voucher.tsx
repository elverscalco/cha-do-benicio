import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { evento } from './config'
type Props = { nome:string; token:string }

export default function Voucher({nome,token}:Props) {
 const [src,setSrc] = useState('')
 const [erro,setErro]=useState('')
 useEffect(()=>{
  let active=true
  setSrc('')
  QRCode.toDataURL(token,{errorCorrectionLevel:'M',width:480,margin:3,color:{dark:'#111111',light:'#ffffff'}}).then(url=>{if(active)setSrc(url)}).catch(()=>{if(active)setErro('Não foi possível preparar o QR Code.')})
  return ()=>{active=false}
 },[token])

 async function prepararImagem():Promise<string> {
  if(!src)throw new Error('O QR Code ainda está sendo preparado.')
  const canvas=document.createElement('canvas')
  canvas.width=900;canvas.height=1300
  const ctx=canvas.getContext('2d')
  if(!ctx)throw new Error('Não foi possível gerar a imagem do ingresso.')
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,900,1300)
  ctx.fillStyle='#e0001a';ctx.fillRect(0,0,300,23)
  ctx.fillStyle='#151519';ctx.fillRect(300,0,300,23)
  ctx.fillStyle='#d4d4d9';ctx.fillRect(600,0,300,23)
  ctx.fillStyle='#161619';ctx.fillRect(40,75,820,140)
  ctx.fillStyle='#ffffff';ctx.font='bold 25px Arial, sans-serif';ctx.textAlign='center';ctx.fillText('CONVOCAÇÃO ESPECIAL',450,120)
  ctx.font='bold 53px Arial, sans-serif';ctx.fillText('CHÁ DO BENÍCIO',450,183)
  ctx.fillStyle='#e0001a';ctx.font='bold 26px Arial, sans-serif';ctx.fillText('INGRESSO INDIVIDUAL',450,273)
  let fontSize=66
  do{ctx.font='bold '+fontSize+'px Arial, sans-serif';fontSize-=2}while(ctx.measureText(nome).width>770&&fontSize>25)
  ctx.fillStyle='#121216';ctx.fillText(nome,450,360,790)
  ctx.strokeStyle='#d1d1d6';ctx.setLineDash([12,12]);ctx.beginPath();ctx.moveTo(75,407);ctx.lineTo(825,407);ctx.stroke();ctx.setLineDash([])
  ctx.fillStyle='#323238';ctx.font='bold 31px Arial, sans-serif';ctx.fillText('06 DE MARÇO DE 2027',450,469)
  ctx.fillText('SÁBADO  |  15H',450,513)
  const img=new Image()
  img.src=src
  await img.decode()
  ctx.drawImage(img,205,570,490,490)
  ctx.fillStyle='#151519';ctx.font='bold 27px Arial, sans-serif';ctx.fillText('APRESENTE ESTE QR CODE NA ENTRADA',450,1130)
  ctx.font='22px Arial, sans-serif';ctx.fillText('Este ingresso é pessoal e permite uma única entrada.',450,1177)
  ctx.fillStyle='#e0001a';ctx.fillRect(0,1255,900,16)
  return canvas.toDataURL('image/png')
 }

 async function baixar(){
  setErro('')
  try{
   const img=await prepararImagem()
   const link=document.createElement('a')
   const slug=nome.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,48)
   link.download='ingresso-benicio-'+(slug||'convidada')+'.png'
   link.href=img;document.body.appendChild(link);link.click();link.remove()
  }catch(e){setErro(e instanceof Error?e.message:'Erro ao salvar ingresso.')}
 }

 async function imprimir(){
  setErro('')
  // Impressão isolada: não imprime as seções do convite, mesmo no celular.
  const janela=window.open('','_blank')
  if(!janela){setErro('Permita abrir a janela de impressão ou use Baixar ingresso personalizado.');return}
  try{
   const img=await prepararImagem()
   janela.document.open()
   janela.document.write('<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Ingresso do Chá do Benício</title><style>@page{size:A4 portrait;margin:10mm}html,body{margin:0;padding:0;background:#fff}body{display:flex;align-items:center;justify-content:center;min-height:100vh}img{display:block;width:auto;max-width:100%;max-height:267mm;object-fit:contain;break-inside:avoid}@media print{body{min-height:0}img{max-height:267mm}}</style></head><body><img id="ingresso" alt="Ingresso personalizado" src="'+img+'"></body></html>')
   janela.document.close()
   const foto=janela.document.getElementById('ingresso') as HTMLImageElement
   const chamarImpressao=()=>{janela.focus();janela.print()}
   if(foto.complete)chamarImpressao();else foto.onload=chamarImpressao
  }catch(e){janela.close();setErro(e instanceof Error?e.message:'Erro ao imprimir ingresso.')}
 }

 return <div className="voucher-pessoal" id="voucher-pessoal" aria-label="Ingresso individual para o Chá do Benício">
  <p className="voucher-kicker">CONVOCADA PARA O JOGO MAIS ESPECIAL</p>
  <h3>CHÁ DO BENÍCIO</h3>
  <p className="voucher-nome">{nome}</p>
  <p>06 de março de 2027 | 15h</p>
  <p><a href={evento.mapa} target="_blank" rel="noopener noreferrer">Ver local do evento</a></p>
  {src ? <img className="voucher-qr" src={src} alt="QR Code individual para apresentar na entrada" width="240" height="240"/> : <p>Preparando seu QR Code...</p>}
  <p className="voucher-nota">Ingresso individual. Apresente este QR Code na chegada. Não compartilhe.</p>
  <div className="voucher-acoes">
   <button type="button" disabled={!src} onClick={()=>void baixar()}>Baixar ingresso personalizado</button>
   <button type="button" className="sec" disabled={!src} onClick={()=>void imprimir()}>Imprimir ou salvar em PDF</button>
  </div>
  {erro&&<p className="erro" role="alert">{erro}</p>}
 </div>
}
