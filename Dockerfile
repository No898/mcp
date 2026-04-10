# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src/ ./src/
RUN npm run build

# Stage 2: Production
FROM node:20-alpine

LABEL org.opencontainers.image.source="https://github.com/freeloapp/mcp" \
      org.opencontainers.image.description="Freelo MCP Server - AI assistant integration with Freelo project management" \
      org.opencontainers.image.licenses="MIT"

RUN addgroup -g 1001 -S mcpuser && \
    adduser -S mcpuser -u 1001 -G mcpuser

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force

COPY --from=builder /app/dist/ ./dist/
COPY --chmod=755 bin/ ./bin/

# HTTP mode as default for production
ENV MCP_TRANSPORT=http
ENV MCP_HTTP_PORT=3000
ENV MCP_HTTP_HOST=0.0.0.0

EXPOSE 3000

USER mcpuser

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD wget -q --spider http://localhost:3000/health || exit 1

ENTRYPOINT ["node", "dist/index.js"]
