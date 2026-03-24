# Deploy

## Deployment Goal

SafraPlan will be deployable locally for development and later in container-friendly environments using Docker and docker-compose.

## Planned Services

- frontend container
- backend container
- postgres/postgis container

## Development Expectations

- bind-mounted source code for fast iteration
- isolated service configuration via environment variables
- documented bootstrap flow for local and Docker usage

## Planned Deployment Topics

- Dockerfiles for frontend and backend
- `.dockerignore` strategy
- `docker-compose.yml` for multi-service orchestration
- PostGIS initialization
- production environment variable checklist
- image build and run commands

## Status

Containerization is planned for the next setup wave and has not yet been implemented.
