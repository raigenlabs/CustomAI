import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PROVIDERS,
  getProviderById,
  validateBaseUrl,
  validateProviderRequest,
  buildUpstreamRequest,
  extractAssistantText,
  extractStreamDelta,
  generateCodeSnippet,
} from './providers';

test('provider registry includes 25+ distinct BYOK/local providers without built-in sandbox', () => {
  assert.ok(PROVIDERS.length >= 25, `Expected >= 25 providers, got ${PROVIDERS.length}`);
  const ids = new Set(PROVIDERS.map((p) => p.id));
  assert.equal(ids.size, PROVIDERS.length);
  assert.equal(getProviderById('sandbox'), undefined);
  assert.ok(getProviderById('openai'));
  assert.ok(getProviderById('anthropic'));
  assert.ok(getProviderById('gemini'));
  assert.ok(getProviderById('huggingface'));
  assert.ok(getProviderById('ollama'));
});

test('validateBaseUrl blocks metadata hosts and invalid protocols', () => {
  assert.equal(validateBaseUrl('').valid, false);
  assert.equal(validateBaseUrl('ftp://example.com').valid, false);
  assert.equal(validateBaseUrl('http://169.254.169.254/latest').valid, false);
  assert.equal(validateBaseUrl('http://metadata.google.internal/computeMetadata').valid, false);

  const ok = validateBaseUrl('https://my-gateway.example.com/v1/');
  assert.equal(ok.valid, true);
  assert.equal(ok.normalized, 'https://my-gateway.example.com/v1');
});

test('validateProviderRequest enforces API keys for cloud providers and allows local/custom endpoints', () => {
  assert.equal(validateProviderRequest({ providerId: 'sandbox' }).valid, false);
  assert.equal(validateProviderRequest({ providerId: 'ollama' }).valid, true);
  assert.equal(validateProviderRequest({ providerId: 'openai', apiKey: '' }).valid, false);
  assert.equal(validateProviderRequest({ providerId: 'openai', apiKey: 'sk-test123' }).valid, true);
  assert.equal(
    validateProviderRequest({ providerId: 'custom', customBaseUrl: 'https://api.example.com/v1' }).valid,
    true
  );
  assert.equal(validateProviderRequest({ providerId: 'nonexistent' }).valid, false);
});

test('buildUpstreamRequest constructs protocol-accurate payloads', () => {
  const anthropic = getProviderById('anthropic')!;
  const antReq = buildUpstreamRequest(
    {
      providerId: 'anthropic',
      apiKey: 'sk-ant-123',
      model: 'claude-sonnet-4-5-20250929',
      systemPrompt: 'Be concise.',
      messages: [
        { role: 'system', content: 'Ignored system in array' },
        { role: 'user', content: 'Hi Claude' },
      ],
      stream: true,
    },
    anthropic,
    anthropic.baseUrl
  );
  assert.equal(antReq.url, 'https://api.anthropic.com/v1/messages');
  assert.equal(antReq.headers['x-api-key'], 'sk-ant-123');
  assert.equal(antReq.body.system, 'Be concise.');
  assert.deepEqual(antReq.body.messages, [{ role: 'user', content: 'Hi Claude' }]);

  const gemini = getProviderById('gemini')!;
  const gemReq = buildUpstreamRequest(
    {
      providerId: 'gemini',
      apiKey: 'AIzaTest',
      model: 'gemini-2.5-flash',
      messages: [{ role: 'user', content: 'Hello' }],
      stream: false,
      jsonMode: true,
    },
    gemini,
    gemini.baseUrl
  );
  assert.ok(gemReq.url.includes('/models/gemini-2.5-flash:generateContent?key=AIzaTest'));
  assert.deepEqual(gemReq.body.generationConfig, {
    temperature: 0.7,
    maxOutputTokens: 2048,
    responseMimeType: 'application/json',
  });
});

test('extractAssistantText and extractStreamDelta normalize responses across protocols', () => {
  assert.equal(
    extractAssistantText('openai', { choices: [{ message: { content: 'Hello OpenAI' } }] }),
    'Hello OpenAI'
  );
  assert.equal(
    extractAssistantText('anthropic', { content: [{ type: 'text', text: 'Hello Claude' }] }),
    'Hello Claude'
  );
  assert.equal(
    extractAssistantText('gemini', {
      candidates: [{ content: { parts: [{ text: 'Hello Gemini' }] } }],
    }),
    'Hello Gemini'
  );
  assert.equal(
    extractStreamDelta('openai', { choices: [{ delta: { content: 'chunk' } }] }),
    'chunk'
  );
  assert.equal(
    extractStreamDelta('anthropic', {
      type: 'content_block_delta',
      delta: { type: 'text_delta', text: 'ant-chunk' },
    }),
    'ant-chunk'
  );
  assert.equal(
    extractStreamDelta('cohere', {
      type: 'content-delta',
      delta: { message: { content: { text: 'coh-chunk' } } },
    }),
    'coh-chunk'
  );
});

test('generateCodeSnippet produces runnable curl, typescript, and python code', () => {
  const openai = getProviderById('openai')!;
  const curl = generateCodeSnippet('curl', {
    provider: openai,
    model: 'gpt-4.1',
    baseUrl: openai.baseUrl,
    prompt: 'Hello world',
  });
  assert.ok(curl.includes('https://api.openai.com/v1/chat/completions'));
  assert.ok(curl.includes('gpt-4.1'));

  const py = generateCodeSnippet('python', {
    provider: openai,
    model: 'gpt-4.1',
    baseUrl: openai.baseUrl,
    prompt: 'Hello world',
  });
  assert.ok(py.includes('from openai import OpenAI'));
});
