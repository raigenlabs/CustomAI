<div align="center">

<img src="./public/logo.svg" alt="CustomAI Logo" width="96" height="96" />

# CustomAI

**A No-Code AI Interface · Universal AI API Frontend**

Connect to any AI model instantly without building your own frontend.  
Support for OpenAI, Anthropic, Google Gemini, Hugging Face, and 20+ more AI services.

[![License: MIT](https://img.shields.io/badge/License-MIT-7c3aed.svg)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-3178c6.svg)](./tsconfig.json)
[![React 19](https://img.shields.io/badge/React-19-61dafb.svg)](./package.json)
[![Express Proxy](https://img.shields.io/badge/Backend-Express%204-000000.svg)](./server.ts)

<br />

<img src="./src/assets/images/customai_readme_banner_1797577335176.jpg" alt="CustomAI Banner" width="100%" />

</div>

---

## Overview

**CustomAI** eliminates the repetitive frontend boilerplate required to test and interact with modern AI APIs. Paste an API key (or launch a local Ollama / LM Studio / vLLM server) and immediately chat, stream responses, generate images, or export production SDK snippets—with **zero server-side credential persistence**.

### What Changed in the Modern Rewrite

The original HTML/CSS/JS prototype suffered from browser CORS blocks when calling Anthropic, Hugging Face, DeepSeek, or local endpoints directly, lacked SSE streaming, and targeted legacy 2024 model IDs. The modern CustomAI stack upgrades every layer:

- **React 19 + TypeScript + Tailwind CSS v4**: Modular, accessible, frosted-glass studio workbench preserving CustomAI's Obsidian & Royal Violet visual identity.
- **Stateless Express Proxy (`server.ts`)**: Routes requests server-side in memory to eliminate browser CORS restrictions while never writing user API keys to disk, logs, or databases.
- **Pure BYOK Flow**: Select any provider, supply your own API key (or point directly to local Ollama / LM Studio / vLLM), test connectivity live, and start chatting immediately.
- **Normalized SSE Streaming & GFM Markdown**: Streams token deltas in real time across OpenAI, Anthropic Messages, Google Gemini, and Cohere v2 protocols with safe Markdown rendering, tables, and copyable code blocks.
- **Unified Parameter Controls**: Configure system prompts, temperature, max output tokens, JSON output mode, and streaming behavior per provider inside one clean rail.
- **Live SDK Code Export**: Generate copy-ready **cURL**, **TypeScript**, and **Python** code matching your active workbench configuration.

---

## Supported AI Providers (26 Services)

| Category | Providers | Default Models |
| :--- | :--- | :--- |
| **Frontier Labs** | OpenAI, Anthropic, Google Gemini (BYOK), xAI (Grok), DeepSeek, Mistral AI, Cohere, Perplexity, AI21 Labs | `gpt-4.1`, `claude-sonnet-4-5-20250929`, `gemini-2.5-flash`, `grok-3`, `deepseek-chat`, `mistral-large-latest`, `command-a-03-2025`, `sonar-pro`, `jamba-large-1.6` |
| **Inference Clouds** | Hugging Face (`router.huggingface.co/v1`), OpenRouter, Groq, Together AI, Fireworks AI, Cerebras, SambaNova, NVIDIA NIM, DeepInfra, Novita AI, Hyperbolic, Nebius AI Studio, Featherless AI | `Llama-3.3-70B-Instruct`, `DeepSeek-R1`, `Qwen2.5-72B-Instruct`, `FLUX.1-schnell` |
| **Local & Self-Hosted** | Ollama (`:11434/v1`), LM Studio (`:1234/v1`), vLLM (`:8000/v1`) | `llama3.3`, `qwen2.5-coder`, `deepseek-r1`, `gemma3` |
| **Custom** | Custom OpenAI-Compatible / FastAPI / LiteLLM | Any `http://` or `https://` endpoint |

---

## Architecture

```text
┌────────────────────────────────────────────────────────────────────┐
│                     React 19 + Vite Frontend                       │
│  [Workbench: Chat · Image]             [26+ Provider Directory]    │
│  Credentials stored in memory / optional tab-scoped sessionStorage │
└───────────────────────────────┬────────────────────────────────────┘
                                │ HTTPS / SSE
                                ▼
┌────────────────────────────────────────────────────────────────────┐
│                 Stateless Express Proxy (server.ts)                │
│  • SSRF & Protocol Guard (blocks cloud metadata hosts)             │
│  • Unified Protocol Adapter (OpenAI · Anthropic · Gemini · Cohere) │
│  • Zero server-side AI keys or credential persistence              │
└───────────────────────────────┬────────────────────────────────────┘
                                │ Ephemeral Upstream TLS
                                ▼
      OpenAI · Anthropic · Gemini · HuggingFace · Ollama · Custom
```

---

## Quickstart

### Prerequisites

- **Node.js** `>= 20.x` (Node `22.x` recommended)
- **npm** `>= 10.x`

### Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/raigenlabs/CustomAI.git
cd CustomAI

# 2. Install dependencies
npm install

# 3. Configure optional server environment variables
cp .env.example .env

# 4. Start development server (Express + Vite middleware on port 3000)
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### Environment Variables

| Variable | Required | Description |
| :--- | :--- | :--- |
| `PORT` | Optional | HTTP server port (defaults to `3000`) |
| `APP_URL` | Optional | Public URL of your deployed CustomAI instance |

---

## Verification & Testing

```bash
# Run unit tests for provider registry, SSRF guards, protocol builders, and SSE parsers
npm test

# Type-check TypeScript across frontend, shared logic, and server
npm run lint

# Build production client bundle and Express server bundle
npm run build

# Start production server
npm start
```

---

## Project Documentation

- **[API Documentation](./API.md)** — REST & SSE endpoints, request/response schemas, and error handling
- **[Security Policy](./SECURITY.md)** — Zero-retention architecture, SSRF protections, and vulnerability reporting
- **[Deployment Guide](./DEPLOYMENT.md)** — Vercel, Docker, Cloud Run, Render, Fly.io, and Nginx SSE configuration
- **[Contributing Guide](./CONTRIBUTING.md)** — How to add new providers, run tests, and submit pull requests
- **[Code of Conduct](./CODE_OF_CONDUCT.md)** — Community standards
- **[MIT License](./LICENSE)** — Open-source licensing terms

---

<div align="center">
Maintained by <a href="https://github.com/raigenlabs"><strong>Raigen Labs</strong></a> · Licensed under the <a href="./LICENSE">MIT License</a>
</div>
