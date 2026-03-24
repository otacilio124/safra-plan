function App() {
  const highlights = [
    'Mapeamento de fazendas e talhoes com poligonos precisos',
    'Monitoramento de chuva e janelas de plantio com foco no Brasil',
    'Visualizacao futura de NDVI e imagens Sentinel-2 por talhao',
  ]

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#f5f1df,_#e6edd8_42%,_#d2e0bc_70%,_#8ca06f_100%)] text-stone-900">
      <section className="mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-between px-6 py-8 sm:px-10 lg:px-12">
        <div className="rounded-full border border-white/50 bg-white/55 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-900 shadow-sm backdrop-blur">
          SafraPlan • foundation wave
        </div>

        <div className="grid gap-8 py-10 lg:grid-cols-[1.25fr_0.9fr] lg:items-center">
          <div className="space-y-6">
            <p className="text-sm font-medium uppercase tracking-[0.28em] text-emerald-800/80">
              Crop planning and precision farming for Brazil
            </p>
            <h1 className="max-w-3xl font-serif text-5xl leading-tight text-stone-900 sm:text-6xl">
              Planejamento de safra, clima e satelite no mesmo fluxo.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-stone-700 sm:text-lg">
              Base inicial do projeto focado em produtores do Cerrado, com
              mapeamento de talhoes, previsao de chuva, janelas de plantio e
              monitoramento por NDVI em uma experiencia web moderna e responsiva.
            </p>

            <div className="flex flex-wrap gap-3">
              <span className="rounded-full bg-emerald-950 px-4 py-2 text-sm font-medium text-stone-50">
                React 18 + Vite + TypeScript
              </span>
              <span className="rounded-full bg-stone-900/85 px-4 py-2 text-sm font-medium text-stone-50">
                Tailwind CSS oficial para Vite
              </span>
              <span className="rounded-full bg-amber-900/85 px-4 py-2 text-sm font-medium text-stone-50">
                Documentacao inicial pronta
              </span>
            </div>
          </div>

          <aside className="rounded-[2rem] border border-white/60 bg-white/70 p-6 shadow-xl shadow-emerald-950/10 backdrop-blur">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-stone-500">
              Primeiro passo concluido
            </p>
            <ul className="mt-6 space-y-4">
              {highlights.map((item) => (
                <li
                  key={item}
                  className="rounded-2xl border border-emerald-900/10 bg-emerald-50/80 px-4 py-3 text-sm leading-6 text-stone-700"
                >
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-2xl bg-stone-900 px-5 py-4 text-sm leading-6 text-stone-200">
              Proxima onda: Docker, backend com Prisma/PostGIS e workspace de
              mapa com desenho de poligonos.
            </div>
          </aside>
        </div>
      </section>
    </main>
  )
}

export default App
