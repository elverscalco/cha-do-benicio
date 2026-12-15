import { useState, type FormEvent } from 'react'
import { siteOficial } from './config'
import Confete from './Confete'

type Estado = 'livre' | 'enviando' | 'ok' | 'erro'
const CHAVE_LOCAL = 'cha-benicio-confirmado-v2'

function jaConfirmou() {
  try { return localStorage.getItem(CHAVE_LOCAL) } catch { return null }
}

export default function Confirmacao() {
  const [vai, setVai] = useState(true)
  const [estado, setEstado] = useState<Estado>(jaConfirmou() ? 'ok' : 'livre')
  const [quem, setQuem] = useState(() => { try { return JSON.parse(jaConfirmou() || '{}').nome || '' } catch { return '' } })
  const [voucher, setVoucher] = useState<string | null>(() => { try { return JSON.parse(jaConfirmou() || '{}').token || null } catch { return null } })
  const [confirmada, setConfirmada] = useState(() => { try { return JSON.parse(jaConfirmou() || '{}').status !== 'recusada' } catch { return true } })

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    if (f.get('site')) return // campo isca para robôs
    const nome = String(f.get('nome') ?? '').trim()
    const pessoas = vai ? Number(f.get('pessoas') || 1) : 1
    const recado = String(f.get('recado') ?? '').trim() || null
    setEstado('enviando')
    try {
      const r = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, pessoas, vai, recado, site: '' }),
      })
      const result = await r.json()
      if (!r.ok) throw new Error(result.error || String(r.status))
      try { localStorage.setItem(CHAVE_LOCAL, JSON.stringify({ nome, token: result.token, status: result.status })) } catch { /* sem armazenamento local */ }
      setQuem(nome)
      setVoucher(result.token)
      setConfirmada(vai)
      setEstado('ok')
    } catch {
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
        <p>A família do Benício já recebeu sua resposta.</p>
        {voucher && <div className="voucher"><p><strong>Seu código exclusivo de ingresso:</strong></p><code style={{overflowWrap:"anywhere"}}>{voucher}</code><p>Guarde este código. O ingresso com QR Code estará disponível na próxima etapa.</p><button type="button" className="sec" onClick={() => navigator.clipboard?.writeText(voucher)}>Copiar código</button></div>}
        <button type="button" className="sec" onClick={() => setEstado('livre')}>
          Enviar outra confirmação
        </button>
      </div>
    )
  }

  return (
    <form className="form" onSubmit={enviar}>
      <label htmlFor="nome">Seu nome</label>
      <input id="nome" name="nome" required minLength={2} maxLength={80} autoComplete="name" placeholder="Nome e sobrenome" />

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

      {vai && (
        <>
          <label htmlFor="pessoas">Quantas pessoas, contando você?</label>
          <input id="pessoas" name="pessoas" type="number" inputMode="numeric" min={1} max={20} defaultValue={1} required />
        </>
      )}

      <label htmlFor="recado">Recado para a família (opcional)</label>
      <textarea id="recado" name="recado" maxLength={300} rows={3} />

      <input className="isca" name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" />

      <button type="submit" disabled={estado === 'enviando'}>
        {estado === 'enviando' ? 'Chutando…' : 'Confirmar presença ⚽'}
      </button>
      {estado === 'erro' && (
        <p className="erro" role="alert">
          Não foi possível enviar daqui. Tente de novo ou confirme pelo site{' '}
          <a href={siteOficial}>{siteOficial.replace('https://', '')}</a>.
        </p>
      )}
    </form>
  )
}
