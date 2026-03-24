# Deploy

## Deployment Goal

SafraPlan will be deployable locally for development and later in container-friendly environments using Docker and docker-compose.

## Services

- frontend container
- backend container
- postgres/postgis container

## Development Expectations

- bind-mounted source code for fast iteration
- isolated service configuration via environment variables
- documented bootstrap flow for local and Docker usage

## Development Stack

- `frontend`: Vite dev server on port `5173`
- `backend`: Express API on port `3333`
- `postgres`: PostGIS-enabled PostgreSQL on port `5432`

## Files Added

- [`docker-compose.yml`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/docker-compose.yml)
- [`backend/Dockerfile`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/backend/Dockerfile)
- [`backend/.dockerignore`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/backend/.dockerignore)
- [`safra-plan/Dockerfile`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/safra-plan/Dockerfile)
- [`safra-plan/.dockerignore`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/safra-plan/.dockerignore)
- [`.dockerignore`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/.dockerignore)
- [`.env.example`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/.env.example)

## Local Docker Workflow

1. Create a local env file from [`.env.example`](/C:/Users/otacilio.neto/Documents/Projetos/safrabox/.env.example).
2. Start the stack:

```bash
docker compose up --build
```

3. Open:

- frontend: `http://localhost:5173`
- backend health: `http://localhost:3333/api/health`
- auth profile: `http://localhost:3333/api/auth/me` with Bearer token

## Volume Strategy

- bind mounts keep source code live inside containers
- named volumes preserve `node_modules` inside each Node container
- a named Postgres volume preserves database state between restarts

## Planned Deployment Topics

- Dockerfiles for frontend and backend
- `.dockerignore` strategy
- `docker-compose.yml` for multi-service orchestration
- PostGIS initialization
- production environment variable checklist
- image build and run commands

## Status

Development containerization is now implemented. Production deployment hardening will come in later phases.
