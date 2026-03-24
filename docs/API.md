# API

## Purpose

This document will track the backend contract for SafraPlan, including internal resources, external integrations, and environment requirements.

## Planned Internal Resource Groups

- `/auth`
- `/farms`
- `/talhoes`
- `/planning`
- `/weather`
- `/satellite`
- `/alerts`
- `/exports`

## Implemented Endpoints

### `GET /`

Returns a lightweight service message.

### `GET /api/health`

Checks API availability and database connectivity.

Example response:

```json
{
  "status": "ok",
  "service": "safraplan-backend",
  "environment": "development",
  "timestamp": "2026-03-24T00:00:00.000Z"
}
```

### `GET /api/meta`

Returns basic API metadata and current project focus.

## Planned External Integrations

### Weather

Candidates under evaluation:

- Embrapa or ClimAPI-compatible sources
- HG Brasil
- Climatempo

Expected normalized fields:

- forecast timestamp
- precipitation probability
- accumulated rain
- temperature
- alert conditions

### Satellite

Candidates under evaluation:

- Sentinel Hub API
- Google Earth Engine free tier

Expected capabilities:

- true-color layer retrieval
- NDVI layer retrieval
- polygon statistics
- historical series lookup

## Environment Variables

Planned variables:

- `DATABASE_URL`
- `JWT_SECRET`
- `SENTINEL_HUB_CLIENT_ID`
- `SENTINEL_HUB_CLIENT_SECRET`
- `WEATHER_API_KEY`

## Status

The API foundation is implemented, but business endpoints are still pending future phases.
