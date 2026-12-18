# Deployment Guide

CustomAI ships as a unified full-stack TypeScript application: a React 19 + Vite frontend served alongside a stateless Express backend. The local server listens on port `3000` by default (configurable via `PORT`).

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
- `dist/` — Optimized Vite client bundle, copied source assets, and the bundled Express server at `dist/server.mjs`.
- `public/` — A copy of the completed client bundle merged with the existing public logo and provider icons. This directory is used as the static output directory on Vercel.

The copy step deliberately merges files into `public/`; it does not clear that directory.

---

## 2. Vercel Deployment

CustomAI uses both a frontend and an Express API. Vercel detects the root-level `server.ts` Express entrypoint and runs it as a Vercel Function. The build also copies the Vite frontend output into `public/`, which Vercel serves from its CDN. On Vercel, Express handles API requests; it does not serve the frontend through `express.static()` or an Express SPA catch-all.

### Import the repository

1. Push or merge the deployment changes into the GitHub branch you want to deploy.
2. In the [Vercel dashboard](https://vercel.com/new), choose **Add New → Project** and import `raigenlabs/CustomAI`.
3. Use the repository's root directory (the folder containing `package.json` and `vercel.json`).
4. Use **Node.js 22.x**. The `engines` field in `package.json` specifies Node.js `>=22.12.0`.

### Build settings

The repository's `vercel.json` supplies the build command and function configuration. Confirm the project uses:

- **Build Command**: `npm run build` (also set in `vercel.json`)
- **Output Directory**: leave the framework default; do not override it with `dist` or `public`
- **Install Command**: `npm install` (or Vercel's detected npm install command)
- **Root Directory**: repository root

Vercel serves static files placed in `public/` from its CDN and routes backend requests to the Express function. The build script copies the Vite output into `public/` while preserving the existing logo and provider assets. The function's `includeFiles: "dist/**"` setting keeps the Vite build available inside the function bundle for diagnostics or server-side use. Vercel's Express integration does not use `express.static()` as its static-file hosting mechanism, so the Express server skips its local static middleware and SPA catch-all when `VERCEL` is set. For local production, Express serves `dist/` and resolves it from the repository working directory.

### Runtime behaviour and limits

- `server.ts` remains the Express entrypoint. It handles `/api/health`, `/api/proxy/test`, `/api/proxy/chat`, `/api/proxy/image`, and the SPA fallback.
- The `functions.server.ts.maxDuration` setting requests up to 300 seconds. Vercel enforces plan- and account-specific function duration limits; the effective limit may be lower. Check the limits for your Vercel plan before relying on long-running provider requests.
- Chat uses Server-Sent Events (SSE). Verify streaming on the deployed URL because serverless execution and platform limits differ from a continuously running local Express process.
- The app uses BYOK (bring your own key): visitors provide their own provider credentials. No provider API keys need to be added as Vercel environment variables for normal BYOK use.
- `PORT` is not needed for the Vercel deployment; Vercel manages the function's request listener.
- Local Ollama, LM Studio, or vLLM services running on a visitor's private computer or on `localhost` are not directly reachable from a cloud-hosted CustomAI instance. A remote deployment needs a separately reachable, securely exposed inference endpoint.

### Post-deployment smoke test

After Vercel reports a successful deployment, check:

1. Open the deployment URL and confirm the CustomAI interface loads.
2. Open `https://YOUR-DEPLOYMENT-URL/api/health`; it should return JSON with `"status":"ok"`.
3. Test a provider connection using a valid API key.
4. Send a chat prompt and confirm streamed responses arrive incrementally.
5. Test image generation with a provider/model that supports it.
6. Refresh the page on the root URL and verify the app still loads.

A successful build alone does not prove that every provider, streaming response, or image-generation request works. Check the Vercel Function logs if an API request fails.

---

## 3. Docker Deployment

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

## 4. Cloud Run / Render / Railway / Fly.io

CustomAI works on Node.js or container platforms with no server-side AI keys required for the BYOK flow:

- **Build Command**: `npm ci && npm run build`
- **Start Command**: `npm start`
- **Health Check Path**: `/api/health`
- **Environment Variables**:
  - `NODE_ENV=production`
  - `PORT=3000` (or the platform-injected `$PORT`)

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

## 5. Reverse Proxy Configuration (Nginx SSE Streaming)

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

## 6. Connecting Local Inference (Ollama / LM Studio / vLLM)

When running CustomAI locally alongside local model runners:

1. Start Ollama (`ollama serve`), LM Studio Local Server, or vLLM (`vllm serve ...`).
2. Select **Ollama (Local)**, **LM Studio (Local)**, or **vLLM (Self-Hosted)** in the CustomAI workbench.
3. If CustomAI runs inside Docker while Ollama runs on the host machine, set **Endpoint Base URL** to `http://host.docker.internal:11434/v1`.

For a cloud-hosted CustomAI deployment, a local endpoint such as `localhost` or a private LAN address refers to the cloud function's environment, not the visitor's computer. Use a remote endpoint only if it is intentionally exposed and protected with appropriate authentication and network controls.
