# Deployment Guide

CustomAI ships as a unified full-stack TypeScript application: a React 19 + Vite frontend served alongside a stateless Express backend on port `3000` (configurable via `PORT`).

---

## 1. Local Production Build

```bash
npm ci
npm run lint
npm test
npm run build
NODE_ENV=production PORT=3000 npm start
```

`npm run build` outputs:
- `dist/` — Optimized static Vite client bundle + copied assets
- `dist/server.mjs` — Bundled Express server

---

## 2. Docker Deployment

Create a `Dockerfile` in the project root:

```dockerfile
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", "dist/server.mjs"]
```

Build and run the container:

```bash
docker build -t customai:latest .
docker run -d \
  --name customai \
  -p 3000:3000 \
  customai:latest
```

---

## 3. Cloud Run / Render / Railway / Fly.io

CustomAI works out of the box on any Node.js or container PaaS with zero server-side AI keys required:

- **Build Command**: `npm ci && npm run build`
- **Start Command**: `npm start`
- **Health Check Path**: `/api/health`
- **Environment Variables**:
  - `NODE_ENV=production`
  - `PORT=3000` (or platform-injected `$PORT`)

### Google Cloud Run

```bash
gcloud run deploy customai \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --port 3000
```

---

## 4. Reverse Proxy Configuration (Nginx SSE Streaming)

Because CustomAI streams AI responses over **Server-Sent Events (SSE)**, reverse proxies must disable response buffering so tokens arrive incrementally:

```nginx
server {
    listen 443 ssl http2;
    server_name customai.example.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # Critical for real-time SSE token streaming
        proxy_buffering off;
        proxy_cache off;
        chunked_transfer_encoding on;
        proxy_read_timeout 120s;
    }
}
```

---

## 5. Connecting Local Inference (Ollama / LM Studio / vLLM)

When deploying CustomAI locally to talk to local model runners:

1. Start Ollama (`ollama serve`), LM Studio Local Server, or vLLM (`vllm serve ...`).
2. Select **Ollama (Local)**, **LM Studio (Local)**, or **vLLM (Self-Hosted)** in the CustomAI workbench.
3. If CustomAI runs inside Docker while Ollama runs on the host machine, set **Endpoint Base URL** to `http://host.docker.internal:11434/v1`.
