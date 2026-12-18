import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  PROVIDERS,
  buildUpstreamRequest,
  extractAssistantText,
  extractStreamDelta,
  validateProviderRequest,
  type ProxyChatPayload,
  type ProxyImagePayload,
} from './src/shared/providers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

function setSecurityHeaders(res: express.Response) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
}

function sendSseEvent(res: express.Response, data: unknown) {
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

function formatUpstreamError(status: number, rawBody: string): string {
  try {
    const parsed = JSON.parse(rawBody);
    const msg =
      parsed?.error?.message ||
      parsed?.message ||
      parsed?.detail ||
      (typeof parsed?.error === 'string' ? parsed.error : '');
    if (msg) return `Upstream (${status}): ${msg}`;
  } catch {
    // plain text fallback
  }
  if (status === 401 || status === 403) {
    return `Authentication failed (${status}). Verify your API key and model permissions.`;
  }
  if (status === 404) {
    return `Endpoint or model not found (404). Check the model ID and base URL.`;
  }
  if (status === 429) {
    return `Rate limit or quota exceeded (429). Wait briefly or check provider billing.`;
  }
  return `Provider returned HTTP ${status}${rawBody ? `: ${rawBody.slice(0, 220)}` : ''}`;
}

async function createServer() {
  const app = express();

  app.use(express.json({ limit: '4mb' }));
  app.use((_req, res, next) => {
    setSecurityHeaders(res);
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      mode: 'stateless-byok',
      providerCount: PROVIDERS.length,
      timestamp: new Date().toISOString(),
    });
  });

  // Stateless connection test endpoint (eliminates CORS failures)
  app.post('/api/proxy/test', async (req, res) => {
    const { providerId, apiKey, customBaseUrl, model } = req.body as Partial<ProxyChatPayload>;
    if (!providerId) {
      res.status(400).json({ error: 'providerId is required.' });
      return;
    }

    const validation = validateProviderRequest({ providerId, apiKey, customBaseUrl });
    if (!validation.valid || !validation.provider || !validation.baseUrl) {
      res.status(400).json({ error: validation.error || 'Invalid provider configuration.' });
      return;
    }

    const startedAt = Date.now();
    const spec = buildUpstreamRequest(
      {
        providerId,
        apiKey,
        customBaseUrl,
        model: model || validation.provider.defaultTextModel,
        messages: [{ role: 'user', content: 'Respond with OK' }],
        maxTokens: 8,
        temperature: 0,
        stream: false,
      },
      validation.provider,
      validation.baseUrl
    );

    try {
      const upstream = await fetch(spec.url, {
        method: 'POST',
        headers: spec.headers,
        body: JSON.stringify(spec.body),
        signal: AbortSignal.timeout(15000),
      });

      const raw = await upstream.text();
      if (!upstream.ok) {
        res.status(upstream.status).json({
          ok: false,
          error: formatUpstreamError(upstream.status, raw),
        });
        return;
      }

      res.json({
        ok: true,
        providerId,
        model: model || validation.provider.defaultTextModel,
        latencyMs: Date.now() - startedAt,
        message: `Connected to ${validation.provider.name} in ${Date.now() - startedAt} ms`,
      });
    } catch (err: any) {
      const message =
        err?.name === 'TimeoutError'
          ? 'Connection timed out after 15 seconds.'
          : err?.message || 'Unable to reach provider endpoint.';
      res.status(502).json({ ok: false, error: message });
    }
  });

  // Universal Stateless Chat / Completion Proxy (Streaming + Non-streaming)
  app.post('/api/proxy/chat', async (req, res) => {
    const payload = req.body as ProxyChatPayload;
    if (!payload?.providerId || !Array.isArray(payload.messages) || payload.messages.length === 0) {
      res.status(400).json({ error: 'providerId and non-empty messages array are required.' });
      return;
    }

    const validation = validateProviderRequest({
      providerId: payload.providerId,
      apiKey: payload.apiKey,
      customBaseUrl: payload.customBaseUrl,
    });

    if (!validation.valid || !validation.provider || !validation.baseUrl) {
      res.status(400).json({ error: validation.error || 'Invalid configuration.' });
      return;
    }

    const provider = validation.provider;
    const effectiveStream = (payload.stream ?? true) && provider.supportsStreaming;
    const spec = buildUpstreamRequest(
      { ...payload, stream: effectiveStream },
      provider,
      validation.baseUrl
    );
    const startedAt = Date.now();

    try {
      const upstream = await fetch(spec.url, {
        method: 'POST',
        headers: spec.headers,
        body: JSON.stringify(spec.body),
        signal: AbortSignal.timeout(90000),
      });

      if (!upstream.ok) {
        const rawErr = await upstream.text();
        res.status(upstream.status).json({
          error: formatUpstreamError(upstream.status, rawErr),
        });
        return;
      }

      if (!effectiveStream || !upstream.body) {
        const json = await upstream.json();
        const text = extractAssistantText(provider.protocol, json);
        res.json({
          text: text || 'No response content returned.',
          model: payload.model || provider.defaultTextModel,
          latencyMs: Date.now() - startedAt,
          usage: json?.usage ?? null,
        });
        return;
      }

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');

      const reader = upstream.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line || line.startsWith(':')) continue;
          if (line.startsWith('event:')) continue;

          const dataStr = line.startsWith('data:') ? line.slice(5).trim() : line;
          if (dataStr === '[DONE]') {
            continue;
          }

          try {
            const parsed = JSON.parse(dataStr);
            const delta = extractStreamDelta(provider.protocol, parsed);
            if (delta) {
              sendSseEvent(res, { delta });
            }
          } catch {
            // Skip incomplete or non-JSON keepalive lines
          }
        }
      }

      sendSseEvent(res, {
        done: true,
        model: payload.model || provider.defaultTextModel,
        latencyMs: Date.now() - startedAt,
      });
      res.end();
    } catch (err: any) {
      const msg =
        err?.name === 'TimeoutError'
          ? 'Upstream provider timed out after 90s.'
          : err?.message || 'Proxy request failed.';
      if (!res.headersSent) {
        res.status(502).json({ error: msg });
      } else {
        sendSseEvent(res, { error: msg });
        res.end();
      }
    }
  });

  // Universal Stateless Image Generation Proxy
  app.post('/api/proxy/image', async (req, res) => {
    const payload = req.body as ProxyImagePayload;
    if (!payload?.providerId || !payload?.prompt?.trim()) {
      res.status(400).json({ error: 'providerId and prompt are required.' });
      return;
    }

    const validation = validateProviderRequest({
      providerId: payload.providerId,
      apiKey: payload.apiKey,
      customBaseUrl: payload.customBaseUrl,
    });

    if (!validation.valid || !validation.provider || !validation.baseUrl) {
      res.status(400).json({ error: validation.error || 'Invalid configuration.' });
      return;
    }

    const provider = validation.provider;
    if (!provider.supportsImage) {
      res.status(400).json({ error: `${provider.name} does not support image generation in this workbench.` });
      return;
    }

    const model = (payload.model || '').trim() || provider.defaultImageModel || 'gpt-image-1';
    const apiKey = (payload.apiKey || '').trim();
    const startedAt = Date.now();

    try {
      if (provider.id === 'huggingface') {
        const hfUrl = `https://router.huggingface.co/hf-inference/models/${model}`;
        const upstream = await fetch(hfUrl, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ inputs: payload.prompt }),
          signal: AbortSignal.timeout(90000),
        });

        if (!upstream.ok) {
          const rawErr = await upstream.text();
          res.status(upstream.status).json({ error: formatUpstreamError(upstream.status, rawErr) });
          return;
        }

        const buf = Buffer.from(await upstream.arrayBuffer());
        const mimeType = upstream.headers.get('content-type') || 'image/png';
        res.json({
          dataUrl: `data:${mimeType};base64,${buf.toString('base64')}`,
          model,
          latencyMs: Date.now() - startedAt,
        });
        return;
      }

      // OpenAI / xAI / Together / Custom OpenAI-compatible /images/generations
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

      const upstream = await fetch(`${validation.baseUrl}/images/generations`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model,
          prompt: payload.prompt,
          n: 1,
          size: payload.size || '1024x1024',
        }),
        signal: AbortSignal.timeout(90000),
      });

      const raw = await upstream.text();
      if (!upstream.ok) {
        res.status(upstream.status).json({ error: formatUpstreamError(upstream.status, raw) });
        return;
      }

      const json = JSON.parse(raw);
      const item = json?.data?.[0];
      const dataUrl = item?.b64_json
        ? `data:image/png;base64,${item.b64_json}`
        : item?.url || '';

      if (!dataUrl) {
        res.status(502).json({ error: 'Upstream returned no image URL or base64 payload.' });
        return;
      }

      res.json({
        dataUrl,
        revisedPrompt: item?.revised_prompt,
        model,
        latencyMs: Date.now() - startedAt,
      });
    } catch (err: any) {
      res.status(502).json({ error: err?.message || 'Image generation request failed.' });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (!process.env.VERCEL) {
    // Local production runs from the repository root via "npm start".
    // server.ts is bundled to dist/server.mjs, so __dirname points at dist
    // in that build; resolving another "dist" relative to __dirname would
    // incorrectly look for dist/dist. Use the process working directory.
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res, next) => {
      res.sendFile(path.join(distDir, 'index.html'), (err) => {
        if (err) next(err);
      });
    });
  }
  // On Vercel, static files (including public/index.html and /assets/*) are
  // served by Vercel's CDN before requests reach this Express function.
  // Do not use express.static() or an Express catch-all for the SPA there.

  // Keep a final error handler so route/file errors are logged and returned
  // as a controlled response instead of leaving the function in a bad state.
  app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('CustomAI request failed:', req.method, req.originalUrl, err);
    if (res.headersSent) {
      next(err);
      return;
    }
    res.status(500).json({ error: 'Internal server error.' });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CustomAI server listening on http://localhost:${PORT}`);
  });
}

createServer();
