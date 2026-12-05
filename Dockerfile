FROM node:22-slim AS base
WORKDIR /app
RUN apt-get update && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package.json ./
RUN npm install

FROM base AS builder
COPY prisma/ ./prisma/
RUN npx prisma generate
COPY . .
RUN npm run build

FROM base AS test
COPY prisma/ ./prisma/
RUN npx prisma generate
COPY . .
WORKDIR /app

FROM node:22-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN apt-get update && apt-get install -y ca-certificates && rm -rf /var/lib/apt/lists/*
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/package.json ./
COPY --from=builder /app/test ./test
COPY --from=builder /app/vitest.config.e2e.ts ./vitest.config.e2e.ts
EXPOSE 3000
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main"]
