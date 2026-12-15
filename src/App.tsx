import foto from './assets/benicio.webp'
import Confirmacao from './Confirmacao'
import Confete from './Confete'
import Placar from './Placar'
import Ingresso from './Ingresso'
import Portal from './Portal'
import Presentes from './Presentes'

const titulo = 'BENÍCIO'.split('')

const fraldas = [
  { tam: 'RN', fase: 'Primeiras semanas', pct: 10 },
  { tam: 'P', fase: 'Até uns 2 meses', pct: 25 },
  { tam: 'M', fase: 'Dos 2 aos 6 meses', pct: 40 },
  { tam: 'G', fase: 'A partir dos 6 meses', pct: 25 },
]

const mimos = [
  { n: '2', t: 'Lenços umedecidos' },
  { n: '3', t: 'Pomada para assaduras' },
  { n: '4', t: 'Sabonete líquido infantil' },
  { n: '5', t: 'Toalha com capuz' },
  { n: '7', t: 'Bodies e macacões' },
  { n: '9', t: 'Manta ou cobertor leve' },
]

const letreiro = ['Chá do Benício', 'Sábado · 06/03/2027', 'Apito inicial às 15h', 'O craque está chegando', 'Confirme sua presença']

export default function App() {
  if (window.location.hash === '#gestao' || window.location.hash === '#credenciamento' || new URLSearchParams(window.location.search).has('reset') || new URLSearchParams(window.location.search).has('token')) return <Portal />
  return (
    <>
      <header className="capa">
        <div className="capa-foto">
          <img className="foto" src={foto} alt="Benício, de costas, com a camisa 10, entrando em campo pelo túnel do estádio" />
          <div className="holofote h1" aria-hidden="true" />
          <div className="holofote h2" aria-hidden="true" />
          <div className="flash" aria-hidden="true" />
        </div>
        <Confete n={34} />
        <div className="capa-txt band">
          <p className="pre">O novo craque da família está entrando em campo</p>
          <h1 aria-label="Chá do Benício">
            <span className="cha">Chá do</span>
            <span className="nome" aria-hidden="true">
              {titulo.map((l, i) => (
                <span key={i} style={{ animationDelay: `${0.5 + i * 0.09}s` }}>{l}</span>
              ))}
            </span>
          </h1>
          <div className="faixa" aria-hidden="true"><i /><i /><i /></div>
          <Placar />
          <div className="botoes">
            <a className="cta" href="#confirmar">Confirmar presença</a>
            <a className="cta sec" href="#presentes">Escolher presente</a>
          </div>
        </div>
      </header>

      <div className="letreiro" aria-hidden="true">
        <div className="trilha">
          {[0, 1].map((k) => (
            <span key={k}>
              {letreiro.map((t) => (
                <span key={t}>{t}<b>●</b></span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <main>
        <section className="band arquibancada" id="ingresso">
          <div className="miolo duas">
            <div>
              <h2>Prévia do ingresso</h2>
              <p className="sub">
                Sábado, 06/03/2027, com apito inicial às 15h. O ingresso individual com QR Code aparece após confirmar sua presença.
                No computador, passe o mouse sobre o ingresso.
              </p>
            </div>
            <Ingresso />
          </div>
        </section>

        <section className="band confirmar" id="confirmar">
          <div className="miolo duas">
            <div>
              <h2>Convocação</h2>
              <p className="sub">
                Confirme sua presença em menos de um minuto e ajude a família a preparar tudo para receber você.
              </p>
            </div>
            <Confirmacao />
          </div>
        </section>

        <Presentes />
        <section className="band presentes">
          <div className="miolo">
            <h2>Estatísticas das fraldas</h2>
            <p className="sub">
              Como num placar de posse de bola: o bebê usa mais fraldas M e G. Fraldas maiores duram mais tempo.
            </p>
            <div className="barras">
              {fraldas.map((f, i) => (
                <div className="linha" key={f.tam}>
                  <span className="tam">{f.tam}</span>
                  <div className="trilho">
                    <div className="barra" style={{ width: `${f.pct}%`, animationDelay: `${0.2 + i * 0.15}s` }} />
                  </div>
                  <span className="pct">{f.pct}%</span>
                  <span className="fase">{f.fase}</span>
                </div>
              ))}
            </div>
            <p className="nota">A divisão entre os tamanhos é uma sugestão. A família pode ajustar.</p>

            <h2 className="h2b">Banco de reservas: mimos</h2>
            <ul className="mimos">
              {mimos.map((m) => (
                <li key={m.t}><span className="camisa">{m.n}</span>{m.t}</li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="band rodape">
        <p>Com carinho, a família do Benício.</p>
      </footer>
    </>
  )
}
