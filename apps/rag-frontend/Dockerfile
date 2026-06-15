FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@10.30.3 --activate
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/rag-frontend/package.json ./apps/rag-frontend/
RUN pnpm install --frozen-lockfile --filter rag-frontend...

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/rag-frontend/node_modules ./apps/rag-frontend/node_modules
COPY apps/rag-frontend ./apps/rag-frontend
COPY package.json pnpm-workspace.yaml ./
WORKDIR /app/apps/rag-frontend
RUN pnpm build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN corepack enable && corepack prepare pnpm@10.30.3 --activate
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/rag-frontend/node_modules ./apps/rag-frontend/node_modules
COPY --from=builder /app/apps/rag-frontend/dist ./apps/rag-frontend/dist
COPY --from=builder /app/apps/rag-frontend/package.json ./apps/rag-frontend/package.json
COPY --from=builder /app/apps/rag-frontend/src ./apps/rag-frontend/src
COPY --from=builder /app/apps/rag-frontend/vite.config.ts ./apps/rag-frontend/vite.config.ts
COPY --from=builder /app/apps/rag-frontend/tsconfig.json ./apps/rag-frontend/tsconfig.json
EXPOSE 3000
CMD ["pnpm", "--dir", "apps/rag-frontend", "preview", "--host", "0.0.0.0", "--port", "3000"]
