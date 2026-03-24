import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3333/api'
const TOKEN_STORAGE_KEY = 'safraplan.access-token'

type AuthMode = 'signup' | 'login'
type User = {
  id: string
  email: string
  createdAt: string
  updatedAt?: string
}

function App() {
  const [mode, setMode] = useState<AuthMode>('signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) ?? '')
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState('Conecte sua conta para abrir a operacao inicial do SafraPlan.')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!token) {
      setUser(null)
      return
    }

    let cancelled = false

    async function loadSession() {
      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (!response.ok) {
          throw new Error('Sua sessao nao pode ser restaurada.')
        }

        const data = (await response.json()) as { user: User }

        if (!cancelled) {
          setUser(data.user)
          setStatus(`Sessao ativa para ${data.user.email}.`)
        }
      } catch (error) {
        if (!cancelled) {
          localStorage.removeItem(TOKEN_STORAGE_KEY)
          setToken('')
          setUser(null)
          setStatus(error instanceof Error ? error.message : 'Falha ao recuperar sessao.')
        }
      }
    }

    void loadSession()

    return () => {
      cancelled = true
    }
  }, [token])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setStatus(mode === 'signup' ? 'Criando acesso do produtor...' : 'Entrando no painel...')

    try {
      const response = await fetch(`${API_URL}/auth/${mode}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      const data = (await response.json()) as {
        accessToken?: string
        user?: User
        message?: string
      }

      if (!response.ok || !data.accessToken || !data.user) {
        throw new Error(data.message ?? 'Nao foi possivel autenticar agora.')
      }

      localStorage.setItem(TOKEN_STORAGE_KEY, data.accessToken)
      setToken(data.accessToken)
      setUser(data.user)
      setPassword('')
      setStatus(
        mode === 'signup'
          ? 'Conta criada com sucesso. O caderno de safra ja esta liberado.'
          : 'Login realizado. Ambiente pronto para as proximas fases.',
      )
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Erro inesperado na autenticacao.')
    } finally {
      setLoading(false)
    }
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setToken('')
    setUser(null)
    setStatus('Sessao encerrada. Voce pode entrar novamente quando quiser.')
  }

  const highlights = [
    'Cadastro e login JWT preparados para a operacao inicial',
    'Base pronta para fazendas, talhoes e geometrias em PostGIS',
    'Visual mais agro, com clima de campo e painel de safra',
  ]

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#5f7446_0%,_#7a8d4c_18%,_#c6b07a_52%,_#efe4c4_100%)] text-stone-950">
      <section className="mx-auto flex min-h-screen max-w-7xl flex-col px-5 py-6 sm:px-8 lg:px-10">
        <header className="flex items-center justify-between rounded-full border border-emerald-950/10 bg-[#f5eed7]/80 px-5 py-3 shadow-sm backdrop-blur">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.34em] text-emerald-950/70">
              SafraPlan
            </p>
            <p className="text-sm text-stone-700">Planejamento e agricultura de precisao</p>
          </div>
          <div className="rounded-full bg-emerald-950 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-stone-50">
            Agro auth wave
          </div>
        </header>

        <div className="grid flex-1 gap-8 py-8 lg:grid-cols-[1.2fr_0.85fr] lg:items-center">
          <section className="space-y-7">
            <div className="inline-flex rounded-full border border-white/50 bg-white/60 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-950 shadow-sm">
              Federal District • Cerrado • Brasil
            </div>

            <div className="space-y-5">
              <h1 className="max-w-4xl font-serif text-5xl leading-tight sm:text-6xl">
                Um painel agro para abrir a safra com controle de acesso e cara de campo.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-stone-800 sm:text-lg">
                A plataforma ja nasce com autenticacao pronta para o produtor entrar,
                manter sessao ativa e evoluir para fazendas, talhoes, clima e satelite
                sem perder a identidade visual de operacao rural.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {highlights.map((item) => (
                <article
                  key={item}
                  className="rounded-[1.75rem] border border-white/50 bg-[#f8f1de]/75 p-4 shadow-lg shadow-emerald-950/10 backdrop-blur"
                >
                  <div className="mb-3 h-2 w-14 rounded-full bg-gradient-to-r from-emerald-900 via-lime-700 to-amber-700" />
                  <p className="text-sm leading-6 text-stone-700">{item}</p>
                </article>
              ))}
            </div>

            <div className="rounded-[2rem] border border-emerald-950/10 bg-[#3d4b2d] p-6 text-stone-100 shadow-xl shadow-emerald-950/15">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-lime-200/90">
                Operacao atual
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <span className="rounded-full bg-white/10 px-4 py-2 text-sm">JWT</span>
                <span className="rounded-full bg-white/10 px-4 py-2 text-sm">Express + Prisma</span>
                <span className="rounded-full bg-white/10 px-4 py-2 text-sm">Sessao no navegador</span>
              </div>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-stone-200">
                Proxima colheita de features: usuario autenticado, cadastro de fazenda,
                talhoes e desenho de poligonos sobre o mapa.
              </p>
            </div>
          </section>

          <aside className="rounded-[2rem] border border-white/50 bg-[#f5eed7]/85 p-6 shadow-2xl shadow-stone-900/10 backdrop-blur sm:p-7">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-stone-500">
                  Caderno de acesso
                </p>
                <h2 className="mt-2 font-serif text-3xl text-stone-900">
                  {mode === 'signup' ? 'Criar conta' : 'Entrar'}
                </h2>
              </div>
              <div className="rounded-full bg-amber-950 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-amber-100">
                MVP
              </div>
            </div>

            <div className="mb-5 inline-flex rounded-full bg-stone-900/6 p-1">
              <button
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  mode === 'signup' ? 'bg-stone-900 text-stone-50' : 'text-stone-700'
                }`}
                onClick={() => setMode('signup')}
                type="button"
              >
                Cadastro
              </button>
              <button
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  mode === 'login' ? 'bg-stone-900 text-stone-50' : 'text-stone-700'
                }`}
                onClick={() => setMode('login')}
                type="button"
              >
                Login
              </button>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-stone-700">
                  E-mail
                </span>
                <input
                  className="w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-base outline-none transition focus:border-emerald-800 focus:ring-4 focus:ring-emerald-900/10"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="produtor@exemplo.com.br"
                  required
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-stone-700">
                  Senha
                </span>
                <input
                  className="w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-base outline-none transition focus:border-emerald-800 focus:ring-4 focus:ring-emerald-900/10"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Minimo de 8 caracteres"
                  minLength={8}
                  required
                />
              </label>

              <button
                className="w-full rounded-2xl bg-[#314126] px-5 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-stone-50 transition hover:bg-[#243119] disabled:cursor-not-allowed disabled:opacity-70"
                disabled={loading}
                type="submit"
              >
                {loading
                  ? 'Processando'
                  : mode === 'signup'
                    ? 'Abrir conta'
                    : 'Entrar no painel'}
              </button>
            </form>

            <div className="mt-5 rounded-[1.5rem] border border-emerald-950/10 bg-white/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">
                Status da sessao
              </p>
              <p className="mt-2 text-sm leading-6 text-stone-700">{status}</p>

              {user ? (
                <div className="mt-4 space-y-3">
                  <div className="rounded-2xl bg-emerald-950 px-4 py-3 text-sm text-stone-50">
                    Conectado como <strong>{user.email}</strong>
                  </div>
                  <button
                    className="w-full rounded-2xl border border-stone-300 px-4 py-3 text-sm font-semibold text-stone-800 transition hover:bg-stone-100"
                    onClick={handleLogout}
                    type="button"
                  >
                    Encerrar sessao
                  </button>
                </div>
              ) : null}
            </div>
          </aside>
        </div>
      </section>
    </main>
  )
}

export default App
