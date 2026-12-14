import foto from './assets/benicio.webp'
import Confirmacao from './Confirmacao'
import { evento } from './config'

const fraldas = [
  { tam: 'RN', fase: 'Primeiras semanas', pct: 10 },
  { tam: 'P', fase: 'Até uns 2 meses', pct: 25 },
  { tam: 'M', fase: 'Dos 2 aos 6 meses', pct: 40 },
  { tam: 'G', fase: 'A partir dos 6 meses', pct: 25 },
]

const mimos = [
  'Lenços umedecidos',
  'Pomada para assaduras',
  'Sabonete líquido infantil',
  'Toalha com capuz',
  'Bodies e macacões',
  'Manta ou cobertor leve',
]

export default function App() {
  return (
    <>
      <header className="capa">
        <img className="foto" src={foto} alt="Benício, de costas, com a camisa 10, entrando em campo pelo túnel do estádio" />
        <div className="capa-txt band">
          <p className="pre">O novo craque da família está entrando em campo</p>
          <h1>
            <span className="cha">Chá do</span>
            <span className="nome">Benício</span>
          </h1>
          <div className="faixa" aria-hidden="true"><i /><i /><i /></div>
          <dl className="info">
            <div><dt>Data</dt><dd>{evento.data}</dd></div>
            <div><dt>Horário</dt><dd>{evento.hora}</dd></div>
            <div>
              <dt>Local</dt>
              <dd><a href={evento.mapa} target="_blank" rel="noopener">Ver no mapa</a></dd>
            </div>
          </dl>
          <a className="cta" href="#confirmar">Confirmar presença</a>
        </div>
      </header>

      <main>
        <section className="band confirmar" id="confirmar">
          <div className="miolo duas">
            <div>
              <h2>Confirme sua presença</h2>
              <p className="sub">
                Leva menos de um minuto e ajuda a família a preparar tudo para receber você.
              </p>
            </div>
            <Confirmacao />
          </div>
        </section>

        <section className="band presentes">
          <div className="miolo">
            <h2>Fraldas: escolha um tamanho</h2>
            <p className="sub">
              O bebê usa mais fraldas M e G, por isso eles têm mais destaque. Fraldas maiores duram mais tempo.
            </p>
            <div className="barras">
              {fraldas.map((f) => (
                <div className="linha" key={f.tam}>
                  <span className="tam">{f.tam}</span>
                  <div className="trilho"><div className="barra" style={{ width: `${f.pct}%` }} /></div>
                  <span className="fase">{f.fase}</span>
                </div>
              ))}
            </div>
            <p className="nota">A divisão entre os tamanhos é uma sugestão. A família pode ajustar.</p>

            <h2 className="h2b">Se quiser levar um mimo</h2>
            <ul className="mimos">
              {mimos.map((m) => <li key={m}>{m}</li>)}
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
