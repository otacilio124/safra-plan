## Project

**SafraPlan - Crop Planning & Precision Farming Platform**

SafraPlan is an open-source crop planning and precision farming platform focused on Brazil, especially family and medium farmers in the Cerrado. It combines talhao mapping, agronomic planning, weather visibility, and satellite-based NDVI monitoring in a single mobile-friendly workflow.

**Core Value:** Brazilian producers can map talhoes, understand planting risk, and monitor crop conditions from weather and satellite data in one integrated platform.

### Constraints

- React 18 + Vite + TypeScript on the frontend
- Node.js + Express + Prisma on the backend
- PostgreSQL + PostGIS for spatial persistence
- Leaflet + Leaflet.Draw for map editing
- Sentinel-2 imagery and NDVI support
- Brazil-focused weather integrations
- Mobile-first UX and strong documentation discipline

## Workflow

Use GSD commands as the default way of advancing work:

- `/gsd:discuss-phase <n>` to align scope and UI/UX details
- `/gsd:plan-phase <n>` to research and create the execution plan
- `/gsd:execute-phase <n>` to implement planned work
- `/gsd:verify-work` to validate outcomes
- `/gsd:ship` to prepare a reviewable result

Keep docs in sync when architecture, API, or deployment behavior changes:

- `README.md`
- `docs/ARCHITECTURE.md`
- `docs/API.md`
- `docs/DEPLOY.md`
