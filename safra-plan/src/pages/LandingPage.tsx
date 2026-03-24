import { ArrowRight, CloudRain, MapPinned, Sprout, Tractor } from 'lucide-react'

type LandingPageProps = {
  isAuthenticated: boolean
  onGoToAuth: () => void
  onGoToDashboard: () => void
}

export function LandingPage({ isAuthenticated, onGoToAuth, onGoToDashboard }: LandingPageProps) {
  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#22301d_0%,_#516438_18%,_#d2bc83_58%,_#f5efdd_100%)] text-stone-950">
      <section className="mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-6 sm:px-8 lg:px-10">
        <header className="flex flex-col gap-4 rounded-[2rem] border border-white/25 bg-white/10 px-5 py-4 shadow-lg shadow-black/10 backdrop-blur md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.34em] text-lime-100/80">SafraPlan</p>
            <p className="mt-2 text-sm text-stone-100/85">Planejamento de safra, clima, mapa e operacao de campo em uma so tela.</p>
          </div>
          <div className="flex gap-3">
            {isAuthenticated ? (
              <button className="rounded-full bg-[#ecf3d5] px-5 py-3 text-sm font-semibold text-stone-900" onClick={onGoToDashboard} type="button">
                Abrir dashboard
              </button>
            ) : (
              <button className="rounded-full bg-[#ecf3d5] px-5 py-3 text-sm font-semibold text-stone-900" onClick={onGoToAuth} type="button">
                Entrar
              </button>
            )}
          </div>
        </header>

        <div className="grid flex-1 gap-10 py-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
          <section>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/12 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-lime-50 shadow-sm backdrop-blur">
              <Sprout className="h-4 w-4" />
              Agro intelligence para o Cerrado
            </div>

            <h1 className="mt-7 max-w-4xl font-display text-5xl leading-[1.02] text-white sm:text-6xl lg:text-7xl">
              O mapa da fazenda, o clima da cidade e o controle da safra no mesmo fluxo.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-stone-100/88 sm:text-lg">
              SafraPlan foi desenhado para o produtor que precisa visualizar talhoes, acompanhar clima e organizar a operacao com uma experiencia mais limpa, comercial e pronta para campo.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button className="inline-flex items-center justify-center gap-2 rounded-full bg-stone-950 px-6 py-4 text-sm font-semibold text-stone-50 shadow-lg shadow-stone-950/20" onClick={isAuthenticated ? onGoToDashboard : onGoToAuth} type="button">
                {isAuthenticated ? 'Ir para o dashboard' : 'Comecar agora'}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button className="rounded-full border border-white/35 bg-white/10 px-6 py-4 text-sm font-semibold text-white backdrop-blur" onClick={onGoToAuth} type="button">
                Ver area de login
              </button>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              <FeatureCard icon={MapPinned} title="Mapa vivo" text="Talhoes coloridos, filtros por fazenda e foco automatico da area no mapa." />
              <FeatureCard icon={CloudRain} title="Clima local" text="Cidade puxada da fazenda para mostrar condicoes atuais direto acima da operacao." />
              <FeatureCard icon={Tractor} title="Gestao rural" text="Fazendas, permissoes e operacao organizadas em modulos claros e profissionais." />
            </div>
          </section>

          <aside className="relative overflow-hidden rounded-[2.4rem] border border-white/25 bg-[linear-gradient(180deg,_rgba(23,36,16,0.86),_rgba(33,54,24,0.82))] p-7 text-stone-50 shadow-2xl shadow-stone-950/20">
            <div className="absolute inset-x-6 top-6 h-32 rounded-full bg-lime-200/15 blur-3xl" />
            <div className="relative">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-lime-200/90">Visao comercial</p>
              <h2 className="mt-4 font-display text-4xl leading-tight">Uma plataforma agro com presenca de produto, nao cara de prototipo.</h2>
              <p className="mt-4 text-sm leading-7 text-stone-200">
                A landing vende a proposta. O login fica isolado. O dashboard recebe o produtor ja dentro do contexto operacional, com menu lateral, modulos claros, clima e mapa como protagonista.
              </p>

              <div className="mt-8 space-y-3">
                <ShowcaseRow label="Landing" value="mais comercial e chamativa" />
                <ShowcaseRow label="Dashboard" value="mapa, clima e cadastros por modulo" />
                <ShowcaseRow label="Talhoes" value="cor, edicao, exclusao e foco visual" />
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  )
}

function FeatureCard({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof Sprout
  title: string
  text: string
}) {
  return (
    <article className="rounded-[1.8rem] border border-white/28 bg-white/12 p-5 text-stone-50 shadow-lg shadow-stone-950/10 backdrop-blur">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ecf3d5] text-stone-900">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-7 text-stone-100/80">{text}</p>
    </article>
  )
}

function ShowcaseRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[1.4rem] border border-white/10 bg-white/6 px-4 py-4">
      <span className="text-xs font-semibold uppercase tracking-[0.28em] text-lime-200/85">{label}</span>
      <span className="text-sm text-stone-100">{value}</span>
    </div>
  )
}
