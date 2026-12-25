FROM node:24-alpine AS dung
WORKDIR /app
COPY package.json package-lock.json ./
COPY web/package.json web/
COPY backend/package.json backend/
RUN npm ci --no-audit --no-fund
COPY scripts scripts
RUN node scripts/tai-pocketbase.mjs
COPY web web
RUN npm run build

FROM alpine:3.22
RUN apk add --no-cache ca-certificates && mkdir /pb_data && chown 1000:1000 /pb_data
COPY --from=dung /app/.pb/pocketbase /usr/local/bin/pocketbase
COPY backend/pb_hooks /app/pb_hooks
COPY backend/pb_migrations /app/pb_migrations
COPY --from=dung /app/web/dist /app/web
ENV GOMEMLIMIT=256MiB
USER 1000:1000
EXPOSE 8090
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD wget -qO /dev/null http://127.0.0.1:8090/api/health
CMD ["pocketbase", "serve", "--http=0.0.0.0:8090", "--dir=/pb_data", "--hooksDir=/app/pb_hooks", "--migrationsDir=/app/pb_migrations", "--publicDir=/app/web", "--automigrate=false", "--hooksPool=5"]
