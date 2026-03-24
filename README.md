# SafraPlan - Crop Planning & Precision Farming Platform

SafraPlan is an open-source crop planning and precision farming platform focused on Brazil, especially producers in the Cerrado and the Federal District. It combines farm and field registration, polygon mapping, weather intelligence, ZARC-aware crop planning, and satellite-based NDVI monitoring in one practical system designed for real field use.

## Why This Was Built

Most available platforms in this space are powerful but expensive, fragmented, or not truly localized for Brazilian producers. SafraPlan exists to offer a free or low-cost alternative that joins together the most important planning workflows in one place:

- map farms and talhoes precisely
- monitor rainfall and planting windows
- correlate satellite indicators with field conditions
- support faster and more confident safra decisions

The project is especially motivated by the reality of family and medium farmers in the Cerrado, where timing, climate variability, and operational simplicity directly affect productivity and income.

## Academic Benefits

SafraPlan is also designed as a strong academic and portfolio project for undergraduate and graduate work in:

- Agronomy
- Computer Science
- Information Systems
- Agribusiness
- Geoprocessing and Remote Sensing

It demonstrates practical application of:

- GIS and spatial databases with PostGIS
- polygon editing and geospatial UX
- weather-data integration for agriculture
- remote sensing with Sentinel-2 imagery and NDVI
- modern full-stack architecture with React, Node.js, Prisma, and Docker

This makes the project suitable for thesis work, scientific initiation, portfolio building, and applied research related to Precision Agriculture in Brazilian universities.

## Project Philosophy

SafraPlan is an open-source tool to help Brazilian family and medium farmers plan their safra efficiently using free or affordable satellite data, official or accessible Brazilian weather APIs, and accurate digital field mapping.

The platform is being built around a clear value proposition:

> drawing talhoes, understanding rain risk, and seeing real satellite NDVI should happen in one integrated workflow.

## Author

Projeto criado por Otacilio de Oliveira Neto, Federal District, Brazil.

## Core Stack

- Frontend: React 18, Vite, TypeScript
- Styling: Tailwind CSS via the official Vite integration
- UI: shadcn/ui with Radix primitives
- Maps: Leaflet.js and Leaflet.Draw
- Satellite imagery: Sentinel Hub API or Google Earth Engine free tier
- Backend: Node.js, Express, Prisma ORM
- Database: PostgreSQL with PostGIS
- Containerization: Docker and docker-compose

## Current Status

This repository is in the initial foundation phase.

Completed so far:

- Git repository initialized
- Vite React TypeScript app scaffolded in [`/safra-plan`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/safra-plan)
- Tailwind CSS integrated using the official Vite plugin flow
- React aligned to version 18
- Initial project documentation created in [`/docs`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/docs) and [`.planning`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/.planning)
- Backend foundation created in [`/backend`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/backend)
- Docker Compose development stack created for frontend, backend, and PostGIS
- Authentication MVP endpoints and frontend access screen created

## Planned MVP Features

- User authentication with email/password and JWT
- Farm registration with multiple talhoes
- Interactive polygon drawing and editing on the map
- Automatic area calculation in hectares
- Talhao agronomic details and historical context
- Crop planning calendar with ZARC-based windows
- Weather monitoring for each talhao using centroid-based forecast lookup
- Sentinel-2 RGB and NDVI overlays
- NDVI history and rainfall correlation
- Operational alerts for planning, weather, and vegetation changes
- Dashboard with health, readiness, and risk status
- Export to PDF and geospatial formats such as KML and Shapefile

## Repository Structure

- [`/safra-plan`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/safra-plan): frontend application scaffold
- [`/backend`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/backend): backend API, Prisma schema, and runtime config
- [`/docker-compose.yml`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/docker-compose.yml): local multi-service orchestration
- [`/docs/ARCHITECTURE.md`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/docs/ARCHITECTURE.md): living architecture notes
- [`/docs/API.md`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/docs/API.md): API contracts and integration notes
- [`/docs/DEPLOY.md`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/docs/DEPLOY.md): deployment and environment guidance
- [`.planning/PROJECT.md`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/.planning/PROJECT.md): project context
- [`.planning/REQUIREMENTS.md`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/.planning/REQUIREMENTS.md): scoped requirements
- [`.planning/config.json`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/.planning/config.json): workflow defaults

## Installation And Run

### Prerequisites

- Node.js 20+
- npm 10+
- Docker Desktop with Linux containers enabled (for Docker workflow)

### 1. Clone And Configure

```bash
git clone <your-repo-url>
cd safrabox
copy .env.example .env
```

### 2. Run With Docker (recommended)

```bash
docker compose up --build
```

Services:

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3333`
- Backend health: `http://localhost:3333/api/health`

Stop stack:

```bash
docker compose down
```

### 3. Run Locally Without Docker

1. Backend:

```bash
cd backend
npm install
npm run prisma:generate
npx prisma db push
npm run dev
```

2. Frontend (new terminal):

```bash
cd safra-plan
npm install
npm run dev
```

3. Open:

- Frontend: `http://localhost:5173`
- API health: `http://localhost:3333/api/health`

### 4. Production Build Check

```bash
cd backend
npm run build
cd ../safra-plan
npx tsc -b
```

## API Keys Setup

The following integrations are planned and will require environment variables:

- Sentinel Hub client credentials
- Weather provider API key such as HG Brasil, Climatempo, or Embrapa-compatible service
- JWT secret
- PostgreSQL connection URL

Detailed setup instructions are maintained in:

- [`docs/API.md`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/docs/API.md)
- [`docs/DEPLOY.md`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/docs/DEPLOY.md)

## Documentation

Main project docs are maintained and versioned in the `docs` folder:

- [`docs/ARCHITECTURE.md`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/docs/ARCHITECTURE.md): modules, data flow, and technical decisions
- [`docs/API.md`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/docs/API.md): endpoint contracts, auth flow, payloads, and examples
- [`docs/DEPLOY.md`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/docs/DEPLOY.md): local, Docker, and deployment guidance

Planning artifacts used by the workflow live in:

- [`.planning/PROJECT.md`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/.planning/PROJECT.md)
- [`.planning/REQUIREMENTS.md`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/.planning/REQUIREMENTS.md)
- [`.planning/ROADMAP.md`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/.planning/ROADMAP.md)
- [`.planning/STATE.md`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/.planning/STATE.md)

## GSD Workflow

This project is being executed with a GSD-first workflow.

Expected flow:

1. discuss the phase
2. plan the phase with research
3. execute in waves with atomic commits
4. verify the work
5. prepare it for shipping

The current initialization already created the base planning artifacts and phase-2 infrastructure so the next implementation wave can move into backend auth and domain features.

## Contribution Guide

Contributions are welcome, especially around:

- Brazilian agri-climate integrations
- geospatial tooling
- remote sensing workflows
- UX for field operators and producers
- documentation improvements

Suggested contribution flow:

1. create or select a branch
2. keep commits atomic and descriptive
3. document behavior changes
4. update docs when architecture or APIs change
5. validate the affected flow before opening a PR

## License

MIT

## Credits

Projeto criado por Otacilio de Oliveira Neto.
