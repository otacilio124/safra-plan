type WeatherAlert = {
  type: 'HEAVY_RAIN' | 'STRONG_WIND' | 'HEAT'
  severity: 'info' | 'warning' | 'critical'
  message: string
}

type WeatherSnapshot = {
  current: {
    time: string
    temperature_2m: number
    relative_humidity_2m: number
    wind_speed_10m: number
    rain: number
  }
  hourly?: {
    time: string[]
    precipitation_probability?: number[]
    rain?: number[]
    wind_speed_10m?: number[]
    temperature_2m?: number[]
  }
}

export async function fetchWeatherByCoordinates(latitude: number | string, longitude: number | string) {
  const weatherResponse = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,rain&hourly=rain,precipitation_probability,wind_speed_10m,temperature_2m&timezone=auto&forecast_days=2`,
  )

  if (!weatherResponse.ok) {
    throw new Error('Failed to load weather for coordinates.')
  }

  const weatherData = (await weatherResponse.json()) as WeatherSnapshot

  return {
    current: weatherData.current,
    hourly: weatherData.hourly,
    alerts: deriveWeatherAlerts(weatherData),
  }
}

function deriveWeatherAlerts(weatherData: WeatherSnapshot) {
  const alerts: WeatherAlert[] = []
  const rain = weatherData.hourly?.rain ?? []
  const probability = weatherData.hourly?.precipitation_probability ?? []
  const wind = weatherData.hourly?.wind_speed_10m ?? []
  const temperature = weatherData.hourly?.temperature_2m ?? []

  const maxRain = Math.max(0, ...rain)
  const maxProbability = Math.max(0, ...probability)
  const maxWind = Math.max(0, ...wind)
  const maxTemperature = Math.max(0, ...temperature)

  if (maxRain >= 20 || maxProbability >= 80) {
    alerts.push({
      type: 'HEAVY_RAIN',
      severity: maxRain >= 35 ? 'critical' : 'warning',
      message: `Chuva forte prevista nas proximas horas (${maxRain.toFixed(1)} mm, ${maxProbability}% de chance).`,
    })
  }

  if (maxWind >= 35) {
    alerts.push({
      type: 'STRONG_WIND',
      severity: maxWind >= 50 ? 'critical' : 'warning',
      message: `Rajadas elevadas previstas para a area do talhao (${maxWind.toFixed(1)} km/h).`,
    })
  }

  if (maxTemperature >= 34) {
    alerts.push({
      type: 'HEAT',
      severity: maxTemperature >= 38 ? 'critical' : 'warning',
      message: `Temperatura alta projetada para o talhao (${maxTemperature.toFixed(1)} °C).`,
    })
  }

  return alerts
}
