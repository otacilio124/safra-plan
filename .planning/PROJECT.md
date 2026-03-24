# SafraPlan - Crop Planning & Precision Farming Platform

## What This Is

SafraPlan is an open-source crop planning and precision farming platform focused on Brazil, especially family and medium farmers in the Cerrado. It brings together talhao mapping, agronomic planning, weather visibility, and satellite-based NDVI monitoring in a single mobile-friendly workflow.

## Core Value

Brazilian producers can map talhoes, understand planting risk, and monitor crop conditions from weather and satellite data in one integrated platform.

## Requirements

### Validated

(None yet - ship to validate)

### Active

- [ ] Producers can register farms and manage multiple talhoes with spatial polygons.
- [ ] Producers can plan planting and harvest windows with agronomic context relevant to Brazil.
- [ ] Producers can monitor weather and NDVI conditions per talhao from a single dashboard.

### Out of Scope

- Native mobile apps - web-first delivery keeps the first milestone smaller and faster to validate.
- Paid enterprise-only integrations - the project prioritizes free or low-cost tools accessible to independent and medium producers.

## Context

SafraPlan was conceived as an accessible alternative to costly or fragmented agtech tools such as Climate FieldView, Aegro, and OneSoil. The intended audience is producers and technical operators who need a clear field workflow on desktop and mobile, with special relevance for the Federal District and broader Cerrado region.

The platform combines multiple technical domains:

- geospatial polygon management for farms and talhoes
- weather-driven planning and alerts
- crop calendars with ZARC-oriented logic
- remote sensing through Sentinel-2 true-color and NDVI imagery
- data export for operational and academic use

The project is also intended to be academically valuable for agronomy, computer science, agribusiness, and precision agriculture research.

## Constraints

- **Tech stack**: React 18 + Vite + TypeScript on the frontend, Node.js + Express + Prisma on the backend - required by project scope.
- **Database**: PostgreSQL with PostGIS - required for GeoJSON polygon storage and spatial queries.
- **Mapping**: Leaflet.js with Leaflet.Draw - required for talhao polygon creation and editing.
- **Satellite**: Sentinel-2 NDVI/RGB via Sentinel Hub API or Google Earth Engine free tier - chosen to keep the project accessible.
- **Weather**: Brazilian providers such as Embrapa/ClimAPI, HG Brasil, or Climatempo - required for localization.
- **UX**: Mobile-first responsive design - producers must be able to use the system in the field.
- **Documentation**: README plus docs/ARCHITECTURE.md, docs/API.md, and docs/DEPLOY.md must stay current - explicit project rule.
- **Workflow**: Atomic conventional commits are required throughout execution - explicit delivery rule.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Use a dedicated `safra-plan` app directory inside the repo | Keeps the root workspace free for docs, planning, and future multi-service structure | - Pending |
| Start with web-first architecture | Mobile web is faster to deliver and still serves field usage | - Pending |
| Prioritize Brazil-focused data providers and terminology | Localization is a core differentiator, not a later enhancement | - Pending |
| Keep the first setup wave focused on Vite + Tailwind foundation and project docs | Establishes the base cleanly before map, API, and Docker complexity | - Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition**
1. Requirements invalidated? -> Move to Out of Scope with reason
2. Requirements validated? -> Move to Validated with phase reference
3. New requirements emerged? -> Add to Active
4. Decisions to log? -> Add to Key Decisions
5. "What This Is" still accurate? -> Update if drifted

**After each milestone**
1. Full review of all sections
2. Core Value check - still the right priority?
3. Audit Out of Scope - reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-03-24 after initialization*
