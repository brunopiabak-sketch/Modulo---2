# ---- base: dependencias compartilhadas entre os estagios ----
FROM node:20-alpine AS base
WORKDIR /app
COPY package*.json ./

# ---- development: todas as deps + nodemon, usado localmente com hot-reload ----
FROM base AS development
RUN npm install
COPY --chown=node:node src ./src
COPY --chown=node:node db ./db
USER node
CMD ["npx", "nodemon", "--legacy-watch", "src/server.js"]

# ---- production: imagem enxuta, usada em CI/CD e implantacao ----
FROM base AS production
ENV NODE_ENV=production
RUN npm install --omit=dev
COPY --chown=node:node src ./src
COPY --chown=node:node db ./db
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]
