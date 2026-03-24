import type { FormEvent } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom'

import { AuthPage } from './pages/AuthPage'
import { DashboardPage } from './pages/DashboardPage'
import { LandingPage } from './pages/LandingPage'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3333/api'
const TOKEN_STORAGE_KEY = 'safraplan.access-token'

function pickIssueMessage(issues: unknown) {
  if (!issues || typeof issues !== 'object') {
    return null
  }

  const issueObject = issues as { fieldErrors?: Record<string, string[]>; formErrors?: string[] }
  const fieldErrors = issueObject.fieldErrors ? Object.values(issueObject.fieldErrors).flat() : []
  const formErrors = issueObject.formErrors ?? []
  return fieldErrors[0] ?? formErrors[0] ?? null
}

export type User = {
  id: string
  email: string
  fullName?: string | null
  role?: 'ADMIN' | 'MANAGER' | 'VIEWER'
  createdAt: string
  updatedAt?: string
}

export type Talhao = {
  id: string
  name: string
  colorHex: string
  cropType: string
  variety: string | null
  soilType: string | null
  areaHectares: string | number | null
  centroidLatitude?: string | number | null
  centroidLongitude?: string | number | null
  geoJson: {
    type: 'Polygon'
    coordinates: number[][][]
  }
}

export type Farm = {
  id: string
  name: string
  city: string | null
  state: string | null
  cityCode?: string | null
  stateCode?: string | null
  talhoes: Talhao[]
}

export type ManagedUser = {
  id: string
  email: string
  fullName?: string | null
  role: 'ADMIN' | 'MANAGER' | 'VIEWER'
  accessibleFarms: Array<{ id: string; name: string }>
  createdAt: string
}

type AuthMode = 'signup' | 'login'

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}

