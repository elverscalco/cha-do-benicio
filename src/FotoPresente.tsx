import { useState } from 'react'
import { fotoPresente } from './presentesFotos'

type Props = { nome: string; categoria?: 'item'|'fralda'; tamanho?: string|null; vincularFonte?: boolean }

export default function FotoPresente({nome,categoria,tamanho,vincularFonte=true}:Props){
  const foto = fotoPresente(nome,categoria,tamanho)
  const [falha,setFalha] = useState<string|null>(null)
  if(!foto || falha===foto.src){
    return <div className="presente-foto presente-foto-pendente" role="img" aria-label={`Foto de ${nome} a caminho`}><span aria-hidden="true">🎁</span><small>Foto a caminho</small></div>
  }
  const descricao = categoria==='fralda' ? `Foto de referência de fraldas Pampers Premium Care tamanho ${tamanho||''}` : `Foto de referência: ${nome}`
  const imagem=<img src={foto.src} alt={descricao} loading="lazy" decoding="async" width={640} height={640} onError={()=>setFalha(foto.src)}/>
  return vincularFonte
    ? <a className="presente-foto" href={foto.fonte} target="_blank" rel="noopener noreferrer" title="Abrir a fonte da imagem de referência" aria-label={`${descricao}; abrir fonte em outra aba`}>{imagem}</a>
    : <div className="presente-foto">{imagem}</div>
}
