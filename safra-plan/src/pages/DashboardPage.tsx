import type { FormEvent } from 'react'
import { useEffect, useMemo, useState } from 'react'
import {
  CloudRain,
  Droplets,
  Gauge,
  LayoutGrid,
  Map,
  MapPinned,
  Pencil,
  ShieldCheck,
  Sprout,
  Thermometer,
  Tractor,
  Trash2,
  Users,
  Wind,
} from 'lucide-react'

import type { Farm, ManagedUser, Talhao, User } from '../App'
import { TalhaoLassoMap } from '../components/TalhaoLassoMap'

type Point = [number, number]
type ModuleId = 'mapa' | 'fazendas' | 'usuarios' | 'clima'
type StateOption = { id: number; name: string; code: string }
type CityOption = { id: number; name: string }
type MapLayerId = 'satellite' | 'streets' | 'terrain'
type AlertItem = {
  type: string
  severity: 'info' | 'warning' | 'critical'
  message: string
}
type WeatherPayload = {
  farm: { id: string; name: string; city: string | null; state: string | null }
  current: {
    time: string
    temperature_2m: number
    relative_humidity_2m: number
    wind_speed_10m: number
    rain: number
  }
  alerts?: AlertItem[]
}
type TalhaoForecastPayload = {
  talhao: {
    id: string
    name: string
    farmId: string
    farmName: string
    centroidLatitude: string | number | null
    centroidLongitude: string | number | null
  }
  current: WeatherPayload['current']
  hourly?: {
    time: string[]
    precipitation_probability?: number[]
    rain?: number[]
    wind_speed_10m?: number[]
    temperature_2m?: number[]
  }
  alerts: AlertItem[]
}
type FarmDashboardPayload = {
  farm: { id: string; name: string; city: string | null; state: string | null }
  totalAreaHectares: number
  activeAlerts: Array<{
    talhaoId: string
    talhaoName: string
    alerts: AlertItem[]
  }>
}

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3333/api'
const TALHAO_COLORS = ['#16a34a', '#15803d', '#65a30d', '#ca8a04', '#b45309', '#0f766e', '#2563eb', '#be123c']
const WEATHER_POLL_MS = 5 * 60 * 1000
const MAP_LAYERS: Record<
  MapLayerId,
  {
    label: string
    url: string
    attribution: string
    maxZoom?: number
  }
> = {
  satellite: {
    label: 'Satelite real',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
    maxZoom: 19,
  },
  streets: {
    label: 'Ruas',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
  },
  terrain: {
    label: 'Terreno',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenTopoMap contributors',
    maxZoom: 17,
  },
}

