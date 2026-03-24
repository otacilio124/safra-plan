# Architecture

## Overview

SafraPlan is structured as a multi-service platform with a React frontend, an Express API, and a PostgreSQL/PostGIS database. The architecture is now prepared for local development through Docker Compose so frontend, backend, and spatial database concerns can evolve independently.

## Initial Service Boundaries

- `frontend`: React 18 + Vite + TypeScript application
- `backend`: Node.js + Express + Prisma API
- `database`: PostgreSQL + PostGIS for relational and spatial data

## Current Runtime Topology

- `frontend` runs on `localhost:5173`
- `backend` runs on `localhost:3333`
- `postgres` runs on `localhost:5432`

Docker Compose orchestrates the three services with source bind mounts for fast development and isolated named volumes for `node_modules` and database persistence.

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

The first backend slice already includes:

- Express app bootstrap
- environment validation with Zod
- Prisma client bootstrap
- health and metadata routes
- auth routes for signup, login, and authenticated user retrieval
- PostgreSQL datasource configuration with PostGIS extension enabled in Prisma schema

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
