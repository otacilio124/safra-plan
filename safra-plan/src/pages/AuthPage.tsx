import type { FormEvent } from 'react'
import { useState } from 'react'

type AuthMode = 'login' | 'signup'

export function AuthPage({
  status,
  loading,
  onSubmit,
  onBack,
}: {
  status: string
  loading: boolean
  onSubmit: (mode: AuthMode, event: FormEvent<HTMLFormElement>) => Promise<void>
  onBack: () => void
}) {
  const [mode, setMode] = useState<AuthMode>('login')

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#ebe2bf,_#c3b27c_44%,_#6f7f48_100%)] text-stone-950">
      <section className="mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-6 sm:px-8 lg:px-10">
        <div className="flex items-center justify-between">
          <button
            className="rounded-full border border-white/45 bg-white/60 px-4 py-2 text-sm font-semibold text-stone-800"
            onClick={onBack}
            type="button"
          >
            Voltar para a landing
          </button>
          <div className="rounded-full bg-emerald-950 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-stone-50">
            Auth area
          </div>
        </div>

        <div className="grid flex-1 gap-8 py-8 lg:grid-cols-[1fr_0.9fr] lg:items-center">
          <section className="space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-950/75">
              Area de autenticacao separada
            </p>
            <h1 className="max-w-3xl font-serif text-5xl leading-tight sm:text-6xl">
              Entre para abrir o dashboard da fazenda.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-stone-800 sm:text-lg">
              A landing ficou limpa e o acesso agora acontece aqui. Depois do login,
              o produtor vai direto para o ambiente operacional.
            </p>
          </section>

          <aside className="rounded-[2rem] border border-white/45 bg-[#f7f0de]/85 p-6 shadow-2xl shadow-stone-900/10">
            <div className="mb-6 inline-flex rounded-full bg-stone-900/6 p-1">
              <button
                className={`rounded-full px-4 py-2 text-sm font-semibold ${
                  mode === 'login' ? 'bg-stone-900 text-stone-50' : 'text-stone-700'
                }`}
                onClick={() => setMode('login')}
                type="button"
              >
                Login
              </button>
              <button
                className={`rounded-full px-4 py-2 text-sm font-semibold ${
                  mode === 'signup' ? 'bg-stone-900 text-stone-50' : 'text-stone-700'
                }`}
                onClick={() => setMode('signup')}
                type="button"
              >
                Cadastro
              </button>
            </div>

            <form className="space-y-4" onSubmit={(event) => void onSubmit(mode, event)}>
              {mode === 'signup' ? (
                <input
                  className="w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-base"
                  name="fullName"
                  placeholder="Nome completo"
                  type="text"
                  minLength={3}
                  required
                />
              ) : null}
              <input
                className="w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-base"
                name="email"
                placeholder="produtor@exemplo.com.br"
                type="email"
                required
              />
              <input
                className="w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-base"
                name="password"
                placeholder="Minimo de 8 caracteres"
                type="password"
                minLength={8}
                required
              />
              <button className="w-full rounded-2xl bg-[#314126] px-5 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-stone-50">
                {loading ? 'Processando...' : mode === 'login' ? 'Entrar no dashboard' : 'Criar conta'}
              </button>
            </form>

            <div className="mt-5 rounded-[1.5rem] border border-emerald-950/10 bg-white/75 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">
                Status
              </p>
              <p className="mt-2 text-sm leading-6 text-stone-700">{status}</p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  )
}