export function DashboardPage({
  farms,
  selectedFarmId,
  status,
  token,
  user,
  onSelectFarm,
  onCreateFarm,
  onUpdateFarm,
  onDeleteFarm,
  onCreateTalhao,
  onUpdateTalhao,
  onDeleteTalhao,
  onLogout,
}: {
  farms: Farm[]
  selectedFarmId: string
  status: string
  token: string
  user: User
  onSelectFarm: (farmId: string) => void
  onCreateFarm: (input: {
    name: string
    city: string
    state: string
    cityCode: string
    stateCode: string
  }) => Promise<void>
  onUpdateFarm: (
    farmId: string,
    input: Partial<Pick<Farm, 'name' | 'city' | 'state' | 'cityCode' | 'stateCode'>>,
  ) => Promise<void>
  onDeleteFarm: (farmId: string) => Promise<void>
  onCreateTalhao: (input: {
    farmId: string
    name: string
    colorHex: string
    cropType: string
    variety?: string
    soilType?: string
    areaHectares?: number
    centroidLatitude?: number
    centroidLongitude?: number
    geoJson: { type: 'Polygon'; coordinates: number[][][] }
  }) => Promise<void>
  onUpdateTalhao: (
    farmId: string,
    talhaoId: string,
    input: Partial<Omit<Talhao, 'id'>> & {
      centroidLatitude?: number
      centroidLongitude?: number
      geoJson?: { type: 'Polygon'; coordinates: number[][][] }
      areaHectares?: number
    },
  ) => Promise<void>
  onDeleteTalhao: (farmId: string, talhaoId: string) => Promise<void>
  onLogout: () => void
}) {
  const [activeModule, setActiveModule] = useState<ModuleId>('mapa')
  const [states, setStates] = useState<StateOption[]>([])
  const [cities, setCities] = useState<CityOption[]>([])
  const [users, setUsers] = useState<ManagedUser[]>([])
  const [weather, setWeather] = useState<WeatherPayload | null>(null)
  const [farmDashboard, setFarmDashboard] = useState<FarmDashboardPayload | null>(null)
  const [talhaoForecast, setTalhaoForecast] = useState<TalhaoForecastPayload | null>(null)
  const [farmName, setFarmName] = useState('')
  const [farmStateCode, setFarmStateCode] = useState('DF')
  const [farmCityCode, setFarmCityCode] = useState('')
  const [editingFarmId, setEditingFarmId] = useState('')
  const [talhaoName, setTalhaoName] = useState('')
  const [cropType, setCropType] = useState('Soja')
  const [variety, setVariety] = useState('')
  const [soilType, setSoilType] = useState('Latossolo vermelho')
  const [talhaoColorHex, setTalhaoColorHex] = useState(TALHAO_COLORS[0])
  const [lassoPoints, setLassoPoints] = useState<Point[]>([])
  const [selectedTalhaoId, setSelectedTalhaoId] = useState('')
  const [editingTalhaoId, setEditingTalhaoId] = useState('')
  const [managedUserName, setManagedUserName] = useState('')
  const [managedUserEmail, setManagedUserEmail] = useState('')
  const [managedUserPassword, setManagedUserPassword] = useState('')
  const [managedUserRole, setManagedUserRole] = useState<'ADMIN' | 'MANAGER' | 'VIEWER'>('VIEWER')
  const [managedUserFarmIds, setManagedUserFarmIds] = useState<string[]>([])
  const [mapLayerId, setMapLayerId] = useState<MapLayerId>('satellite')
  const [ndviEnabled, setNdviEnabled] = useState(false)
  const [ndviOpacity, setNdviOpacity] = useState(0.45)
  const [ndviTileUrl, setNdviTileUrl] = useState(
    'https://tiles.stadiamaps.com/tiles/stamen_terrain_labels/{z}/{x}/{y}.png',
  )
  const [moduleStatus, setModuleStatus] = useState(status)
  const [lastWeatherRefreshAt, setLastWeatherRefreshAt] = useState<string | null>(null)

  const selectedFarm = farms.find((farm) => farm.id === selectedFarmId) ?? farms[0] ?? null
  const selectedTalhao = selectedFarm?.talhoes.find((talhao) => talhao.id === selectedTalhaoId) ?? null
  const editingTalhao = selectedFarm?.talhoes.find((talhao) => talhao.id === editingTalhaoId) ?? null
  const areaHectares = useMemo(() => calculateAreaHectares(lassoPoints), [lassoPoints])
  const selectedState = states.find((state) => state.code === farmStateCode) ?? null
  const selectedCity = cities.find((city) => String(city.id) === farmCityCode) ?? null

  useEffect(() => {
    setModuleStatus(status)
  }, [status])

  useEffect(() => {
    async function loadStates() {
      const response = await fetch(`${API_URL}/locations/states`)
      const data = (await response.json()) as { states: StateOption[] }
      setStates(data.states)
    }

    void loadStates()
  }, [])

  useEffect(() => {
    if (!farmStateCode) {
      setCities([])
      setFarmCityCode('')
      return
    }

    async function loadCities() {
      const response = await fetch(`${API_URL}/locations/states/${farmStateCode}/cities`)
      const data = (await response.json()) as { cities: CityOption[] }
      setCities(data.cities)
      setFarmCityCode((current) => current || String(data.cities[0]?.id ?? ''))
    }

    void loadCities()
  }, [farmStateCode])

  useEffect(() => {
    if (!token) {
      return
    }

    async function loadUsers() {
      const response = await fetch(`${API_URL}/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      if (!response.ok) {
        return
      }
      const data = (await response.json()) as { users: ManagedUser[] }
      setUsers(data.users)
    }

    void loadUsers()
  }, [token, farms.length])

  useEffect(() => {
    if (!token || !selectedFarm?.id) {
      setWeather(null)
      return
    }

    async function loadWeather() {
      const response = await fetch(`${API_URL}/weather/current?farmId=${selectedFarm.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      if (!response.ok) {
        setWeather(null)
        return
      }
      const data = (await response.json()) as WeatherPayload
      setWeather(data)
      setLastWeatherRefreshAt(new Date().toISOString())
    }

    void loadWeather()
    const interval = window.setInterval(() => {
      void loadWeather()
    }, WEATHER_POLL_MS)

    return () => window.clearInterval(interval)
  }, [selectedFarm?.id, token])

  useEffect(() => {
    if (!token || !selectedFarm?.id) {
      setFarmDashboard(null)
      return
    }

    async function loadFarmDashboard() {
      const response = await fetch(`${API_URL}/farms/${selectedFarm.id}/dashboard`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      if (!response.ok) {
        setFarmDashboard(null)
        return
    }
    const data = (await response.json()) as FarmDashboardPayload
      setFarmDashboard(data)
    }

    void loadFarmDashboard()
    const interval = window.setInterval(() => {
      void loadFarmDashboard()
    }, WEATHER_POLL_MS)

    return () => window.clearInterval(interval)
  }, [selectedFarm?.id, token, farms.length])

  useEffect(() => {
    if (!token || !selectedTalhaoId) {
      setTalhaoForecast(null)
      return
    }

    async function loadTalhaoForecast() {
      const response = await fetch(`${API_URL}/weather/talhoes/${selectedTalhaoId}/forecast`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      if (!response.ok) {
        setTalhaoForecast(null)
        return
      }
      const data = (await response.json()) as TalhaoForecastPayload
      setTalhaoForecast(data)
    }

    void loadTalhaoForecast()
    const interval = window.setInterval(() => {
      void loadTalhaoForecast()
    }, WEATHER_POLL_MS)

    return () => window.clearInterval(interval)
  }, [selectedTalhaoId, token])

  useEffect(() => {
    if (!selectedFarm) {
      return
    }

    if (editingFarmId) {
      const farmToEdit = farms.find((farm) => farm.id === editingFarmId)
      if (!farmToEdit) {
        return
      }
      setFarmName(farmToEdit.name)
      setFarmStateCode(farmToEdit.stateCode ?? 'DF')
      setFarmCityCode(farmToEdit.cityCode ?? '')
      return
    }

    setFarmName('')
    setFarmStateCode(selectedFarm.stateCode ?? 'DF')
    setFarmCityCode(selectedFarm.cityCode ?? '')
  }, [editingFarmId, farms, selectedFarm])

  useEffect(() => {
    if (!editingTalhao) {
      setTalhaoName('')
      setCropType('Soja')
      setVariety('')
      setSoilType('Latossolo vermelho')
      setTalhaoColorHex(TALHAO_COLORS[0])
      setLassoPoints([])
      return
    }

    setTalhaoName(editingTalhao.name)
    setCropType(editingTalhao.cropType)
    setVariety(editingTalhao.variety ?? '')
    setSoilType(editingTalhao.soilType ?? '')
    setTalhaoColorHex(editingTalhao.colorHex)
    setLassoPoints(editingTalhao.geoJson.coordinates[0].slice(0, -1).map(([lng, lat]) => [lat, lng]))
    setSelectedTalhaoId(editingTalhao.id)
    setActiveModule('mapa')
  }, [editingTalhao])

  async function submitFarm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!selectedState || !selectedCity) {
      setModuleStatus('Selecione estado e cidade antes de salvar a fazenda.')
      return
    }

    const payload = {
      name: farmName,
      city: selectedCity.name,
      state: selectedState.name,
      cityCode: String(selectedCity.id),
      stateCode: selectedState.code,
    }

    if (editingFarmId) {
      await onUpdateFarm(editingFarmId, payload)
      setEditingFarmId('')
    } else {
      await onCreateFarm(payload)
    }

    setFarmName('')
  }

  async function submitTalhao(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!selectedFarm || lassoPoints.length < 3) {
      setModuleStatus('Selecione uma fazenda e crie ao menos 3 pontos no mapa.')
      return
    }

    const closedPoints = closePolygon(lassoPoints)
    const payload = {
      name: talhaoName,
      colorHex: talhaoColorHex,
      cropType,
      variety: variety || undefined,
      soilType: soilType || undefined,
      geoJson: {
        type: 'Polygon' as const,
        coordinates: [closedPoints.map(([lat, lng]) => [lng, lat])],
      },
    }

    if (editingTalhaoId) {
      await onUpdateTalhao(selectedFarm.id, editingTalhaoId, payload)
      setEditingTalhaoId('')
    } else {
      await onCreateTalhao({
        farmId: selectedFarm.id,
        ...payload,
      })
    }

    setTalhaoName('')
    setVariety('')
    setSoilType('Latossolo vermelho')
    setTalhaoColorHex(TALHAO_COLORS[0])
    setLassoPoints([])
  }

  async function submitManagedUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const response = await fetch(`${API_URL}/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        fullName: managedUserName,
        email: managedUserEmail,
        password: managedUserPassword,
        role: managedUserRole,
        accessibleFarmIds: managedUserFarmIds,
      }),
    })

    const data = (await response.json()) as { user?: ManagedUser; message?: string }

    if (!response.ok || !data.user) {
      setModuleStatus(data.message ?? 'Nao foi possivel criar o usuario.')
      return
    }

    setUsers((current) => [data.user!, ...current])
    setManagedUserName('')
    setManagedUserEmail('')
    setManagedUserPassword('')
    setManagedUserFarmIds([])
    setModuleStatus(`Usuario ${data.user.fullName ?? data.user.email} criado com sucesso.`)
  }

  const filteredTalhoes = selectedFarm
    ? selectedTalhaoId
      ? selectedFarm.talhoes.filter((talhao) => talhao.id === selectedTalhaoId)
      : selectedFarm.talhoes
    : []

  const farmPolygons = filteredTalhoes.map((talhao) => ({
    id: talhao.id,
    name: talhao.name,
    colorHex: talhao.colorHex,
    coordinates: talhao.geoJson.coordinates,
  }))

  const mapFocusCoordinates = useMemo(() => {
    const visibleTalhoes = selectedTalhao ? [selectedTalhao] : selectedFarm?.talhoes ?? []
    return visibleTalhoes.flatMap((talhao) =>
      talhao.geoJson.coordinates[0].map(([lng, lat]) => [lat, lng] as Point),
    )
  }, [selectedFarm, selectedTalhao])

  const activeAlertCount =
    farmDashboard?.activeAlerts.reduce((sum, talhaoAlert) => sum + talhaoAlert.alerts.length, 0) ?? 0
  const totalAreaLabel = `${Number(farmDashboard?.totalAreaHectares ?? 0).toFixed(2)} ha`
  const currentMapLayer = MAP_LAYERS[mapLayerId]

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(114,133,77,0.28),_transparent_26%),linear-gradient(180deg,_#f4f0df_0%,_#ebe1c7_100%)] text-stone-950">
      <section className="grid min-h-screen lg:grid-cols-[280px_1fr]">
        <aside className="border-r border-white/30 bg-[linear-gradient(180deg,_#24321d_0%,_#1a2416_100%)] px-6 py-7 text-stone-100">
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-xl shadow-black/10">
            <p className="text-xs font-semibold uppercase tracking-[0.34em] text-lime-200/80">SafraPlan</p>
            <h1 className="mt-4 font-display text-4xl">Operacao agro</h1>
            <p className="mt-3 text-sm leading-6 text-stone-300">
              Painel de campo para clima, fazendas, usuarios e talhoes no mapa.
            </p>
          </div>

          <nav className="mt-8 space-y-3">
            {[
              { id: 'mapa', label: 'Mapa', icon: MapPinned },
              { id: 'fazendas', label: 'Fazendas', icon: Tractor },
              { id: 'usuarios', label: 'Usuarios', icon: Users },
              { id: 'clima', label: 'Clima', icon: CloudRain },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                className={`flex w-full items-center gap-3 rounded-[1.4rem] px-4 py-3 text-left text-sm font-semibold transition ${
                  activeModule === id
                    ? 'bg-[#dce8b2] text-stone-950 shadow-lg shadow-lime-900/10'
                    : 'bg-white/6 text-stone-100 hover:bg-white/12'
                }`}
                onClick={() => setActiveModule(id as ModuleId)}
                type="button"
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </nav>

          <div className="mt-8 rounded-[1.6rem] border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Sessao</p>
            <p className="mt-2 font-semibold text-stone-50">{user.fullName ?? user.email}</p>
            <p className="mt-1 text-sm text-stone-300">{user.role ?? 'ADMIN'}</p>
          </div>

          <button
            className="mt-8 w-full rounded-[1.4rem] border border-white/15 px-4 py-3 text-sm font-semibold text-stone-100 transition hover:bg-white/8"
            onClick={onLogout}
            type="button"
          >
            Sair
          </button>
        </aside>

        <section className="px-5 py-5 lg:px-8 lg:py-7">
          <header className="mb-6 overflow-hidden rounded-[2rem] border border-white/50 bg-[linear-gradient(120deg,_rgba(255,255,255,0.88),_rgba(248,242,224,0.82))] px-6 py-6 shadow-xl shadow-stone-900/5">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-stone-500">Central da safra</p>
                <h2 className="mt-3 font-display text-4xl text-stone-900 md:text-5xl">
                  {activeModule === 'mapa'
                    ? 'Mapa operacional'
                    : activeModule === 'fazendas'
                      ? 'Gestao de fazendas'
                      : activeModule === 'usuarios'
                        ? 'Permissoes de acesso'
                        : 'Clima e leitura de campo'}
                </h2>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-stone-700">{moduleStatus}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <HeroMetric icon={LayoutGrid} label="Fazendas" value={String(farms.length)} />
                <HeroMetric icon={Map} label="Talhoes" value={String(farms.reduce((sum, farm) => sum + farm.talhoes.length, 0))} />
                <HeroMetric icon={Gauge} label="Area monitorada" value={totalAreaLabel} />
              </div>
            </div>
          </header>
          {activeModule === 'mapa' ? (
            <div className="space-y-5">
              <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
                <div className="rounded-[2rem] border border-white/50 bg-white/85 p-5 shadow-lg shadow-stone-900/5">
                  <SectionHeader icon={CloudRain} eyebrow="Tempo real" title="Clima da fazenda em foco" />
                  {weather ? (
                    <div className="mt-5 grid gap-3 sm:grid-cols-4">
                      <Metric icon={Thermometer} label="Temperatura" value={`${weather.current.temperature_2m} °C`} />
                      <Metric icon={Droplets} label="Umidade" value={`${weather.current.relative_humidity_2m}%`} />
                      <Metric icon={Wind} label="Vento" value={`${weather.current.wind_speed_10m} km/h`} />
                      <Metric icon={CloudRain} label="Chuva" value={`${weather.current.rain} mm`} />
                    </div>
                  ) : (
                    <p className="mt-4 text-sm text-stone-600">Selecione uma fazenda com cidade configurada para puxar o clima atual acima do mapa.</p>
                  )}
                </div>

                <div className="rounded-[2rem] border border-white/50 bg-white/85 p-5 shadow-lg shadow-stone-900/5">
                  <SectionHeader icon={Gauge} eyebrow="Visualizacao" title="Filtros do mapa" />
                  <div className="mt-5 grid gap-3">
                    <select
                      className="rounded-[1.2rem] border border-stone-300 bg-white px-4 py-3 text-sm"
                      value={selectedFarm?.id ?? ''}
                      onChange={(event) => {
                        onSelectFarm(event.target.value)
                        setSelectedTalhaoId('')
                      }}
                    >
                      <option value="">Selecione a fazenda</option>
                      {farms.map((farm) => (
                        <option key={farm.id} value={farm.id}>
                          {farm.name}
                        </option>
                      ))}
                    </select>
                    <select className="rounded-[1.2rem] border border-stone-300 bg-white px-4 py-3 text-sm" value={selectedTalhaoId} onChange={(event) => setSelectedTalhaoId(event.target.value)}>
                      <option value="">Todos os talhoes</option>
                      {(selectedFarm?.talhoes ?? []).map((talhao) => (
                        <option key={talhao.id} value={talhao.id}>
                          {talhao.name}
                        </option>
                      ))}
                    </select>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <MiniStat label="Area total" value={totalAreaLabel} />
                      <MiniStat label="Alertas ativos" value={String(activeAlertCount)} />
                    </div>
                    <select
                      className="rounded-[1.2rem] border border-stone-300 bg-white px-4 py-3 text-sm"
                      value={mapLayerId}
                      onChange={(event) => setMapLayerId(event.target.value as MapLayerId)}
                    >
                      {Object.entries(MAP_LAYERS).map(([value, option]) => (
                        <option key={value} value={value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <div className="rounded-[1.2rem] bg-stone-100 px-4 py-3 text-xs font-medium text-stone-600">
                      Alertas e clima atualizados automaticamente a cada 5 minutos.
                      {lastWeatherRefreshAt ? ` Ultima leitura: ${new Date(lastWeatherRefreshAt).toLocaleTimeString('pt-BR')}.` : ''}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
                <div className="rounded-[2rem] border border-white/50 bg-white/85 p-5 shadow-lg shadow-stone-900/5">
                  <SectionHeader icon={Map} eyebrow="NDVI placeholder" title="Camada de satelite preparada" />
                  <div className="mt-5 space-y-3">
                    <label className="flex items-center justify-between rounded-[1.2rem] border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700">
                      <span>Ativar sobreposicao NDVI</span>
                      <input checked={ndviEnabled} onChange={(event) => setNdviEnabled(event.target.checked)} type="checkbox" />
                    </label>
                    <input className="w-full rounded-[1.2rem] border border-stone-300 bg-white px-4 py-3 text-sm" onChange={(event) => setNdviTileUrl(event.target.value)} placeholder="URL XYZ da camada NDVI" value={ndviTileUrl} />
                    <label className="block rounded-[1.2rem] border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700">
                      Opacidade da camada
                      <input className="mt-3 w-full" max="1" min="0.1" onChange={(event) => setNdviOpacity(Number(event.target.value))} step="0.05" type="range" value={ndviOpacity} />
                    </label>
                  </div>
                </div>

                <div className="rounded-[2rem] border border-white/50 bg-white/85 p-5 shadow-lg shadow-stone-900/5">
                  <SectionHeader icon={CloudRain} eyebrow="Talhao localizado" title="Clima pelo centroid do poligono" />
                  {talhaoForecast ? (
                    <div className="mt-5 space-y-4">
                      <div className="grid gap-3 sm:grid-cols-4">
                        <Metric icon={Thermometer} label="Temperatura" value={`${talhaoForecast.current.temperature_2m} °C`} />
                        <Metric icon={Droplets} label="Umidade" value={`${talhaoForecast.current.relative_humidity_2m}%`} />
                        <Metric icon={Wind} label="Vento" value={`${talhaoForecast.current.wind_speed_10m} km/h`} />
                        <Metric icon={CloudRain} label="Chuva" value={`${talhaoForecast.current.rain} mm`} />
                      </div>
                      <AlertList alerts={talhaoForecast.alerts} emptyMessage="Nenhum alerta relevante no momento para este talhao." />
                    </div>
                  ) : (
                    <p className="mt-4 text-sm text-stone-600">Selecione um talhao para ver a previsao puxada pelo centroid do poligono.</p>
                  )}
                </div>
              </div>

              <div className="grid gap-5 2xl:grid-cols-[1fr_380px]">
                <div className="overflow-hidden rounded-[2rem] border border-white/50 bg-white/85 p-3 shadow-lg shadow-stone-900/5">
                  <div className="mb-3 flex flex-col gap-3 px-3 pt-2 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">Mapa operacional</p>
                      <p className="mt-1 text-sm text-stone-700">Clique para soltar os pontos do laco. O backend recalcula area e centroid via PostGIS.</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: talhaoColorHex }} />
                      <div className="rounded-full bg-stone-900 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-stone-50">
                        {areaHectares.toFixed(2)} ha
                      </div>
                    </div>
                  </div>
                  <div className="h-[42rem] overflow-hidden rounded-[1.5rem]">
                    <TalhaoLassoMap
                      farmPolygons={farmPolygons}
                      focusCoordinates={mapFocusCoordinates}
                      baseLayer={{
                        url: currentMapLayer.url,
                        attribution: currentMapLayer.attribution,
                        maxZoom: currentMapLayer.maxZoom,
                      }}
                      ndviOverlay={{ enabled: ndviEnabled, url: ndviTileUrl, opacity: ndviOpacity }}
                      points={lassoPoints}
                      selectedTalhaoId={selectedTalhaoId}
                      setPoints={setLassoPoints}
                      onSelectTalhao={setSelectedTalhaoId}
                      sketchColor={talhaoColorHex}
                    />
                  </div>
                </div>

                <div className="space-y-5">
                  <form className="rounded-[2rem] border border-white/50 bg-white/85 p-5 shadow-lg shadow-stone-900/5" onSubmit={(event) => void submitTalhao(event)}>
                    <SectionHeader icon={Sprout} eyebrow="Talhao" title={editingTalhaoId ? 'Editar talhao' : 'Novo talhao'} />
                    <div className="mt-5 space-y-3">
                      <input className="w-full rounded-[1.2rem] border border-stone-300 bg-white px-4 py-3 text-sm" placeholder="Nome do talhao" value={talhaoName} onChange={(event) => setTalhaoName(event.target.value)} required />
                      <input className="w-full rounded-[1.2rem] border border-stone-300 bg-white px-4 py-3 text-sm" placeholder="Cultura" value={cropType} onChange={(event) => setCropType(event.target.value)} required />
                      <input className="w-full rounded-[1.2rem] border border-stone-300 bg-white px-4 py-3 text-sm" placeholder="Variedade" value={variety} onChange={(event) => setVariety(event.target.value)} />
                      <input className="w-full rounded-[1.2rem] border border-stone-300 bg-white px-4 py-3 text-sm" placeholder="Tipo de solo" value={soilType} onChange={(event) => setSoilType(event.target.value)} />
                      <ColorPicker value={talhaoColorHex} onChange={setTalhaoColorHex} />
                      <div className="rounded-[1.2rem] bg-stone-100 px-4 py-3 text-sm text-stone-700">{lassoPoints.length} ponto(s) no laco atual</div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <button className="rounded-[1.2rem] border border-stone-300 px-4 py-3 text-sm font-semibold text-stone-800" onClick={() => setLassoPoints((current) => current.slice(0, -1))} type="button">Desfazer ponto</button>
                        <button className="rounded-[1.2rem] border border-stone-300 px-4 py-3 text-sm font-semibold text-stone-800" onClick={() => setLassoPoints([])} type="button">Limpar laco</button>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <button className="rounded-[1.2rem] bg-[#2d4a27] px-4 py-3 text-sm font-semibold text-stone-50 disabled:opacity-50" disabled={!selectedFarm || lassoPoints.length < 3}>
                          {editingTalhaoId ? 'Atualizar talhao' : 'Salvar talhao'}
                        </button>
                        {editingTalhaoId ? <button className="rounded-[1.2rem] border border-stone-300 px-4 py-3 text-sm font-semibold text-stone-800" onClick={() => setEditingTalhaoId('')} type="button">Cancelar edicao</button> : null}
                      </div>
                    </div>
                  </form>
                  <div className="rounded-[2rem] border border-white/50 bg-white/85 p-5 shadow-lg shadow-stone-900/5">
                    <SectionHeader icon={Map} eyebrow="Camadas" title="Talhoes da fazenda" />
                    <div className="mt-5 space-y-3">
                      {filteredTalhoes.length ? (
                        filteredTalhoes.map((talhao) => (
                          <article key={talhao.id} className="rounded-[1.4rem] border border-stone-200 bg-stone-50 p-4">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <div className="flex items-center gap-3">
                                  <span className="h-3 w-3 rounded-full border border-black/10" style={{ backgroundColor: talhao.colorHex }} />
                                  <h3 className="font-semibold text-stone-900">{talhao.name}</h3>
                                </div>
                                <p className="mt-2 text-sm text-stone-600">{talhao.cropType}</p>
                                <p className="mt-1 text-xs uppercase tracking-[0.2em] text-stone-500">{Number(talhao.areaHectares ?? 0).toFixed(2)} ha</p>
                              </div>
                              <div className="flex gap-2">
                                <IconButton icon={Pencil} label="Editar" onClick={() => setEditingTalhaoId(talhao.id)} />
                                <IconButton icon={Trash2} label="Apagar" onClick={() => void onDeleteTalhao(selectedFarm!.id, talhao.id)} />
                              </div>
                            </div>
                          </article>
                        ))
                      ) : (
                        <p className="text-sm text-stone-600">Ainda nao existem talhoes nessa visualizacao.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {activeModule === 'fazendas' ? (
            <div className="grid gap-5 xl:grid-cols-[390px_1fr]">
              <form className="rounded-[2rem] border border-white/50 bg-white/85 p-5 shadow-lg shadow-stone-900/5" onSubmit={(event) => void submitFarm(event)}>
                <SectionHeader icon={Tractor} eyebrow="Cadastro" title={editingFarmId ? 'Editar fazenda' : 'Nova fazenda'} />
                <div className="mt-5 space-y-3">
                  <input className="w-full rounded-[1.2rem] border border-stone-300 bg-white px-4 py-3 text-sm" placeholder="Nome da fazenda" value={farmName} onChange={(event) => setFarmName(event.target.value)} required />
                  <select className="w-full rounded-[1.2rem] border border-stone-300 bg-white px-4 py-3 text-sm" value={farmStateCode} onChange={(event) => setFarmStateCode(event.target.value)}>
                    {states.map((state) => (
                      <option key={state.code} value={state.code}>
                        {state.name}
                      </option>
                    ))}
                  </select>
                  <select className="w-full rounded-[1.2rem] border border-stone-300 bg-white px-4 py-3 text-sm" value={farmCityCode} onChange={(event) => setFarmCityCode(event.target.value)}>
                    {cities.map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.name}
                      </option>
                    ))}
                  </select>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <button className="rounded-[1.2rem] bg-stone-900 px-4 py-3 text-sm font-semibold text-stone-50">{editingFarmId ? 'Atualizar fazenda' : 'Salvar fazenda'}</button>
                    {editingFarmId ? <button className="rounded-[1.2rem] border border-stone-300 px-4 py-3 text-sm font-semibold text-stone-800" onClick={() => setEditingFarmId('')} type="button">Cancelar</button> : null}
                  </div>
                </div>
              </form>

              <div className="rounded-[2rem] border border-white/50 bg-white/85 p-5 shadow-lg shadow-stone-900/5">
                <SectionHeader icon={MapPinned} eyebrow="Patrimonio rural" title="Fazendas cadastradas" />
                <div className="mt-5 grid gap-4 lg:grid-cols-2">
                  {farms.map((farm) => (
                    <article key={farm.id} className={`rounded-[1.6rem] border p-5 transition ${farm.id === selectedFarm?.id ? 'border-emerald-900 bg-[linear-gradient(180deg,_#284126_0%,_#1e311c_100%)] text-stone-50' : 'border-stone-200 bg-stone-50'}`}>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-semibold">{farm.name}</h3>
                          <p className="mt-2 text-sm opacity-85">{[farm.city, farm.state].filter(Boolean).join(' • ')}</p>
                        </div>
                        <div className="flex gap-2">
                          <IconButton icon={Pencil} label="Editar" onClick={() => setEditingFarmId(farm.id)} inverse={farm.id === selectedFarm?.id} />
                          <IconButton icon={Trash2} label="Apagar" onClick={() => void onDeleteFarm(farm.id)} inverse={farm.id === selectedFarm?.id} />
                        </div>
                      </div>
                      <div className="mt-5 flex items-center justify-between gap-3">
                        <div className="text-sm opacity-80">{farm.talhoes.length} talhao(es)</div>
                        <button
                          className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] ${farm.id === selectedFarm?.id ? 'bg-[#dce8b2] text-stone-950' : 'bg-stone-900 text-stone-50'}`}
                          onClick={() => {
                            onSelectFarm(farm.id)
                            setActiveModule('mapa')
                            setSelectedTalhaoId('')
                          }}
                          type="button"
                        >
                          Ver no mapa
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {activeModule === 'usuarios' ? (
            <div className="grid gap-5 xl:grid-cols-[390px_1fr]">
              <form className="rounded-[2rem] border border-white/50 bg-white/85 p-5 shadow-lg shadow-stone-900/5" onSubmit={(event) => void submitManagedUser(event)}>
                <SectionHeader icon={Users} eyebrow="Equipe" title="Novo usuario" />
                <div className="mt-5 space-y-3">
                  <input className="w-full rounded-[1.2rem] border border-stone-300 bg-white px-4 py-3 text-sm" placeholder="Nome completo" value={managedUserName} onChange={(event) => setManagedUserName(event.target.value)} required />
                  <input className="w-full rounded-[1.2rem] border border-stone-300 bg-white px-4 py-3 text-sm" placeholder="E-mail" value={managedUserEmail} onChange={(event) => setManagedUserEmail(event.target.value)} type="email" required />
                  <input className="w-full rounded-[1.2rem] border border-stone-300 bg-white px-4 py-3 text-sm" placeholder="Senha" value={managedUserPassword} onChange={(event) => setManagedUserPassword(event.target.value)} type="password" minLength={8} required />
                  <select className="w-full rounded-[1.2rem] border border-stone-300 bg-white px-4 py-3 text-sm" value={managedUserRole} onChange={(event) => setManagedUserRole(event.target.value as 'ADMIN' | 'MANAGER' | 'VIEWER')}>
                    <option value="VIEWER">Viewer</option>
                    <option value="MANAGER">Manager</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                  <div className="rounded-[1.2rem] border border-stone-200 bg-stone-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">Fazendas permitidas</p>
                    <div className="mt-3 space-y-2">
                      {farms.map((farm) => (
                        <label key={farm.id} className="flex items-center gap-2 text-sm text-stone-700">
                          <input checked={managedUserFarmIds.includes(farm.id)} onChange={(event) => setManagedUserFarmIds((current) => event.target.checked ? [...current, farm.id] : current.filter((farmId) => farmId !== farm.id))} type="checkbox" />
                          {farm.name}
                        </label>
                      ))}
                    </div>
                  </div>
                  <button className="w-full rounded-[1.2rem] bg-stone-900 px-4 py-3 text-sm font-semibold text-stone-50">Criar usuario</button>
                </div>
              </form>
              <div className="rounded-[2rem] border border-white/50 bg-white/85 p-5 shadow-lg shadow-stone-900/5">
                <SectionHeader icon={ShieldCheck} eyebrow="Controle" title="Usuarios e permissoes" />
                <div className="mt-5 space-y-3">
                  {users.map((managedUser) => (
                    <div key={managedUser.id} className="rounded-[1.5rem] border border-stone-200 bg-stone-50 px-4 py-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="font-semibold text-stone-900">{managedUser.fullName ?? managedUser.email}</div>
                          <div className="text-sm text-stone-600">{managedUser.email}</div>
                        </div>
                        <div className="rounded-full bg-stone-900 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-stone-50">{managedUser.role}</div>
                      </div>
                      <div className="mt-3 text-xs uppercase tracking-[0.2em] text-stone-500">Fazendas visiveis</div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {managedUser.accessibleFarms.map((farm) => (
                          <span key={farm.id} className="rounded-full bg-white px-3 py-1 text-xs text-stone-700">
                            {farm.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {activeModule === 'clima' ? (
            <div className="space-y-5">
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                <Metric icon={Tractor} label="Fazenda atual" value={weather?.farm.name ?? 'Selecione uma fazenda'} />
                <Metric icon={MapPinned} label="Cidade" value={weather?.farm.city ?? 'Sem cidade'} />
                <Metric icon={Thermometer} label="Temperatura" value={weather ? `${weather.current.temperature_2m} °C` : '--'} />
                <Metric icon={Droplets} label="Umidade" value={weather ? `${weather.current.relative_humidity_2m}%` : '--'} />
              </div>
              <div className="grid gap-5 lg:grid-cols-3">
                <ClimateCard title="Leitura rapida" value={weather ? `${weather.current.rain} mm` : '--'} subtitle="Chuva no momento" />
                <ClimateCard title="Vento" value={weather ? `${weather.current.wind_speed_10m} km/h` : '--'} subtitle="Impacto na operacao" />
                <ClimateCard title="Alertas" value={String(activeAlertCount)} subtitle="Alertas meteorologicos ativos nos talhoes" />
              </div>
              <div className="rounded-[2rem] border border-white/50 bg-white/85 p-5 shadow-lg shadow-stone-900/5">
                <SectionHeader icon={CloudRain} eyebrow="Monitoramento" title="Alertas ativos por talhao" />
                <div className="mt-5 space-y-3">
                  {farmDashboard?.activeAlerts.some((item) => item.alerts.length) ? (
                    farmDashboard.activeAlerts
                      .filter((item) => item.alerts.length)
                      .map((item) => (
                        <article key={item.talhaoId} className="rounded-[1.4rem] border border-stone-200 bg-stone-50 p-4">
                          <h3 className="font-semibold text-stone-900">{item.talhaoName}</h3>
                          <AlertList alerts={item.alerts} emptyMessage="Sem alertas para este talhao." />
                        </article>
                      ))
                  ) : (
                    <p className="text-sm text-stone-600">Nenhum alerta meteorologico ativo para a fazenda selecionada.</p>
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </section>
      </section>
    </main>
  )
}

function closePolygon(points: Point[]) {
  if (!points.length) {
    return points
  }
  const [firstLat, firstLng] = points[0]
  const [lastLat, lastLng] = points[points.length - 1]
  if (firstLat === lastLat && firstLng === lastLng) {
    return points
  }
  return [...points, points[0]]
}

function calculateAreaHectares(points: Point[]) {
  if (points.length < 3) {
    return 0
  }
  const earthRadius = 6378137
  const projected = points.map(([lat, lng]) => {
    const x = (lng * Math.PI * earthRadius) / 180
    const y = Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * earthRadius
    return [x, y] as const
  })
  let area = 0
  for (let index = 0; index < projected.length; index += 1) {
    const [x1, y1] = projected[index]
    const [x2, y2] = projected[(index + 1) % projected.length]
    area += x1 * y2 - x2 * y1
  }
  return Math.abs(area / 2) / 10000
}

function SectionHeader({ icon: Icon, eyebrow, title }: { icon: typeof Tractor; eyebrow: string; title: string }) {
  return (
    <div className="flex items-center gap-4">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#eef4dc] text-[#2d4a27]">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">{eyebrow}</p>
        <h3 className="mt-1 text-xl font-semibold text-stone-900">{title}</h3>
      </div>
    </div>
  )
}

function Metric({ icon: Icon, label, value }: { icon: typeof Tractor; label: string; value: string }) {
  return (
    <div className="rounded-[1.5rem] border border-stone-200 bg-white px-4 py-4 shadow-sm">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
        <Icon className="h-4 w-4" />
        {label}
      </div>
      <div className="mt-3 text-2xl font-semibold text-stone-900">{value}</div>
    </div>
  )
}

function HeroMetric({ icon: Icon, label, value }: { icon: typeof Tractor; label: string; value: string }) {
  return (
    <div className="rounded-[1.4rem] border border-stone-200/70 bg-white/70 px-4 py-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
        <Icon className="h-4 w-4" />
        {label}
      </div>
      <div className="mt-2 text-2xl font-semibold text-stone-900">{value}</div>
    </div>
  )
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.2rem] border border-stone-200 bg-stone-50 px-4 py-3">
      <div className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">{label}</div>
      <div className="mt-2 text-xl font-semibold text-stone-900">{value}</div>
    </div>
  )
}

function IconButton({ icon: Icon, label, onClick, inverse = false }: { icon: typeof Tractor; label: string; onClick: () => void; inverse?: boolean }) {
  return (
    <button className={`flex h-10 w-10 items-center justify-center rounded-full border transition ${inverse ? 'border-white/15 bg-white/10 text-stone-50 hover:bg-white/20' : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100'}`} onClick={onClick} title={label} type="button">
      <Icon className="h-4 w-4" />
    </button>
  )
}

function ClimateCard({ title, value, subtitle }: { title: string; value: string; subtitle: string }) {
  return (
    <article className="rounded-[1.8rem] border border-white/50 bg-white/85 p-5 shadow-lg shadow-stone-900/5">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">{title}</p>
      <div className="mt-4 font-display text-4xl text-stone-900">{value}</div>
      <p className="mt-3 text-sm text-stone-600">{subtitle}</p>
    </article>
  )
}

function ColorPicker({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  return (
    <div className="rounded-[1.2rem] border border-stone-200 bg-stone-50 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-stone-800">Cor do talhao</p>
        <span className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">{value}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-3">
        {TALHAO_COLORS.map((color) => (
          <button key={color} className={`h-9 w-9 rounded-full border-2 transition ${value === color ? 'scale-105 border-stone-900' : 'border-white'}`} onClick={() => onChange(color)} style={{ backgroundColor: color }} type="button" />
        ))}
        <input aria-label="Cor personalizada do talhao" className="h-9 w-14 rounded-full border border-stone-300 bg-white p-1" onChange={(event) => onChange(event.target.value)} type="color" value={value} />
      </div>
    </div>
  )
}

function AlertList({ alerts, emptyMessage }: { alerts: AlertItem[]; emptyMessage: string }) {
  if (!alerts.length) {
    return <div className="rounded-[1.2rem] bg-[#eef4dc] px-4 py-3 text-sm text-stone-700">{emptyMessage}</div>
  }

  return (
    <div className="space-y-2">
      {alerts.map((alert) => (
        <div
          key={`${alert.type}-${alert.message}`}
          className={`rounded-[1rem] px-4 py-3 text-sm ${
            alert.severity === 'critical'
              ? 'bg-red-50 text-red-800'
              : alert.severity === 'warning'
                ? 'bg-amber-50 text-amber-800'
                : 'bg-sky-50 text-sky-800'
          }`}
        >
          {alert.message}
        </div>
      ))}
    </div>
  )
}
