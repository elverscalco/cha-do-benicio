import { useState, type FormEvent } from 'react'
import { supabase, siteOficial } from './config'

type Estado = 'livre' | 'enviando' | 'ok' | 'erro'
const CHAVE_LOCAL = 'cha-benicio-confirmado'

function jaConfirmou() {
  try { return localStorage.getItem(CHAVE_LOCAL) } catch { return null }
}

export default function Confirmacao() {
  const [vai, setVai] = useState(true)
  const [estado, setEstado] = useState<Estado>(jaConfirmou() ? 'ok' : 'livre')
  const [quem, setQuem] = useState(jaConfirmou() ?? '')

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    if (f.get('site')) return // campo isca para robôs
    const nome = String(f.get('nome') ?? '').trim()
    const pessoas = vai ? Number(f.get('pessoas') || 1) : 1
    const recado = String(f.get('recado') ?? '').trim() || null
    setEstado('enviando')
    try {
      const r = await fetch(`${supabase.url}/rest/v1/${supabase.tabela}`, {
        method: 'POST',
        headers: {
          apikey: supabase.chave,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({ nome, pessoas, vai, recado }),
      })
      if (!r.ok) throw new Error(String(r.status))
      try { localStorage.setItem(CHAVE_LOCAL, nome) } catch { /* sem armazenamento local */ }
      setQuem(nome)
      setEstado('ok')
    } catch {
      setEstado('erro')
    }
  }

  if (estado === 'ok') {
    return (
      <div className="ok">
        <p className="ok-t">Confirmação recebida{quem ? `, ${quem}` : ''}!</p>
        <p>Obrigado. A família do Benício já recebeu sua resposta.</p>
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
        {estado === 'enviando' ? 'Enviando…' : 'Confirmar presença'}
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
