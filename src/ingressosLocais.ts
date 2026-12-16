export type IngressoLocal = { nome:string; token:string|null; status:'confirmada'|'recusada' }
const KEY='cha-benicio-ingressos-v1'
const LEGACY='cha-benicio-confirmado-v2'
const SELECT='cha-benicio-ingresso-selecionado-v1'
export function listarIngressos():IngressoLocal[]{
 try{
  const stored=JSON.parse(localStorage.getItem(KEY)||'[]')
  const lista:Array<IngressoLocal>=Array.isArray(stored)?stored.filter(x=>x&&typeof x.nome==='string'&&(x.token===null||typeof x.token==='string')):[]
  const antigo=JSON.parse(localStorage.getItem(LEGACY)||'null')
  if(antigo&&typeof antigo.nome==='string'&&!lista.some(x=>x.token&&x.token===antigo.token)){
   lista.unshift({nome:antigo.nome,token:typeof antigo.token==='string'?antigo.token:null,status:antigo.status==='recusada'?'recusada':'confirmada'})
  }
  return lista
 }catch{return []}
}
export function salvarIngresso(item:IngressoLocal){
 try{
  const lista=listarIngressos()
  const nova=[...lista,item]
  localStorage.setItem(KEY,JSON.stringify(nova))
  localStorage.setItem(SELECT,item.token||'')
  localStorage.setItem(LEGACY,JSON.stringify(item))
  window.dispatchEvent(new Event('benicio-ingressos-atualizados'))
 }catch{/* armazenamento pode estar indisponível */}
}
export function selecionarIngresso(token:string){
 try{
  const item=listarIngressos().find(x=>x.token===token&&x.status==='confirmada')
  if(!item)return
  localStorage.setItem(SELECT,token)
  localStorage.setItem(LEGACY,JSON.stringify(item))
  window.dispatchEvent(new Event('benicio-ingressos-atualizados'))
 }catch{/* sem armazenamento */}
}
export function ingressoSelecionado():IngressoLocal|null{
 const lista=listarIngressos().filter(x=>x.status==='confirmada'&&x.token)
 try{const sel=localStorage.getItem(SELECT);return lista.find(x=>x.token===sel)||lista[lista.length-1]||null}catch{return lista[lista.length-1]||null}
}
