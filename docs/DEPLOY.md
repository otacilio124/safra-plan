# Deploy

## Objetivo De Deploy

O SafraPlan deve rodar localmente para desenvolvimento e, depois, em ambientes orientados a container com Docker e docker-compose.

## Servicos

- container frontend
- container backend
- container postgres/postgis

## Expectativas De Desenvolvimento

- codigo com bind mount para iteracao rapida
- configuracao isolada por variaveis de ambiente
- fluxo de bootstrap documentado para uso local e Docker

## Stack De Desenvolvimento

- `frontend`: Vite em `5173`
- `backend`: Express API em `3333`
- `postgres`: PostgreSQL com PostGIS em `5432`

## Arquivos De Infra

- [`docker-compose.yml`](../docker-compose.yml)
- [`backend/Dockerfile`](../backend/Dockerfile)
- [`backend/.dockerignore`](../backend/.dockerignore)
- [`safra-plan/Dockerfile`](../safra-plan/Dockerfile)
- [`safra-plan/.dockerignore`](../safra-plan/.dockerignore)
- [`.dockerignore`](../.dockerignore)
- [`.env.example`](../.env.example)

## Fluxo Docker Local

1. Crie arquivo local de ambiente a partir de [`.env.example`](../.env.example).
2. Suba stack:

```bash
docker compose up --build
```

3. Acesse:

- frontend: `http://localhost:5173`
- health backend: `http://localhost:3333/api/health`
- perfil auth: `http://localhost:3333/api/auth/me` (com Bearer token)

## Estrategia De Volumes

- bind mounts mantem codigo atualizado dentro dos containers
- volumes nomeados preservam `node_modules` de cada app Node
- volume nomeado do Postgres preserva estado do banco entre reinicios

## Topicos Planejados De Deploy

- Dockerfiles de frontend e backend
- estrategia de `.dockerignore`
- `docker-compose.yml` multi-servico
- inicializacao de PostGIS
- checklist de variaveis para producao
- comandos de build e run de imagem

## Status

Containerizacao de desenvolvimento ja implementada. Endurecimento de deploy em producao entra nas proximas fases.

