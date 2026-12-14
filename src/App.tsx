// Dados do evento: troque "A definir" pelos valores reais e publique de novo.
const detalhes = [
  { rotulo: 'Data', valor: 'A definir' },
  { rotulo: 'Horário', valor: 'A definir' },
  { rotulo: 'Local', valor: 'A definir' },
]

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

const passos = [
  'Confirme sua presença com a família até uma semana antes.',
  'Escolha um tamanho de fralda e, se quiser, um mimo da lista.',
  'Venha celebrar a chegada do Benício com a gente.',
]

function Ilustracao() {
  return (
    <svg className="arte" viewBox="0 0 400 360" role="img" aria-label="Ursinho sentado em uma nuvem segurando balões">
      <defs>
        <linearGradient id="bal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe07a" />
          <stop offset="1" stopColor="#ffb703" />
        </linearGradient>
        <linearGradient id="bal2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#cfe6ff" />
        </linearGradient>
      </defs>
      {/* cordões */}
      <path d="M200 205 C190 150 150 120 130 95" stroke="var(--fio)" strokeWidth="2" fill="none" />
      <path d="M205 205 C215 150 250 110 268 70" stroke="var(--fio)" strokeWidth="2" fill="none" />
      <path d="M202 205 C200 160 205 130 200 110" stroke="var(--fio)" strokeWidth="2" fill="none" />
      {/* balões */}
      <ellipse cx="130" cy="62" rx="34" ry="40" fill="url(#bal)" />
      <ellipse cx="120" cy="48" rx="8" ry="12" fill="#fff" opacity=".6" />
      <ellipse cx="268" cy="38" rx="32" ry="38" fill="url(#bal2)" />
      <ellipse cx="258" cy="24" rx="7" ry="11" fill="#fff" opacity=".8" />
      <ellipse cx="200" cy="78" rx="28" ry="34" fill="url(#bal)" />
      <ellipse cx="191" cy="66" rx="6" ry="9" fill="#fff" opacity=".6" />
      {/* sombra */}
      <ellipse cx="200" cy="338" rx="150" ry="12" fill="#0b3a6e" opacity=".12" />
      {/* nuvem */}
      <g fill="#fff">
        <circle cx="110" cy="290" r="42" />
        <circle cx="170" cy="268" r="55" />
        <circle cx="240" cy="272" r="50" />
        <circle cx="295" cy="295" r="38" />
        <rect x="80" y="290" width="250" height="40" rx="20" />
      </g>
      <path d="M84 312 Q200 336 326 312 L326 318 Q200 344 84 318Z" fill="#d7ebff" />
      {/* ursinho */}
      <g>
        <circle cx="168" cy="178" r="17" fill="#c98b55" />
        <circle cx="232" cy="178" r="17" fill="#c98b55" />
        <circle cx="168" cy="178" r="9" fill="#f2c79b" />
        <circle cx="232" cy="178" r="9" fill="#f2c79b" />
        <ellipse cx="200" cy="262" rx="46" ry="42" fill="#c98b55" />
        <ellipse cx="200" cy="270" rx="28" ry="26" fill="#f2c79b" />
        <circle cx="200" cy="208" r="40" fill="#d9995f" />
        <path d="M168 196 A40 40 0 0 1 232 196" stroke="#e8b27e" strokeWidth="5" fill="none" opacity=".7" />
        <ellipse cx="200" cy="222" rx="17" ry="13" fill="#f2c79b" />
        <ellipse cx="200" cy="216" rx="6" ry="4.5" fill="#3b2516" />
        <path d="M194 226 Q200 231 206 226" stroke="#3b2516" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <circle cx="186" cy="202" r="4.5" fill="#3b2516" />
        <circle cx="214" cy="202" r="4.5" fill="#3b2516" />
        <circle cx="178" cy="218" r="5" fill="#ff9f9f" opacity=".55" />
        <circle cx="222" cy="218" r="5" fill="#ff9f9f" opacity=".55" />
        {/* braço segurando os cordões */}
        <ellipse cx="216" cy="242" rx="11" ry="16" fill="#c98b55" transform="rotate(-30 216 242)" />
        <ellipse cx="164" cy="262" rx="11" ry="16" fill="#c98b55" transform="rotate(20 164 262)" />
        {/* gravata */}
        <path d="M188 246 L200 252 L212 246 L212 258 L200 252 L188 258Z" fill="#2f7fd8" />
      </g>
      {/* estrelinhas */}
      <g fill="#ffd34d">
        <path d="M60 150 l4 9 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1z" />
        <path d="M345 170 l3 7 7 1 -5 5 1 7 -6 -4 -6 4 1 -7 -5 -5 7 -1z" />
      </g>
    </svg>
  )
}

export default function App() {
  return (
    <>
      <header className="ceu band">
        <div className="nuvem n1" aria-hidden="true" />
        <div className="nuvem n2" aria-hidden="true" />
        <div className="topo">
          <div className="texto">
            <p className="pre">Você está convidado para o</p>
            <h1>Chá do Benício</h1>
            <p className="lead">
              Um menininho está chegando e queremos dividir essa alegria com quem a gente ama.
              Venha celebrar com a gente!
            </p>
            <dl className="info">
              {detalhes.map((d) => (
                <div key={d.rotulo}>
                  <dt>{d.rotulo}</dt>
                  <dd>{d.valor}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Ilustracao />
        </div>
      </header>

      <main>
        <section className="band presentes">
          <div className="miolo">
            <h2>Fraldas: escolha um tamanho</h2>
            <p className="sub">
              O bebê usa mais fraldas M e G, por isso eles têm mais destaque. Fraldas maiores
              duram mais tempo.
            </p>
            <div className="barras">
              {fraldas.map((f) => (
                <div className="linha" key={f.tam}>
                  <span className="tam">{f.tam}</span>
                  <div className="trilho">
                    <div className="barra" style={{ width: `${f.pct}%` }} />
                  </div>
                  <span className="fase">{f.fase}</span>
                </div>
              ))}
            </div>
            <p className="nota">A divisão entre os tamanhos é uma sugestão. A família pode ajustar.</p>

            <h2 className="h2b">Se quiser levar um mimo</h2>
            <ul className="mimos">
              {mimos.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="band como">
          <div className="miolo">
            <h2>Como participar</h2>
            <ol className="passos">
              {passos.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <footer className="band rodape">
        <p>Com carinho, a família do Benício.</p>
      </footer>
    </>
  )
}
