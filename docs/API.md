# API

## Objetivo

Este documento registra o contrato da API do SafraPlan, incluindo recursos internos, integracoes externas e requisitos de ambiente.

## Grupos De Recursos Internos (planejados)

- `/auth`
- `/farms`
- `/talhoes`
- `/planning`
- `/weather`
- `/satellite`
- `/alerts`
- `/exports`

## Endpoints Implementados

### `GET /`

Retorna uma mensagem simples de servico.

### `GET /api/health`

Verifica disponibilidade da API e conectividade com o banco.

Exemplo de resposta:

```json
{
  "status": "ok",
  "service": "safraplan-backend",
  "environment": "development",
  "timestamp": "2026-03-24T00:00:00.000Z"
}
```

### `GET /api/meta`

Retorna metadados basicos da API e foco atual do projeto.

### `POST /api/auth/signup`

Cria usuario com email/senha e retorna token de acesso.

Payload:

```json
{
  "email": "produtor@exemplo.com.br",
  "password": "segredo123"
}
```

### `POST /api/auth/login`

Autentica usuario existente e retorna token de acesso.

### `GET /api/auth/me`

Retorna usuario autenticado a partir de Bearer token.

## Integracoes Externas Planejadas

### Clima

Fontes candidatas:

- fontes compativeis com Embrapa ou ClimAPI
- HG Brasil
- Climatempo

Campos normalizados esperados:

- timestamp da previsao
- probabilidade de precipitacao
- chuva acumulada
- temperatura
- condicoes de alerta

### Satelite

Fontes candidatas:

- Sentinel Hub API
- Google Earth Engine free tier

Capacidades esperadas:

- camada true-color
- camada NDVI
- estatisticas por poligono
- serie historica

## Variaveis De Ambiente

Variaveis planejadas:

- `DATABASE_URL`
- `JWT_SECRET`
- `SENTINEL_HUB_CLIENT_ID`
- `SENTINEL_HUB_CLIENT_SECRET`
- `WEATHER_API_KEY`

## Status

Endpoints de autenticacao ja implementados para base do MVP. Endpoints de fazenda, talhao, clima e satelite continuam evoluindo por fases.

