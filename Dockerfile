# syntax=docker/dockerfile:1
FROM node:24-bookworm-slim AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npx vite build

FROM node:24-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=5174
ENV DB_PATH=./data/studio-vlnka.db

RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates \
  && rm -rf /var/lib/apt/lists/* \
  && groupadd -r app && useradd -r -g app app \
  && mkdir -p /app/data && chown -R app:app /app

COPY package*.json ./
RUN npm ci --omit=dev=false && npm cache clean --force

COPY --from=build /app/dist ./dist
COPY --from=build /app/server ./server
COPY --from=build /app/src ./src
COPY --from=build /app/public ./public
COPY --from=build /app/index.html ./index.html
COPY --from=build /app/vite.config.ts ./vite.config.ts
COPY --from=build /app/tsconfig.json ./tsconfig.json
COPY --from=build /app/docs ./docs
COPY --from=build /app/README.md ./README.md
COPY --from=build /app/.env.example ./.env.example

USER app
EXPOSE 5174
CMD ["node", "--import", "tsx", "server/index.ts"]
