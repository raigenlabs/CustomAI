# API Documentation

CustomAI exposes a lightweight, stateless HTTP & Server-Sent Events (SSE) API from `server.ts`. All proxy endpoints execute upstream calls server-side to eliminate browser CORS restrictions and normalize provider protocols.

Base URL (local): `http://localhost:3000`

---

## 1. Health Check

### `GET /api/health`

Returns server readiness, operating mode, and total configured providers.

**Response `200 OK`**

```json
{
  "status": "ok",
  "mode": "stateless-byok",
  "providerCount": 26,
  "timestamp": "2026-12-17T23:00:00.000Z"
}
```

---

## 2. Verify Provider Connection

### `POST /api/proxy/test`

Validates credentials, base URL safety, and upstream model reachability with a 15-second timeout.

**Request Body**

```json
{
  "providerId": "anthropic",
  "apiKey": "sk-ant-...",
  "model": "claude-sonnet-4-5-20250929",
  "customBaseUrl": ""
}
```

**Response `200 OK`**

```json
{
  "ok": true,
  "providerId": "anthropic",
  "model": "claude-sonnet-4-5-20250929",
  "latencyMs": 312,
  "message": "Connected to Anthropic in 312 ms"
}
```

**Error Response `400` / `401` / `502`**

```json
{
  "ok": false,
  "error": "Authentication failed (401). Verify your API key and model permissions."
}
```

---

## 3. Universal Chat & Streaming Proxy

### `POST /api/proxy/chat`

Normalizes OpenAI-compatible, Anthropic Messages, Google Gemini, and Cohere v2 protocols into a single request/response contract.

**Request Body**

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `providerId` | `string` | Yes | Provider ID from `src/shared/providers.ts` (e.g. `openai`, `anthropic`, `deepseek`, `ollama`, `custom`) |
| `apiKey` | `string` | Conditional | Required for cloud BYOK providers; optional for local/custom endpoints |
| `customBaseUrl` | `string` | Conditional | Required when `providerId` is `custom` |
| `model` | `string` | No | Overrides the provider's default text model |
| `messages` | `Array<{ role, content }>` | Yes | Ordered conversation history (`user` / `assistant`) |
| `systemPrompt` | `string` | No | System instructions applied across protocols |
| `temperature` | `number` | No | Sampling temperature (`0.0` – `2.0`, default `0.7`) |
| `maxTokens` | `number` | No | Maximum output tokens (default `2048`) |
| `jsonMode` | `boolean` | No | Requests JSON-formatted output where supported |
| `stream` | `boolean` | No | Enables normalized SSE streaming (default `true`) |

**Streaming Response (`stream: true`, `Content-Type: text/event-stream`)**

```text
data: {"delta":"Hello"}

data: {"delta":" world!"}

data: {"done":true,"model":"gpt-4.1","latencyMs":640}
```

If an upstream error occurs mid-stream:

```text
data: {"error":"Rate limit or quota exceeded (429)."}
```

**Non-Streaming Response (`stream: false`, `Content-Type: application/json`)**

```json
{
  "text": "Hello world!",
  "model": "gpt-4.1",
  "latencyMs": 580,
  "usage": {
    "prompt_tokens": 12,
    "completion_tokens": 4
  }
}
```

---

## 4. Image Generation Proxy

### `POST /api/proxy/image`

Generates images via OpenAI (`/images/generations`), xAI, Together AI, Hugging Face Inference Router (`FLUX.1-schnell`), or custom OpenAI-compatible image endpoints.

**Request Body**

```json
{
  "providerId": "openai",
  "apiKey": "sk-...",
  "model": "gpt-image-1",
  "prompt": "Minimalist obsidian glass prism refracting violet light",
  "size": "1024x1024"
}
```

**Response `200 OK`**

```json
{
  "dataUrl": "data:image/png;base64,...",
  "revisedPrompt": "...",
  "model": "gpt-image-1",
  "latencyMs": 4210
}
```
