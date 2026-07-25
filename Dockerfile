# Multi-stage Dockerfile for RecoveryAI Platform
FROM node:20-alpine AS backend-build
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci --only=production
COPY server/ ./

FROM node:20-alpine AS frontend-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm install
COPY client/ ./
RUN npm run build

FROM node:20-alpine AS production
WORKDIR /app
COPY --from=backend-build /app/server ./server
COPY --from=frontend-build /app/client/dist ./client/dist

EXPOSE 5000
CMD ["node", "server/src/server.js"]
