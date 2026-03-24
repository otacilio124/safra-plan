# Arquitetura

## Visao Geral

SafraPlan esta estruturado como uma plataforma multi-servico com frontend React, API Express e banco PostgreSQL/PostGIS. A arquitetura foi preparada para desenvolvimento local com Docker Compose, permitindo evolucao independente de frontend, backend e camada espacial.

## Fronteiras Iniciais De Servico

- `frontend`: aplicacao React 18 + Vite + TypeScript
- `backend`: API Node.js + Express + Prisma
- `database`: PostgreSQL + PostGIS para dados relacionais e geoespaciais

## Topologia Atual De Runtime

- `frontend` em `localhost:5173`
- `backend` em `localhost:3333`
- `postgres` em `localhost:5432`

O Docker Compose orquestra os tres servicos com bind mount do codigo-fonte para iteracao rapida e volumes nomeados para `node_modules` e persistencia do banco.

## Modulos De Dominio

- autenticacao e gestao de sessao
- gestao de fazendas e talhoes
- edicao de mapa e persistencia de poligonos
- calendario de planejamento agronomico
- ingestao e normalizacao de dados de clima
- recuperacao de camadas de satelite e analise NDVI
- alertas e visao de dashboard
- exportacao para PDF e formatos geoespaciais

## Notas Do Frontend

A base do frontend foi inicializada em [`/safra-plan`](../safra-plan) com React 18, Vite, TypeScript e Tailwind CSS.

Camadas planejadas no frontend:

- shell da aplicacao e navegacao responsiva
- workspace de mapa para desenho de poligonos e overlays
- cards de dashboard e superficies de alerta
- calendario de planejamento e detalhes do talhao
- estrategia de cache/sincronizacao com foco offline

## Notas Do Backend

A API backend expoe inicialmente rotas REST para:

- auth
- farms
- talhoes
- weather snapshots
- satellite summaries
- alerts
- export jobs

Operacoes espaciais usam PostGIS para centroid, calculo de area e persistencia de poligonos.

Primeiro slice backend ja implementado:

- bootstrap da aplicacao Express
- validacao de ambiente com Zod
- bootstrap do Prisma Client
- rotas de health e metadata
- rotas de auth para signup, login e usuario autenticado
- datasource PostgreSQL com extensao PostGIS habilitada no schema Prisma

## Direcao Do Fluxo De Dados

1. Usuario desenha ou edita talhao no frontend.
2. Backend valida e persiste GeoJSON no PostGIS.
3. Servicos de clima/satelite resolvem dados por poligono ou centroid.
4. Indicadores derivados retornam ao frontend para dashboard, alertas e detalhes.

## Ordem De Evolucao

1. fundacao de frontend
2. infraestrutura local com Docker
3. backend API e banco
4. edicao de mapa e persistencia de poligonos
5. integracao de clima
6. camadas de satelite e analise NDVI
7. alertas, dashboard e exportacoes

