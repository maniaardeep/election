FROM node:24-alpine AS base

# ==============================
# Dependencies
# ==============================
FROM base AS deps

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

# ==============================
# Build Next.js Application
# ==============================
FROM base AS builder

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1

# Public API URL - Build Time
ARG NEXT_PUBLIC_PHP_API_URL

ENV NEXT_PUBLIC_PHP_API_URL=${NEXT_PUBLIC_PHP_API_URL}

RUN npm run build

# ==============================
# Production Runner
# ==============================
FROM base AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# ==============================
# Runtime Environment Variables
# ==============================
ENV PDF_API_URL=https://zenithtechnologyservices.com/pdfaction

# PDF_API_KEY is injected at runtime

# ==============================
# Create User
# ==============================
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# ==============================
# Copy Build Files
# ==============================
COPY --from=builder /app/public ./public

COPY --from=builder --chown=nextjs:nodejs \
    /app/.next/standalone ./

COPY --from=builder --chown=nextjs:nodejs \
    /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]