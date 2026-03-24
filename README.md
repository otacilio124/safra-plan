# SafraPlan - Plataforma de Planejamento de Safra e Agricultura de Precisao

SafraPlan e uma plataforma open-source de planejamento de safra e agricultura de precisao focada no Brasil, especialmente em produtores do Cerrado e do Distrito Federal. A proposta e integrar em um unico fluxo: cadastro de fazendas e talhoes, mapeamento de poligonos, inteligencia de clima, planejamento com base em ZARC e monitoramento NDVI por satelite.

## Por Que Este Projeto Foi Criado

Muitas ferramentas do mercado sao fortes, mas caras, fragmentadas ou pouco adaptadas ao contexto do produtor brasileiro. O SafraPlan nasce para oferecer uma alternativa gratuita ou de baixo custo, reunindo os fluxos mais importantes em um unico sistema:

- mapear fazendas e talhoes com precisao
- acompanhar chuva e janelas de plantio
- correlacionar indicadores de satelite com condicoes de campo
- apoiar decisoes de safra com mais velocidade e confianca

Este projeto e motivado pela realidade de produtores familiares e medios do Cerrado, onde tempo de operacao, variabilidade climatica e simplicidade de uso impactam diretamente produtividade e renda.

## Beneficios Academicos

SafraPlan tambem foi pensado como projeto forte para TCC, iniciacao cientifica, portfolio e pesquisa aplicada em:

- Agronomia
- Ciencia da Computacao
- Sistemas de Informacao
- Agronegocio
- Geoprocessamento e Sensoriamento Remoto

O projeto demonstra na pratica:

- GIS e banco espacial com PostGIS
- edicao de poligonos e UX geoespacial
- integracao de dados climaticos para agricultura
- sensoriamento remoto com Sentinel-2 e NDVI
- arquitetura full-stack moderna com React, Node.js, Prisma e Docker

## Filosofia Do Projeto

SafraPlan e uma ferramenta open-source para apoiar produtores familiares e medios na eficiencia do planejamento de safra, usando dados de satelite gratuitos/acessiveis, APIs climaticas brasileiras e mapeamento digital preciso de talhoes.

Valor central do produto:

> desenhar talhoes, entender risco de chuva e visualizar NDVI real deve acontecer em um fluxo integrado.

## Autor

Projeto criado por Otacilio de Oliveira Neto, Distrito Federal, Brasil.

## Stack Principal

- Frontend: React 18, Vite, TypeScript
- Estilo: Tailwind CSS com integracao oficial do Vite
- UI: shadcn/ui com componentes Radix
- Mapas: Leaflet.js e Leaflet.Draw
- Imagens de satelite: Sentinel Hub API ou Google Earth Engine (free tier)
- Backend: Node.js, Express, Prisma ORM
- Banco: PostgreSQL com PostGIS
- Containers: Docker e docker-compose

## Status Atual

Este repositorio ja possui base funcional inicial.

Concluido ate agora:

- repositorio Git inicializado
- app React + Vite + TypeScript criado em [`/safra-plan`](./safra-plan)
- Tailwind CSS integrado pelo fluxo oficial do Vite
- React alinhado na versao 18
- documentacao inicial criada em [`/docs`](./docs) e [`.planning`](./.planning)
- fundacao do backend criada em [`/backend`](./backend)
- stack Docker Compose para frontend, backend e PostGIS
- autenticacao MVP e tela inicial de acesso

## Funcionalidades Previstas No MVP

- autenticacao com email/senha e JWT
- cadastro de fazendas e multiplos talhoes
- desenho e edicao de poligonos no mapa
- calculo automatico de area em hectares
- dados agronomicos do talhao e historico
- calendario de planejamento com regras de ZARC
- monitoramento climatico por centroid do talhao
- camadas Sentinel-2 RGB e NDVI
- historico de NDVI e correlacao com chuva
- alertas operacionais de clima e vegetacao
- dashboard com saude, prontidao e risco
- exportacao para PDF e formatos geoespaciais (KML/Shapefile)

