# --- base ---
FROM node:20-alpine AS base
WORKDIR /app

# --- deps ---
FROM base AS deps
# samo package datoteke za bolji cache
COPY package.json package-lock.json* ./
RUN npm ci || npm install

# --- dev/runtime ---
FROM base AS dev
ENV NODE_ENV=development
# preuzmi node_modules iz prethodnog stage-a
COPY --from=deps /app/node_modules /app/node_modules
# kopiraj ostatak koda (kod će se i bind-mountati u composeu)
COPY . .
EXPOSE 3000
CMD ["npm","run","dev"]