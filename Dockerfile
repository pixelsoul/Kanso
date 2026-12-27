FROM node:22-alpine AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# The build checks that settings exist but never uses them. Real values are given at run time.
RUN DATABASE_URL=postgres://build BETTER_AUTH_SECRET=placeholder-used-only-while-building \
    npm run build

FROM base AS run
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/drizzle ./drizzle
# For making a password reset link by hand; see README.md.
COPY --from=build --chown=node:node /app/scripts/reset-link.mjs ./scripts/
COPY --from=build --chown=node:node /app/src/features/people/reset-token.ts ./src/features/people/
# The volume for attachments takes over the owner of this folder.
RUN mkdir uploads && chown node:node uploads
USER node
EXPOSE 3000
CMD ["node", "server.js"]
