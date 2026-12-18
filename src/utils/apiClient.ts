import type { ChatMessageInput } from '../shared/providers';

export interface StreamChatOptions {
  providerId: string;
  apiKey?: string;
  customBaseUrl?: string;
  model: string;
  messages: ChatMessageInput[];
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  jsonMode?: boolean;
  stream?: boolean;
  signal?: AbortSignal;
  onDelta: (chunk: string) => void;
}

export interface StreamChatResult {
  text: string;
  latencyMs: number;
  model: string;
}

export async function testProviderConnection(params: {
  providerId: string;
  apiKey?: string;
  customBaseUrl?: string;
  model?: string;
}): Promise<{ ok: boolean; latencyMs?: number; message?: string; error?: string }> {
  const res = await fetch('/api/proxy/test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    return {
      ok: false,
      error: data.error || data.message || `Connection check failed (HTTP ${res.status})`,
    };
  }
  return data;
}

export async function runChatRequest(opts: StreamChatOptions): Promise<StreamChatResult> {
  const startedAt = Date.now();

  const res = await fetch('/api/proxy/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      providerId: opts.providerId,
      apiKey: opts.apiKey,
      customBaseUrl: opts.customBaseUrl,
      model: opts.model,
      messages: opts.messages,
      systemPrompt: opts.systemPrompt,
      temperature: opts.temperature,
      maxTokens: opts.maxTokens,
      jsonMode: opts.jsonMode,
      stream: opts.stream ?? true,
    }),
    signal: opts.signal,
  });

  const contentType = res.headers.get('content-type') || '';
  if (!res.ok) {
    let errMsg = `Request failed (HTTP ${res.status})`;
    try {
      const errJson = await res.json();
      if (errJson?.error) errMsg = errJson.error;
    } catch {
      // ignore parse errors
    }
    throw new Error(errMsg);
  }

  if (!contentType.includes('text/event-stream') || !res.body) {
    const json = await res.json();
    const text = json.text || '';
    if (text) opts.onDelta(text);
    return {
      text,
      latencyMs: json.latencyMs ?? Date.now() - startedAt,
      model: json.model ?? opts.model,
    };
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';
  let latencyMs = Date.now() - startedAt;
  let finalModel = opts.model;

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const jsonStr = trimmed.slice(5).trim();
      if (!jsonStr) continue;
      try {
        const evt = JSON.parse(jsonStr);
        if (evt.error) {
          throw new Error(evt.error);
        }
        if (evt.delta) {
          fullText += evt.delta;
          opts.onDelta(evt.delta);
        }
        if (evt.done) {
          latencyMs = evt.latencyMs ?? latencyMs;
          finalModel = evt.model ?? finalModel;
        }
      } catch (err: any) {
        if (err?.message && !err.message.includes('JSON')) {
          throw err;
        }
      }
    }
  }

  return { text: fullText, latencyMs, model: finalModel };
}

export async function generateProviderImage(params: {
  providerId: string;
  apiKey?: string;
  customBaseUrl?: string;
  model?: string;
  prompt: string;
  size: '1024x1024' | '1792x1024' | '1024x1792';
}): Promise<{ dataUrl: string; revisedPrompt?: string; model: string; latencyMs: number }> {
  const res = await fetch('/api/proxy/image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `Image generation failed (HTTP ${res.status})`);
  }
  return data;
}
