# ── Stage 1: Node.js dependency install ──────────────────────────
FROM node:20-alpine AS node-deps

WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

# ── Stage 2: Next.js build ────────────────────────────────────────
FROM node:20-alpine AS node-builder

WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

COPY . .
# Generate Prisma client before building
RUN npx prisma generate
RUN npm run build

# ── Stage 3: Python agent ─────────────────────────────────────────
FROM python:3.11-slim AS python-agent

WORKDIR /agent
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY agent/ ./agent/

# ── Stage 4: Final combined image ────────────────────────────────
FROM node:20-alpine AS final

# Install Python in the Node alpine image
RUN apk add --no-cache python3 py3-pip

WORKDIR /app

# Copy Next.js production build
COPY --from=node-builder /app/.next/standalone ./
COPY --from=node-builder /app/.next/static ./.next/static
COPY --from=node-builder /app/public ./public

# Copy production node_modules (standalone output already includes them,
# but we copy the prisma client explicitly)
COPY --from=node-builder /app/node_modules/.prisma ./node_modules/.prisma

# Copy Python agent
COPY --from=python-agent /usr/local/lib/python3.11 /usr/local/lib/python3.11
COPY --from=python-agent /usr/local/bin/python3 /usr/local/bin/python3
COPY agent/ ./agent/

# Build metadata
ARG BUILD_DATE
ARG GIT_SHA
LABEL org.opencontainers.image.created="$BUILD_DATE"
LABEL org.opencontainers.image.revision="$GIT_SHA"

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["node", "server.js"]
