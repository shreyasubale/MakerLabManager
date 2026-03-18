FROM node:22-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

FROM base AS build
WORKDIR /app
COPY . .
RUN pnpm install --frozen-lockfile
RUN pnpm build

FROM base AS production
WORKDIR /app
COPY --from=build /app/apps/api/dist ./dist
COPY --from=build /app/apps/api/node_modules ./node_modules
COPY --from=build /app/apps/web/dist ./web/dist
COPY --from=build /app/apps/api/package.json ./package.json

RUN mkdir -p /data
ENV DATABASE_URL=/data/makerlabmanager.db
ENV NODE_ENV=production

EXPOSE 3000
CMD ["node", "dist/main.js"]
