// Confete tricolor determinístico (sem aleatoriedade no render).
const cores = ['#e0001a', '#ffffff', '#e0001a', '#ffffff', '#3a3a40']

export default function Confete({ n = 36, classe = 'confete' }: { n?: number; classe?: string }) {
  return (
    <div className={classe} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37.7) % 100}%`,
            background: cores[i % cores.length],
            animationDelay: `${-((i * 0.53) % 6)}s`,
            animationDuration: `${5 + (i % 5)}s`,
            ['--giro' as string]: `${(i % 2 ? 1 : -1) * (360 + i * 20)}deg`,
            ['--x' as string]: `${(i % 7) * 12 - 36}px`,
            ['--dx' as string]: `${(i % 9) * 30 - 120}px`,
            ['--dy' as string]: `${-(160 + (i % 6) * 45)}px`,
          }}
        />
      ))}
    </div>
  )
}
