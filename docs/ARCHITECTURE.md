# Architecture

## Overview

SafraPlan is being structured as a multi-service platform with a React frontend, an Express API, and a PostgreSQL/PostGIS database. The architecture is being shaped to support geospatial workflows, weather integrations, satellite imagery overlays, and future PWA/offline capabilities.

## Initial Service Boundaries

- `frontend`: React 18 + Vite + TypeScript application
- `backend`: Node.js + Express + Prisma API
- `database`: PostgreSQL + PostGIS for relational and spatial data

## Core Domain Modules

- Authentication and session management
- Farm and talhao management
- Map editing and polygon storage
- Agronomic planning calendar
- Weather ingestion and normalization
- Satellite layer retrieval and NDVI analysis
- Alerts and dashboard summaries
- Export services for PDF and geospatial formats

## Frontend Notes

The frontend foundation has been initialized in [`/safra-plan`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/safra-plan) with React 18, Vite, TypeScript, and Tailwind CSS.

Planned frontend layers:

- application shell and responsive navigation
- map workspace for polygon drawing and overlays
- dashboard cards and alert surfaces
- planning calendar and talhao detail views
- offline-aware caching and sync strategy

## Backend Notes

The backend will expose REST endpoints initially for:

- auth
- farms
- talhoes
- weather snapshots
- satellite summaries
- alerts
- export jobs

Spatial operations will rely on PostGIS for centroid extraction, area computation, and polygon persistence.

## Data Flow Direction

1. User draws or edits a talhao in the frontend.
2. Backend validates and persists GeoJSON in PostGIS.
3. Weather and satellite services resolve data using polygon or centroid.
4. Derived indicators return to the frontend for dashboard, alerts, and detail views.

## Build Order

1. Frontend foundation
2. Docker and local infrastructure
3. Backend API and database
4. Map editing and polygon persistence
5. Weather integration
6. Satellite layers and NDVI analytics
7. Alerts, dashboard, and exports
