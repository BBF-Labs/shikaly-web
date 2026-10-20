# syntax=docker/dockerfile:1

##
## Shikaly Web (Next.js) image.
##
## Targets:
##   dev        -> used by docker-compose for local development (source bind-mounted)
##   production -> standalone Next.js server, used by CI to build/validate the
##                  image, and by the self-hosted server (docker-compose.prod.yml)
##

FROM node:22-alpine AS base
# Next.js's build toolchain (SWC's native binary) needs glibc compat on
# musl-based Alpine, or the build fails — see Next.js's own Docker example.
RUN apk add --no-cache libc6-compat
RUN npm install -g npm@latest
WORKDIR /app

# ---------------------------------------------------------------------------
# dev: node_modules baked in, source bind-mounted by docker-compose so edits
# show up without a rebuild.
# ---------------------------------------------------------------------------
FROM base AS dev
COPY package.json package-lock.json ./
RUN npm ci
EXPOSE 3000
CMD ["npm", "run", "dev"]

# ---------------------------------------------------------------------------
# builder: full deps + source, produces the standalone build output (which
# already includes only the production node_modules it needs).
# ---------------------------------------------------------------------------
FROM base AS builder
COPY package.json package-lock.json ./
RUN npm ci

# Next.js inlines NEXT_PUBLIC_* at build time. Pass via `--build-arg` /
# compose `args` (servers: host `.env`; CI: empty/placeholder is fine).
# Declared after `npm ci` so env changes don't bust the dep layer.
# Do not COPY `.env` — it is gitignored and listed in `.dockerignore`.
ARG NEXT_PUBLIC_API_BASE_URL
ARG NEXT_PUBLIC_SITE_URL="http://localhost:3000"
ARG NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY
ARG NEXT_PUBLIC_REVERB_APP_KEY
ARG NEXT_PUBLIC_REVERB_HOST
ARG NEXT_PUBLIC_REVERB_PORT
ARG NEXT_PUBLIC_REVERB_SCHEME

ENV NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL \
    NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL:-http://localhost:3000} \
    NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=$NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY \
    NEXT_PUBLIC_REVERB_APP_KEY=$NEXT_PUBLIC_REVERB_APP_KEY \
    NEXT_PUBLIC_REVERB_HOST=$NEXT_PUBLIC_REVERB_HOST \
    NEXT_PUBLIC_REVERB_PORT=$NEXT_PUBLIC_REVERB_PORT \
    NEXT_PUBLIC_REVERB_SCHEME=$NEXT_PUBLIC_REVERB_SCHEME

COPY . .
RUN npm run build

# ---------------------------------------------------------------------------
# production: standalone server only — no source, no dev deps, no build tools.
# ---------------------------------------------------------------------------
FROM base AS production
ENV NODE_ENV=production
ENV HOSTNAME="0.0.0.0"
ENV PORT=3000
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000
CMD ["node", "server.js"]
