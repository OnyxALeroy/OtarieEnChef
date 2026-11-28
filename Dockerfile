FROM node:22-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .

RUN mkdir -p data && chown -R node:node /app
USER node

CMD ["node", "index.js"]
