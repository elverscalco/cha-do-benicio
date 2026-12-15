import { useRef, type PointerEvent } from 'react'
import foto from './assets/benicio.webp'
import { evento } from './config'

// Ingresso que inclina seguindo o dedo/mouse, com brilho holográfico.
export default function Ingresso() {
  const ref = useRef<HTMLDivElement>(null)
  function mover(e: PointerEvent<HTMLDivElement>) {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.style.setProperty('--ry', `${(x - 0.5) * 14}deg`)
    el.style.setProperty('--rx', `${(0.5 - y) * 12}deg`)
    el.style.setProperty('--bx', `${x * 100}%`)
    el.style.setProperty('--by', `${y * 100}%`)
  }
  function soltar() {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--rx', '0deg')
  }

  return (
    <div className="ing-cena">
      <div className="ing" ref={ref} onPointerMove={mover} onPointerLeave={soltar}>
        <div className="ing-corpo">
          <div className="ing-faixa" aria-hidden="true"><i /><i /><i /></div>
          <div className="ing-cab"><span>Ingresso · Chá de bebê</span><b>Jogo de estreia</b></div>
          <div className="ing-meio">
            <img src={foto} alt="" />
            <div>
              <p className="ing-cha">Chá do</p>
              <p className="ing-nome">Benício</p>
              <p className="ing-num">Camisa <em>10</em></p>
            </div>
          </div>
          <dl className="ing-campos">
            <div><dt>Data</dt><dd>06/03/2027</dd></div>
            <div><dt>Dia</dt><dd>Sábado</dd></div>
            <div className="dest"><dt>Apito inicial</dt><dd>{evento.hora}</dd></div>
            <div><dt>Estádio</dt><dd><a href={evento.mapa} target="_blank" rel="noopener">Mapa ↗</a></dd></div>
          </dl>
        </div>
        <div className="ing-canhoto">
          <p>Prévia ilustrativa · O acesso exige confirmação individual</p>
          <span className="ing-barras" aria-hidden="true" />
        </div>
        <div className="ing-brilho" aria-hidden="true" />
      </div>
    </div>
  )
}