function AppShell() {
  const navigate = useNavigate()
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) ?? '')
  const [user, setUser] = useState<User | null>(null)
  const [farms, setFarms] = useState<Farm[]>([])
  const [selectedFarmId, setSelectedFarmId] = useState('')
  const [status, setStatus] = useState('Bem-vindo ao SafraPlan.')
  const [loading, setLoading] = useState(false)

  const selectedFarm = useMemo(
    () => farms.find((farm) => farm.id === selectedFarmId) ?? farms[0] ?? null,
    [farms, selectedFarmId],
  )

  useEffect(() => {
    if (!token) {
      setUser(null)
      setFarms([])
      setSelectedFarmId('')
      return
    }

    let cancelled = false

    async function bootstrap() {
      try {
        const [sessionResponse, farmsResponse] = await Promise.all([
          fetch(`${API_URL}/auth/me`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
          fetch(`${API_URL}/farms`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
        ])

        if (!sessionResponse.ok) {
          throw new Error('Sua sessao nao pode ser restaurada.')
        }

        const sessionData = (await sessionResponse.json()) as { user: User }

        if (!farmsResponse.ok) {
          throw new Error('Nao foi possivel carregar as fazendas.')
        }

        const farmsData = (await farmsResponse.json()) as { farms: Farm[] }

        if (!cancelled) {
          setUser(sessionData.user)
          setFarms(farmsData.farms)
          setSelectedFarmId((current) => current || farmsData.farms[0]?.id || '')
          setStatus(`Sessao ativa para ${sessionData.user.email}.`)
        }
      } catch (error) {
        if (!cancelled) {
          localStorage.removeItem(TOKEN_STORAGE_KEY)
          setToken('')
          setUser(null)
          setFarms([])
          setSelectedFarmId('')
          setStatus(error instanceof Error ? error.message : 'Falha ao recuperar sessao.')
        }
      }
    }

    void bootstrap()

    return () => {
      cancelled = true
    }
  }, [token])

  async function handleAuth(mode: AuthMode, event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)

    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') ?? '')
    const fullName = String(formData.get('fullName') ?? '')
    const password = String(formData.get('password') ?? '')
    setStatus(mode === 'signup' ? 'Criando acesso do produtor...' : 'Entrando no painel...')

    try {
      const response = await fetch(`${API_URL}/auth/${mode}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, fullName: fullName || undefined, password }),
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
      setStatus(mode === 'signup' ? 'Conta criada com sucesso.' : 'Login realizado com sucesso.')
      navigate('/dashboard')
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Erro inesperado na autenticacao.')
    } finally {
      setLoading(false)
    }
  }

  async function createFarm(input: {
    name: string
    city: string
    state: string
    cityCode: string
    stateCode: string
  }) {
    if (!token) {
      return
    }

    const response = await fetch(`${API_URL}/farms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(input),
    })

    const data = (await response.json()) as {
      farm?: Omit<Farm, 'talhoes'> & { talhoes?: Talhao[] }
      message?: string
    }

    if (!response.ok || !data.farm) {
      setStatus(data.message ?? 'Nao foi possivel cadastrar a fazenda.')
      return
    }

    const createdFarm: Farm = {
      ...data.farm,
      talhoes: data.farm.talhoes ?? [],
    }

    setFarms((current) => [createdFarm, ...current])
    setSelectedFarmId(createdFarm.id)
    setStatus(`Fazenda ${createdFarm.name} cadastrada com sucesso.`)
  }

  async function createTalhao(input: {
    farmId: string
    name: string
    colorHex: string
    cropType: string
    variety?: string
    soilType?: string
    areaHectares?: number
    centroidLatitude?: number
    centroidLongitude?: number
    geoJson: {
      type: 'Polygon'
      coordinates: number[][][]
    }
  }) {
    if (!token) {
      return
    }

    const response = await fetch(`${API_URL}/farms/talhoes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(input),
    })

    const data = (await response.json()) as {
      talhao?: Talhao
      message?: string
      issues?: { fieldErrors?: Record<string, string[]>; formErrors?: string[] }
    }

    if (!response.ok || !data.talhao) {
      setStatus(pickIssueMessage(data.issues) ?? data.message ?? 'Nao foi possivel cadastrar o talhao.')
      return
    }

    setFarms((current) =>
      current.map((farm) =>
        farm.id === input.farmId ? { ...farm, talhoes: [data.talhao!, ...farm.talhoes] } : farm,
      ),
    )
    setStatus(`Talhao ${data.talhao.name} criado com sucesso.`)
  }

  async function updateFarm(farmId: string, input: Partial<Pick<Farm, 'name' | 'city' | 'state' | 'cityCode' | 'stateCode'>>) {
    if (!token) {
      return
    }

    const response = await fetch(`${API_URL}/farms/${farmId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(input),
    })

    const data = (await response.json()) as { farm?: Farm; message?: string }

    if (!response.ok || !data.farm) {
      setStatus(data.message ?? 'Nao foi possivel atualizar a fazenda.')
      return
    }

    setFarms((current) => current.map((farm) => (farm.id === farmId ? { ...farm, ...data.farm!, talhoes: farm.talhoes } : farm)))
    setStatus(`Fazenda ${data.farm.name} atualizada com sucesso.`)
  }

  async function deleteFarm(farmId: string) {
    if (!token) {
      return
    }

    const response = await fetch(`${API_URL}/farms/${farmId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      const data = (await response.json().catch(() => ({ message: 'Nao foi possivel excluir a fazenda.' }))) as {
        message?: string
      }
      setStatus(data.message ?? 'Nao foi possivel excluir a fazenda.')
      return
    }

    setFarms((current) => {
      const next = current.filter((farm) => farm.id !== farmId)
      setSelectedFarmId((selected) => (selected === farmId ? next[0]?.id ?? '' : selected))
      return next
    })
    setStatus('Fazenda removida com sucesso.')
  }

  async function updateTalhao(
    farmId: string,
    talhaoId: string,
    input: Partial<Omit<Talhao, 'id'>> & {
      centroidLatitude?: number
      centroidLongitude?: number
      geoJson?: {
        type: 'Polygon'
        coordinates: number[][][]
      }
      areaHectares?: number
    },
  ) {
    if (!token) {
      return
    }

    const response = await fetch(`${API_URL}/farms/talhoes/${talhaoId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(input),
    })

    const data = (await response.json()) as {
      talhao?: Talhao
      message?: string
      issues?: { fieldErrors?: Record<string, string[]>; formErrors?: string[] }
    }

    if (!response.ok || !data.talhao) {
      setStatus(pickIssueMessage(data.issues) ?? data.message ?? 'Nao foi possivel atualizar o talhao.')
      return
    }

    setFarms((current) =>
      current.map((farm) =>
        farm.id === farmId
          ? {
              ...farm,
              talhoes: farm.talhoes.map((talhao) => (talhao.id === talhaoId ? data.talhao! : talhao)),
            }
          : farm,
      ),
    )
    setStatus(`Talhao ${data.talhao.name} atualizado com sucesso.`)
  }

  async function deleteTalhao(farmId: string, talhaoId: string) {
    if (!token) {
      return
    }

    const response = await fetch(`${API_URL}/farms/talhoes/${talhaoId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      const data = (await response.json().catch(() => ({ message: 'Nao foi possivel excluir o talhao.' }))) as {
        message?: string
      }
      setStatus(data.message ?? 'Nao foi possivel excluir o talhao.')
      return
    }

    setFarms((current) =>
      current.map((farm) =>
        farm.id === farmId
          ? {
              ...farm,
              talhoes: farm.talhoes.filter((talhao) => talhao.id !== talhaoId),
            }
          : farm,
      ),
    )
    setStatus('Talhao removido com sucesso.')
  }

  function logout() {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setToken('')
    setUser(null)
    setFarms([])
    setSelectedFarmId('')
    setStatus('Sessao encerrada.')
    navigate('/')
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          <LandingPage
            isAuthenticated={Boolean(user)}
            onGoToAuth={() => navigate('/auth')}
            onGoToDashboard={() => navigate('/dashboard')}
          />
        }
      />
      <Route
        path="/auth"
        element={
          user ? (
            <Navigate replace to="/dashboard" />
          ) : (
            <AuthPage loading={loading} onBack={() => navigate('/')} onSubmit={handleAuth} status={status} />
          )
        }
      />
      <Route
        path="/dashboard"
        element={
          user ? (
            <DashboardPage
              onDeleteFarm={deleteFarm}
              onDeleteTalhao={deleteTalhao}
              farms={farms}
              onCreateFarm={createFarm}
              onCreateTalhao={createTalhao}
              onLogout={logout}
              onSelectFarm={setSelectedFarmId}
              onUpdateFarm={updateFarm}
              onUpdateTalhao={updateTalhao}
              selectedFarmId={selectedFarm?.id ?? ''}
              status={status}
              token={token}
              user={user}
            />
          ) : (
            <Navigate replace to="/auth" />
          )
        }
      />
      <Route path="*" element={<Navigate replace to="/" />} />
    </Routes>
  )
}
