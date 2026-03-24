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

API contracts are not implemented yet. This file will be updated during backend and integration phases.
