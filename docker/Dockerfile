FROM node:20-alpine

WORKDIR /app

# Install backend dependencies first for layer caching
COPY server/package*.json ./server/
RUN cd /app/server && npm install --omit=dev

# Copy application backend and static frontend
COPY server ./server
COPY assets ./assets
COPY index.html login.html signup.html app.html ./

RUN chown -R node:node /app
USER node

ENV NODE_ENV=production \
    PORT=3000 \
    COOKIE_SECURE=false

EXPOSE 3000

CMD ["node", "server/server.js"]
