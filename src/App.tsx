import { useEffect } from 'react'
import foto from './assets/benicio.webp'
import Confirmacao from './Confirmacao'
import Confete from './Confete'
import Placar from './Placar'
import Ingresso from './Ingresso'
import Portal from './Portal'
import Presentes from './Presentes'
import { evento } from './config'

const titulo = 'BENÍCIO'.split('')

const letreiro = ['Chá do Benício', 'Sábado · 06/03/2027', 'Apito inicial às 15h', 'O craque está chegando', 'Confirme sua presença']

export default function App() {
  const isGestao = window.location.pathname.replace(/\/$/, '') === '/gestao' || window.location.hash === '#gestao' || window.location.hash === '#credenciamento' || new URLSearchParams(window.location.search).has('reset') || new URLSearchParams(window.location.search).has('token')
  useEffect(() => {
    document.title = isGestao ? 'Chá do Benício | Gestão' : 'Chá do Benício | Convite'
  }, [isGestao])
  if (isGestao) return <Portal />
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
          <p className="convite-mensagem">Tem gente que nasce para fazer história. O nosso camisa 10 ainda nem entrou em campo, mas já conquistou toda a torcida. E esse dia não será completo sem você!</p>
          <div className="convite-servico" aria-label="Informações do evento">
            <div><span>Data do jogo</span><strong>06 MAR · 2027</strong><small>Sábado</small></div>
            <div><span>Apito inicial</span><strong>15H</strong><small>Horário de Brasília</small></div>
            <div><span>Local</span><strong>O grande encontro</strong><a href={evento.mapa} target="_blank" rel="noopener noreferrer">Ver localização no mapa ↗</a></div>
          </div>
          <Placar />
          <div className="botoes">
            <a className="cta" href="#confirmar">Confirmar presença</a>
            <a className="cta sec" href="#presentes">Escolher presente</a>
          </div>
          <p className="convite-cta-nota">Você é parte da nossa torcida. Reserve seu lugar nessa história.</p>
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
        <section className="band convite-passos" aria-labelledby="etapas-titulo">
          <div className="miolo">
            <p className="pre">SUA CONVOCAÇÃO ESTÁ FEITA</p>
            <h2 id="etapas-titulo">É só entrar em campo com a gente</h2>
            <div className="convite-passos-grid">
              <div><span aria-hidden="true">01</span><h3>Confirme sua presença</h3><p>Seu nome entra na lista de convocados.</p></div>
              <div><span aria-hidden="true">02</span><h3>Receba seu ingresso</h3><p>Um QR Code individual para o grande dia.</p></div>
              <div><span aria-hidden="true">03</span><h3>Escolha seus presentes</h3><p>Veja a lista e reserve um mimo para o nosso camisa 10.</p></div>
            </div>
          </div>
        </section>

        <section className="band confirmar" id="confirmar">
          <div className="miolo duas">
            <div>
              <h2>Confirme sua convocação</h2>
              <p className="sub">
                Confirme sua presença em menos de um minuto e ajude a família a preparar tudo para receber você.
              </p>
            </div>
            <Confirmacao />
          </div>
        </section>

        <section className="band arquibancada" id="ingresso">
          <div className="miolo duas">
            <div>
              <h2>Seu ingresso para esse jogo</h2>
              <p className="sub">
                Sábado, 06/03/2027, com apito inicial às 15h. O ingresso individual com QR Code aparece após confirmar sua presença.
                No computador, passe o mouse sobre o ingresso.
              </p>
            </div>
            <Ingresso />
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
