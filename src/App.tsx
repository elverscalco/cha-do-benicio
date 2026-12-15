import foto from './assets/benicio.webp'
import Confirmacao from './Confirmacao'
import Confete from './Confete'
import Placar from './Placar'
import Ingresso from './Ingresso'
import Portal from './Portal'
import Presentes from './Presentes'

const titulo = 'BENÍCIO'.split('')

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
      </main>

      <footer className="band rodape">
        <p>Com carinho, a família do Benício.</p>
      </footer>
    </>
  )
}
