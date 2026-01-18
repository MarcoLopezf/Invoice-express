# Build Stage
FROM node:23-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

# Production Stage
FROM node:23-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --only=production

COPY --from=builder /app/dist ./dist

# Copy migrations to where the compiled script expects them
COPY --from=builder /app/src/persistence/migrations ./dist/persistence/migrations
# Copy migration script transpiled? No, let's copy source for now or handle migration in prod appropriately.
# Simplest for now: Copy src/scripts/migrate.ts and run with ts-node (added to devDependencies but available in builder)?
# Better: Transpile migration script too. 
# Or: install ts-node in prod (not ideal).
# Let's adjust migration strategy for prod docker later if needed. For now assume migration runs from outside or we copy source.

EXPOSE 3000

ENV NODE_ENV=production

CMD ["node", "dist/index.js"]
