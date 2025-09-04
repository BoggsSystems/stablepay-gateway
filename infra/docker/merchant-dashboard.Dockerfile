FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy package files
COPY package.json pnpm-workspace.yaml ./
COPY apps/merchant-dashboard/package.json ./apps/merchant-dashboard/
COPY packages/*/package.json ./packages/*/

# Install pnpm and dependencies
RUN corepack enable pnpm && pnpm install --frozen-lockfile

# Build the app
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build packages first
RUN corepack enable pnpm && \
    pnpm --filter "@stablepay/config" build && \
    pnpm --filter "@stablepay/ui" build && \
    pnpm --filter "@stablepay/hooks" build && \
    pnpm --filter "@stablepay/api-client" build

# Build merchant dashboard app
RUN pnpm --filter "merchant-dashboard" build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/apps/merchant-dashboard/public ./public

# Set permissions for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

COPY --from=builder --chown=nextjs:nodejs /app/apps/merchant-dashboard/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/merchant-dashboard/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]