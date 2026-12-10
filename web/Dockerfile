# Production image (VPS with Docker). Built by docker compose straight from
# the GitHub repo: see docs/despliegue.md ("VPS con Docker").
FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG NEXT_PUBLIC_SITE_URL=https://cafeycacaojoseantonio.pe
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL NEXT_TELEMETRY_DISABLED=1
# The build prerenders with a throwaway local database (PGlite), never shipped.
RUN PGLITE_DIR=/tmp/build-db npm run build

FROM node:22-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends postgresql-client && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000 \
    UPLOADS_DIR=/data/fotos VOUCHERS_DIR=/data/comprobantes
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
COPY --from=build /app/drizzle ./drizzle
COPY --from=build /app/scripts ./scripts
RUN mkdir -p /data/fotos /data/comprobantes && chown -R node:node /data /app
USER node
EXPOSE 3000
CMD ["node", "server.js"]
