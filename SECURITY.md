# Security Policy

## Security Architecture

CustomAI is built around a **zero-retention, stateless proxy architecture**:

1. **No Server-Side Credential Storage**
   - User-supplied API keys for BYOK providers (OpenAI, Anthropic, Gemini, Hugging Face, etc.) are held strictly in browser React state or optional tab-scoped `sessionStorage`.
   - The Express backend (`server.ts`) forwards credentials in memory for the duration of a single HTTP request and never persists keys to disk, databases, or server logs.
   - No shared server-side AI API keys are stored or required by the backend.

2. **SSRF & Protocol Guardrails**
   - `validateBaseUrl` in `src/shared/providers.ts` restricts custom endpoints to `http:` and `https:` schemes and blocks cloud instance metadata addresses (`169.254.169.254`, `metadata.google.internal`, `metadata.goog`).
   - Requests enforce strict timeouts (`15s` for connection tests, `90s` for chat/image proxy calls) and bounded JSON payload sizes (`4mb`).

3. **Safe Rendering (XSS Prevention)**
   - Assistant responses are rendered via `react-markdown` and `remark-gfm` using React virtual DOM bindings—never `dangerouslySetInnerHTML` or unescaped `innerHTML`.

## Self-Hosting Recommendations

- **Run behind HTTPS** in production so user API keys in transit between browser and proxy are encrypted via TLS.
- **Add network-level access controls** (VPN, Cloudflare Access, or reverse-proxy auth) if deploying an instance on a network with access to private internal model servers (e.g., internal vLLM or Ollama clusters).
- **Disable proxy access buffering** in reverse proxies for SSE endpoints without disabling HTTPS enforcement.

## Supported Versions

| Version | Supported |
| :--- | :--- |
| `2.x` (React + TypeScript + Express Proxy) | Yes |
| `1.x` (Legacy static HTML/JS) | No (Upgrade recommended) |

## Reporting a Vulnerability

If you discover a security vulnerability in CustomAI, please **do not open a public GitHub issue**.

Instead, report it privately via email to **raigenlabs@gmail.com** (or through GitHub Security Advisories on `raigenlabs/CustomAI`) with:

- A clear description of the vulnerability and potential impact
- Steps to reproduce or a minimal proof-of-concept
- Any suggested remediation if known

We aim to acknowledge reports within **48 hours** and provide a resolution timeline within **7 days**.
