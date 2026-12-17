import { useState, type FormEvent } from 'react'
import { siteOficial } from './config'
import Confete from './Confete'
import Voucher from './Voucher'
import { listarIngressos, salvarIngresso, selecionarIngresso, ingressoSelecionado } from './ingressosLocais'

type Estado = 'livre' | 'enviando' | 'ok' | 'erro'

export default function Confirmacao() {
  const [erro,setErro]=useState('')
  const [vai, setVai] = useState(true)
  const [ingressos,setIngressos]=useState(listarIngressos)
  const [atual,setAtual]=useState(()=>ingressoSelecionado()?.token||'')
  const [estado,setEstado]=useState<Estado>(()=>ingressoSelecionado()?'ok':'livre')
  const [quem,setQuem]=useState(()=>ingressoSelecionado()?.nome||'')
  const [voucher,setVoucher]=useState<string|null>(()=>ingressoSelecionado()?.token||null)
  const [confirmada,setConfirmada]=useState(true)
  function mostrarIngresso(token:string){
    const ticket=ingressos.find(x=>x.token===token&&x.status==='confirmada')
    if(!ticket)return
    selecionarIngresso(token);setAtual(token);setQuem(ticket.nome);setVoucher(token);setConfirmada(true);setEstado('ok')
  }
  function novaConfirmacao(){setVai(true);setEstado('livre')}


  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    if (f.get('site')) return // campo isca para robôs
    const nome = String(f.get('nome') ?? '').trim()
    const whatsapp = String(f.get('whatsapp') ?? '').replace(/\D/g,'')
    const consentimento = f.get('consentimento') === 'on'
    const pessoas = 1
    const recado = String(f.get('recado') ?? '').trim() || null
    setEstado('enviando')
    try {
      const r = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, pessoas, vai, recado, whatsapp, consentimento, site: '' }),
      })
      const result = await r.json()
      if (!r.ok) throw new Error(result.error || String(r.status))
      const novo={nome,token:result.token||null,status:result.status==='recusada'?'recusada' as const:'confirmada' as const}
      salvarIngresso(novo)
      setIngressos(listarIngressos())
      setAtual(result.token||'')
      setQuem(nome)
      setVoucher(result.token)
      setConfirmada(vai)
      setEstado('ok')
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Falha de conexão')
      setEstado('erro')
    }
  }

  if (estado === 'ok') {
    return (
      <div className="ok">
        <Confete n={28} classe="estouro" />
        <svg className="gol" viewBox="0 0 320 150" aria-hidden="true">
          <defs>
            <pattern id="rede" width="12" height="12" patternUnits="userSpaceOnUse">
              <path d="M0 0L12 12M12 0L0 12" stroke="#fff" strokeOpacity=".35" strokeWidth="1.2" />
            </pattern>
          </defs>
          <rect x="110" y="20" width="190" height="110" fill="url(#rede)" />
          <path d="M110 130V20H300V130" fill="none" stroke="#fff" strokeWidth="7" strokeLinejoin="round" />
          <line x1="0" y1="132" x2="320" y2="132" stroke="#fff" strokeOpacity=".5" strokeWidth="3" />
          <g className="bola">
            <circle r="17" fill="#fff" />
            <path d="M0-7l7 5-3 8h-8l-3-8z" fill="#0b0b0d" />
            <path d="M0-17v10M7-2l9-4M4 6l6 9M-4 6l-6 9M-7-2l-9-4" stroke="#0b0b0d" strokeWidth="2" />
          </g>
        </svg>
        <p className="gooool">{confirmada ? "GOOOL!" : "Obrigada!"}</p>
        <p className="ok-t">{confirmada ? "Presença confirmada" : "Resposta registrada"}{quem ? `, ${quem}` : ""}!</p>
        <p>A família do Benício já recebeu sua resposta. Que alegria ter você nessa história!</p>
        {confirmada && <div className="nota" style={{border:'1px solid #c8102e',borderRadius:12,padding:14,margin:'12px 0'}}><strong>Um recadinho da mamãe do Benício ❤️</strong><p>Estamos preparando cada detalhe desse dia com muito amor! As confirmações, os lembretes e todas as novidades do nosso chá serão enviados pelo WhatsApp da mamãe, Ana Maria. Salve meu número para não perder nenhum recadinho. Mal podemos esperar para celebrar esse momento com você!</p><a href="https://wa.me/5545999051784" target="_blank" rel="noopener noreferrer">WhatsApp da mamãe: (45) 99905-1784</a></div>}
        {confirmada && <a className="cta convite-proximo" href="#presentes">Agora, escolha um presente para o Benício</a>}
        {voucher && <Voucher nome={quem} token={voucher} />}
        {ingressos.filter(x=>x.token&&x.status==='confirmada').length>1 && <div className="ingressos-familia">
          <h3>Ingressos salvos neste celular</h3>
          <p>Escolha o nome para mostrar o QR Code individual de cada convidada.</p>
          <div className="ingressos-familia-lista">{ingressos.filter(x=>x.token&&x.status==='confirmada').map((x,i)=><button className={atual===x.token?'ingresso-pessoa ativo':'ingresso-pessoa'} type="button" key={(x.token||'')+i} onClick={()=>mostrarIngresso(x.token!)}>{x.nome}{atual===x.token?' ✓':''}</button>)}</div>
        </div>}
        <button type="button" className="sec" onClick={novaConfirmacao}>
          Confirmar a presença de outra pessoa
        </button>
      </div>
    )
  }

  return (
    <form className="form" onSubmit={enviar}>
      <p className="nota">Confirme sua presença até 28 de janeiro de 2027.</p>
      <label htmlFor="nome">Nome da convidada</label>
      <input id="nome" name="nome" required minLength={2} maxLength={80} autoComplete="name" placeholder="Nome e sobrenome" />

      <label htmlFor="whatsapp">WhatsApp com DDD</label>
      <input id="whatsapp" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" required maxLength={22} placeholder="(45) 99999-9999" />
      <label><input type="checkbox" name="consentimento" /> Autorizo a família a enviar a confirmação e os lembretes do Chá do Benício pelo WhatsApp. Posso pedir a interrupção das mensagens a qualquer momento.</label>
      <div className="nota" style={{border:'1px solid #c8102e',borderRadius:12,padding:14,margin:'12px 0'}}><strong>Um recadinho da mamãe do Benício ❤️</strong><p>Estamos preparando cada detalhe desse dia com muito amor! As confirmações, os lembretes e todas as novidades do nosso chá serão enviados pelo WhatsApp da mamãe, Ana Maria. Salve meu número para não perder nenhum recadinho. Mal podemos esperar para celebrar esse momento com você!</p><a href="https://wa.me/5545999051784" target="_blank" rel="noopener noreferrer">WhatsApp da mamãe: (45) 99905-1784</a></div>
      <fieldset>
        <legend>Você vem?</legend>
        <div className="opcoes">
          <label className={vai ? 'op on' : 'op'}>
            <input type="radio" name="vai" checked={vai} onChange={() => setVai(true)} /> Vou, sim!
          </label>
          <label className={!vai ? 'op on' : 'op'}>
            <input type="radio" name="vai" checked={!vai} onChange={() => setVai(false)} /> Não vou conseguir
          </label>
        </div>
      </fieldset>

      {vai && <p className="nota">Você pode confirmar sua mãe, avó ou outra convidada usando o mesmo celular. Informe um nome por vez. Cada pessoa receberá seu próprio QR Code, que ficará salvo neste aparelho.</p>}

      <label htmlFor="recado">Recado para a família (opcional)</label>
      <textarea id="recado" name="recado" maxLength={300} rows={3} />

      <input className="isca" name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" />

      <button type="submit" disabled={estado === 'enviando'}>
        {estado === 'enviando' ? 'Chutando…' : 'Confirmar presença ⚽'}
      </button>
      {ingressos.some(x=>x.token&&x.status==='confirmada') && <button type="button" className="sec" onClick={()=>mostrarIngresso(ingressoSelecionado()?.token||ingressos.find(x=>x.token)?.token||'')}>Ver ingressos já salvos</button>}
      {estado === 'erro' && (
        <p className="erro" role="alert">
          {erro || 'Não foi possível enviar.'} Acesse o site{' '}
          <a href={siteOficial}>{siteOficial.replace('https://', '')}</a>.
        </p>
      )}
    </form>
  )
}
