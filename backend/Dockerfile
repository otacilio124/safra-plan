FROM node:20-bookworm-slim AS base

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma

RUN npm install

COPY tsconfig.json ./
COPY src ./src

RUN npm run prisma:generate

FROM base AS development

EXPOSE 3333

CMD ["npm", "run", "dev"]
