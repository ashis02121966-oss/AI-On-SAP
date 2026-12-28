FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

ENV NODE_ENV=production
ENV PORT=5063
EXPOSE 5063

CMD ["sh", "-c", "node scripts/seed-local-db.mjs && node scripts/preview.mjs --port ${PORT:-5063}"]
