# Roadmap: SafraPlan

**Created:** 2026-03-24
**Granularity:** fine
**Execution:** parallel where safe

## Summary

SafraPlan is organized into 7 phases so the platform can evolve from a clean frontend foundation into a full Brazil-focused crop-planning product with spatial data, weather, satellite monitoring, alerts, exports, and deployment support.

## Phases

| # | Phase | Goal | Requirements |
|---|-------|------|--------------|
| 1 | Foundation Setup | Establish frontend foundation, Tailwind integration, and living project docs | PLAT-04 |
| 2 | Infrastructure and Containers | Add multi-service local infrastructure for frontend, backend, and PostGIS | PLAT-03 |
| 3 | Backend Core and Authentication | Build API foundation, auth flow, and persistence model | AUTH-01, AUTH-02, AUTH-03 |
| 4 | Farms, Talhoes, and Spatial Editing | Deliver farm management, polygon drawing, spatial persistence, and agronomic details | FARM-01, FARM-02, FARM-03, FARM-04, FARM-05, FARM-06, FARM-07, AGRO-01, AGRO-02, AGRO-03, AGRO-04, AGRO-05, AGRO-06 |
| 5 | Planning Calendar and Weather | Deliver planning windows, phenological stages, and weather intelligence | PLAN-01, PLAN-02, PLAN-03, WTHR-01, WTHR-02, WTHR-03 |
| 6 | Satellite Monitoring | Add Sentinel overlays, NDVI analytics, and rain correlation views | SAT-01, SAT-02, SAT-03, SAT-04, SAT-05 |
| 7 | Alerts, Dashboard, Export, and Field Readiness | Complete operational alerts, dashboard, exports, responsive polish, and offline readiness | ALRT-01, ALRT-02, ALRT-03, DASH-01, DASH-02, EXPT-01, EXPT-02, EXPT-03, PLAT-01, PLAT-02 |

## Phase Details

### Phase 1: Foundation Setup

Goal: Create the initial frontend shell and documentation baseline exactly aligned with the requested stack.

Requirements:
- PLAT-04

Success criteria:
1. React 18 + Vite + TypeScript app exists and builds successfully.
2. Tailwind CSS is integrated through the official Vite plugin flow.
3. README, architecture, API, and deploy docs exist and reflect the project story.
4. Planning artifacts exist so future phases can be discussed, planned, and executed cleanly.

**UI hint**: yes

### Phase 2: Infrastructure and Containers

Goal: Prepare local development infrastructure with Docker and service boundaries.

Requirements:
- PLAT-03

Success criteria:
1. Frontend, backend, and PostGIS services run via docker-compose.
2. Dockerfiles and `.dockerignore` files are in place for active services.
3. Development volumes allow fast local iteration.

**UI hint**: no

### Phase 3: Backend Core and Authentication

Goal: Build the first backend slice with auth, Prisma, and database connectivity.

Requirements:
- AUTH-01
- AUTH-02
- AUTH-03

Success criteria:
1. Backend service exposes health and auth endpoints.
2. Prisma models and migrations create the initial user schema.
3. Users can sign up, log in, and maintain authenticated sessions.

**UI hint**: yes

### Phase 4: Farms, Talhoes, and Spatial Editing

Goal: Enable geospatial farm management with editable polygons and agronomic data.

Requirements:
- FARM-01
- FARM-02
- FARM-03
- FARM-04
- FARM-05
- FARM-06
- FARM-07
- AGRO-01
- AGRO-02
- AGRO-03
- AGRO-04
- AGRO-05
- AGRO-06

Success criteria:
1. Users can register farms and talhoes.
2. Users can draw, edit, and delete polygons on a map.
3. Area in hectares is calculated and stored.
4. Geometry is persisted in PostGIS and agronomic metadata is editable.

**UI hint**: yes

### Phase 5: Planning Calendar and Weather

Goal: Connect agronomic planning logic with Brazil-focused weather data.

Requirements:
- PLAN-01
- PLAN-02
- PLAN-03
- WTHR-01
- WTHR-02
- WTHR-03

Success criteria:
1. Planning calendar shows planting and harvest windows.
2. Phenological stages can be configured per talhao.
3. Weather forecast data is resolved for each talhao centroid.
4. Rain probability and accumulated rain are visible in the UI.

**UI hint**: yes

### Phase 6: Satellite Monitoring

Goal: Introduce Sentinel-2 imagery and NDVI-driven field monitoring.

Requirements:
- SAT-01
- SAT-02
- SAT-03
- SAT-04
- SAT-05

Success criteria:
1. True-color and NDVI layers can be shown over the map.
2. Talhao-specific NDVI statistics can be calculated and displayed.
3. Time-series visualization works for NDVI history.
4. Rain and NDVI trends can be compared in the same analytical flow.

**UI hint**: yes

### Phase 7: Alerts, Dashboard, Export, and Field Readiness

Goal: Turn the platform into an actionable operational tool for producers.

Requirements:
- ALRT-01
- ALRT-02
- ALRT-03
- DASH-01
- DASH-02
- EXPT-01
- EXPT-02
- EXPT-03
- PLAT-01
- PLAT-02

Success criteria:
1. Alerts surface deadline, NDVI-drop, and heavy-rain conditions.
2. Dashboard summarizes health, readiness, and risk across farms and talhoes.
3. PDF and geospatial exports are available.
4. Responsive behavior and PWA-ready offline direction are in place.

**UI hint**: yes

---
*Last updated: 2026-03-24 after project initialization*
