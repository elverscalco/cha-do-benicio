import { useEffect, useState } from 'react'
import { evento } from './config'

const pad = (n: number) => String(n).padStart(2, '0')

function Unidade({ v, rot }: { v: string; rot: string }) {
  return (
    <div className="uni">
      <div className="led">
        {v.split('').map((d, i) => (
          // a key muda junto com o dígito e reinicia a animação de virada
          <span className="dig" key={`${i}-${d}`}>{d}</span>
        ))}
      </div>
      <small>{rot}</small>
    </div>
  )
}

export default function Placar() {
  const [agora, setAgora] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const falta = Math.max(0, evento.inicio - agora)
  const s = Math.floor(falta / 1000)
  const dias = Math.floor(s / 86400)

  if (falta === 0) {
    return (
      <div className="placar fim-jogo">
        <p className="placar-t">Bola rolando!</p>
        <p>Hoje é o dia do Chá do Benício.</p>
      </div>
    )
  }

  return (
    <div className="placar" role="timer" aria-label={`Faltam ${dias} dias para o chá`}>
      <div className="placar-cab">
        <span className="ao-vivo">Contagem para o apito inicial</span>
        <span>CHÁ <b>×</b> BENÍCIO</span>
      </div>
      <div className="placar-nums">
        <Unidade v={String(dias).padStart(3, '0')} rot="dias" />
        <span className="sep">:</span>
        <Unidade v={pad(Math.floor((s % 86400) / 3600))} rot="horas" />
        <span className="sep">:</span>
        <Unidade v={pad(Math.floor((s % 3600) / 60))} rot="min" />
        <span className="sep">:</span>
        <Unidade v={pad(s % 60)} rot="seg" />
      </div>
    </div>
  )
}