## Estrutura Do Repositorio

- [`/safra-plan`](./safra-plan): aplicacao frontend
- [`/backend`](./backend): API, schema Prisma e configuracoes de runtime
- [`/docker-compose.yml`](./docker-compose.yml): orquestracao local de servicos
- [`/docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md): arquitetura viva do sistema
- [`/docs/API.md`](./docs/API.md): contratos de API e integracoes
- [`/docs/DEPLOY.md`](./docs/DEPLOY.md): guia de deploy e ambiente
- [`.planning/PROJECT.md`](./.planning/PROJECT.md): contexto do projeto
- [`.planning/REQUIREMENTS.md`](./.planning/REQUIREMENTS.md): requisitos ativos
- [`.planning/config.json`](./.planning/config.json): configuracoes de workflow

## Instalacao E Execucao

### Pre-Requisitos

- Node.js 20+
- npm 10+
- Docker Desktop com containers Linux habilitados (para fluxo Docker)

### 1. Clonar E Configurar

```bash
git clone <url-do-repositorio>
cd safrabox
copy .env.example .env
```

### 2. Rodar Com Docker (recomendado)

```bash
docker compose up --build
```

Servicos:

- Frontend: `http://localhost:5173`
- API Backend: `http://localhost:3333`
- Health da API: `http://localhost:3333/api/health`

Parar stack:

```bash
docker compose down
```

### 3. Rodar Local Sem Docker

1. Backend:

```bash
cd backend
npm install
npm run prisma:generate
npx prisma db push
npm run dev
```

2. Frontend (novo terminal):

```bash
cd safra-plan
npm install
npm run dev
```

3. Abrir:

- Frontend: `http://localhost:5173`
- Health da API: `http://localhost:3333/api/health`

### 4. Verificacao De Build

```bash
cd backend
npm run build
cd ../safra-plan
npx tsc -b
```

## Configuracao De Chaves/API Keys

Integracoes planejadas que exigem variaveis de ambiente:

- credenciais do Sentinel Hub
- chave de API de clima (HG Brasil, Climatempo, Embrapa-compativel)
- segredo JWT
- URL de conexao PostgreSQL

Detalhes de configuracao:

- [`docs/API.md`](./docs/API.md)
- [`docs/DEPLOY.md`](./docs/DEPLOY.md)

## Documentacao

Documentacao principal em `docs`:

- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md): modulos, fluxo de dados e decisoes tecnicas
- [`docs/API.md`](./docs/API.md): contratos de endpoint, autenticacao, payloads e exemplos
- [`docs/DEPLOY.md`](./docs/DEPLOY.md): guia local, Docker e deploy

Artefatos de planejamento:

- [`.planning/PROJECT.md`](./.planning/PROJECT.md)
- [`.planning/REQUIREMENTS.md`](./.planning/REQUIREMENTS.md)
- [`.planning/ROADMAP.md`](./.planning/ROADMAP.md)
- [`.planning/STATE.md`](./.planning/STATE.md)

## Workflow GSD

Este projeto segue fluxo GSD-first.

Fluxo esperado:

1. discutir a fase
2. planejar a fase com pesquisa
3. executar em ondas com commits atomicos
4. verificar o trabalho
5. preparar para ship

## Guia De Contribuicao

Contribuicoes sao bem-vindas, principalmente em:

- integracoes climaticas brasileiras
- ferramentas geoespaciais
- fluxos de sensoriamento remoto
- UX para operador de campo e produtor
- melhoria de documentacao

Fluxo sugerido:

1. criar ou escolher branch
2. manter commits atomicos e claros
3. documentar mudancas de comportamento
4. atualizar docs quando API/arquitetura mudar
5. validar o fluxo impactado antes do PR

## Licenca

MIT

## Creditos

Projeto criado por Otacilio de Oliveira Neto.

