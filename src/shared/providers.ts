export type ProviderCategory =
  | 'Frontier Labs'
  | 'Inference Clouds'
  | 'Local & Self-Hosted'
  | 'Custom';

export type ProviderProtocol =
  | 'openai'
  | 'anthropic'
  | 'gemini'
  | 'cohere';

export interface ProviderConfig {
  id: string;
  name: string;
  category: ProviderCategory;
  protocol: ProviderProtocol;
  baseUrl: string;
  requiresKey: boolean;
  keyPrefix: string;
  keyHint: string;
  supportsStreaming: boolean;
  supportsImage: boolean;
  supportsJsonMode: boolean;
  defaultTextModel: string;
  defaultImageModel?: string;
  models: string[];
  imageModels?: string[];
  tagline: string;
  docsUrl: string;
}

export interface ChatMessageInput {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ProxyChatPayload {
  providerId: string;
  apiKey?: string;
  customBaseUrl?: string;
  model?: string;
  messages: ChatMessageInput[];
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  jsonMode?: boolean;
  stream?: boolean;
}

export interface ProxyImagePayload {
  providerId: string;
  apiKey?: string;
  customBaseUrl?: string;
  model?: string;
  prompt: string;
  size?: '1024x1024' | '1792x1024' | '1024x1792';
}

export const PROVIDERS: ProviderConfig[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    category: 'Frontier Labs',
    protocol: 'openai',
    baseUrl: 'https://api.openai.com/v1',
    requiresKey: true,
    keyPrefix: 'sk-',
    keyHint: 'Starts with "sk-" or "sk-proj-"',
    supportsStreaming: true,
    supportsImage: true,
    supportsJsonMode: true,
    defaultTextModel: 'gpt-4.1',
    defaultImageModel: 'gpt-image-1',
    models: ['gpt-4.1', 'gpt-4.1-mini', 'gpt-4o', 'o3-mini', 'o4-mini'],
    imageModels: ['gpt-image-1', 'dall-e-3'],
    tagline: 'GPT-4.1, o3-mini, o4-mini, and GPT Image 1',
    docsUrl: 'https://platform.openai.com/docs',
  },
  {
    id: 'anthropic',
    name: 'Anthropic',
    category: 'Frontier Labs',
    protocol: 'anthropic',
    baseUrl: 'https://api.anthropic.com/v1',
    requiresKey: true,
    keyPrefix: 'sk-ant-',
    keyHint: 'Starts with "sk-ant-"',
    supportsStreaming: true,
    supportsImage: false,
    supportsJsonMode: false,
    defaultTextModel: 'claude-sonnet-4-5-20250929',
    models: [
      'claude-sonnet-4-5-20250929',
      'claude-opus-4-5-20251101',
      'claude-haiku-4-5-20251001',
    ],
    tagline: 'Claude 4.5 Sonnet, Opus, and Haiku via Messages API',
    docsUrl: 'https://docs.anthropic.com',
  },
  {
    id: 'gemini',
    name: 'Google Gemini (BYOK)',
    category: 'Frontier Labs',
    protocol: 'gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    requiresKey: true,
    keyPrefix: 'AIza',
    keyHint: 'Google AI Studio key starting with "AIza"',
    supportsStreaming: true,
    supportsImage: false,
    supportsJsonMode: true,
    defaultTextModel: 'gemini-2.5-flash',
    models: ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-4-hydrogen'],
    tagline: 'Connect your own Google AI Studio key directly',
    docsUrl: 'https://ai.google.dev/gemini-api/docs',
  },
  {
    id: 'xai',
    name: 'xAI (Grok)',
    category: 'Frontier Labs',
    protocol: 'openai',
    baseUrl: 'https://api.x.ai/v1',
    requiresKey: true,
    keyPrefix: 'xai-',
    keyHint: 'Starts with "xai-"',
    supportsStreaming: true,
    supportsImage: true,
    supportsJsonMode: true,
    defaultTextModel: 'grok-3',
    defaultImageModel: 'grok-2-image-1212',
    models: ['grok-3', 'grok-3-mini', 'grok-3-fast'],
    imageModels: ['grok-2-image-1212'],
    tagline: 'Grok 3 reasoning and Grok image generation',
    docsUrl: 'https://docs.x.ai',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    category: 'Frontier Labs',
    protocol: 'openai',
    baseUrl: 'https://api.deepseek.com/v1',
    requiresKey: true,
    keyPrefix: 'sk-',
    keyHint: 'Starts with "sk-"',
    supportsStreaming: true,
    supportsImage: false,
    supportsJsonMode: true,
    defaultTextModel: 'deepseek-chat',
    models: ['deepseek-chat', 'deepseek-reasoner'],
    tagline: 'DeepSeek V3 Chat and DeepSeek R1 Reasoner',
    docsUrl: 'https://api-docs.deepseek.com',
  },
  {
    id: 'mistral',
    name: 'Mistral AI',
    category: 'Frontier Labs',
    protocol: 'openai',
    baseUrl: 'https://api.mistral.ai/v1',
    requiresKey: true,
    keyPrefix: '',
    keyHint: 'Mistral console API key',
    supportsStreaming: true,
    supportsImage: false,
    supportsJsonMode: true,
    defaultTextModel: 'mistral-large-latest',
    models: ['mistral-large-latest', 'codestral-latest', 'mistral-small-latest'],
    tagline: 'Mistral Large, Codestral, and Small models',
    docsUrl: 'https://docs.mistral.ai',
  },
  {
    id: 'cohere',
    name: 'Cohere',
    category: 'Frontier Labs',
    protocol: 'cohere',
    baseUrl: 'https://api.cohere.com/v2',
    requiresKey: true,
    keyPrefix: '',
    keyHint: 'Cohere v2 API key',
    supportsStreaming: true,
    supportsImage: false,
    supportsJsonMode: true,
    defaultTextModel: 'command-a-03-2025',
    models: ['command-a-03-2025', 'command-r-plus-08-2024', 'command-r-08-2024'],
    tagline: 'Enterprise Command A and RAG-optimized models',
    docsUrl: 'https://docs.cohere.com',
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    category: 'Frontier Labs',
    protocol: 'openai',
    baseUrl: 'https://api.perplexity.ai',
    requiresKey: true,
    keyPrefix: 'pplx-',
    keyHint: 'Starts with "pplx-"',
    supportsStreaming: true,
    supportsImage: false,
    supportsJsonMode: false,
    defaultTextModel: 'sonar-pro',
    models: ['sonar-pro', 'sonar', 'sonar-reasoning-pro'],
    tagline: 'Live web-grounded Sonar search models',
    docsUrl: 'https://docs.perplexity.ai',
  },
  {
    id: 'ai21',
    name: 'AI21 Labs',
    category: 'Frontier Labs',
    protocol: 'openai',
    baseUrl: 'https://api.ai21.com/studio/v1',
    requiresKey: true,
    keyPrefix: '',
    keyHint: 'AI21 Studio API key',
    supportsStreaming: true,
    supportsImage: false,
    supportsJsonMode: false,
    defaultTextModel: 'jamba-large-1.6',
    models: ['jamba-large-1.6', 'jamba-mini-1.6'],
    tagline: 'Jamba 1.6 hybrid SSM-Transformer models',
    docsUrl: 'https://docs.ai21.com',
  },
  {
    id: 'huggingface',
    name: 'Hugging Face',
    category: 'Inference Clouds',
    protocol: 'openai',
    baseUrl: 'https://router.huggingface.co/v1',
    requiresKey: true,
    keyPrefix: 'hf_',
    keyHint: 'Starts with "hf_" (uses HF Inference Router)',
    supportsStreaming: true,
    supportsImage: true,
    supportsJsonMode: false,
    defaultTextModel: 'meta-llama/Llama-3.3-70B-Instruct',
    defaultImageModel: 'black-forest-labs/FLUX.1-schnell',
    models: [
      'meta-llama/Llama-3.3-70B-Instruct',
      'Qwen/Qwen2.5-72B-Instruct',
      'deepseek-ai/DeepSeek-R1',
    ],
    imageModels: ['black-forest-labs/FLUX.1-schnell', 'stabilityai/stable-diffusion-xl-base-1.0'],
    tagline: 'Open weights via modern HF Inference Router',
    docsUrl: 'https://huggingface.co/docs/inference-providers',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    category: 'Inference Clouds',
    protocol: 'openai',
    baseUrl: 'https://openrouter.ai/api/v1',
    requiresKey: true,
    keyPrefix: 'sk-or-',
    keyHint: 'Starts with "sk-or-"',
    supportsStreaming: true,
    supportsImage: false,
    supportsJsonMode: true,
    defaultTextModel: 'openai/gpt-4.1',
    models: [
      'openai/gpt-4.1',
      'anthropic/claude-sonnet-4-5',
      'google/gemini-2.5-pro',
      'deepseek/deepseek-r1',
      'meta-llama/llama-3.3-70b-instruct',
    ],
    tagline: 'Unified gateway to 300+ commercial & open models',
    docsUrl: 'https://openrouter.ai/docs',
  },
  {
    id: 'groq',
    name: 'Groq',
    category: 'Inference Clouds',
    protocol: 'openai',
    baseUrl: 'https://api.groq.com/openai/v1',
    requiresKey: true,
    keyPrefix: 'gsk_',
    keyHint: 'Starts with "gsk_"',
    supportsStreaming: true,
    supportsImage: false,
    supportsJsonMode: true,
    defaultTextModel: 'llama-3.3-70b-versatile',
    models: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'qwen-qwq-32b'],
    tagline: 'Ultra-low-latency LPU inference',
    docsUrl: 'https://console.groq.com/docs',
  },
  {
    id: 'together',
    name: 'Together AI',
    category: 'Inference Clouds',
    protocol: 'openai',
    baseUrl: 'https://api.together.xyz/v1',
    requiresKey: true,
    keyPrefix: '',
    keyHint: 'Together API key',
    supportsStreaming: true,
    supportsImage: true,
    supportsJsonMode: true,
    defaultTextModel: 'meta-llama/Llama-3.3-70B-Instruct-Turbo',
    defaultImageModel: 'black-forest-labs/FLUX.1-schnell-Free',
    models: [
      'meta-llama/Llama-3.3-70B-Instruct-Turbo',
      'Qwen/Qwen2.5-Coder-32B-Instruct',
      'deepseek-ai/DeepSeek-R1',
    ],
    imageModels: ['black-forest-labs/FLUX.1-schnell-Free', 'black-forest-labs/FLUX.1.1-pro'],
    tagline: 'Fast open-source LLM & FLUX image cloud',
    docsUrl: 'https://docs.together.ai',
  },
  {
    id: 'fireworks',
    name: 'Fireworks AI',
    category: 'Inference Clouds',
    protocol: 'openai',
    baseUrl: 'https://api.fireworks.ai/inference/v1',
    requiresKey: true,
    keyPrefix: 'fw_',
    keyHint: 'Starts with "fw_"',
    supportsStreaming: true,
    supportsImage: false,
    supportsJsonMode: true,
    defaultTextModel: 'accounts/fireworks/models/llama-v3p3-70b-instruct',
    models: [
      'accounts/fireworks/models/llama-v3p3-70b-instruct',
      'accounts/fireworks/models/deepseek-r1',
      'accounts/fireworks/models/qwen2p5-coder-32b-instruct',
    ],
    tagline: 'High-throughput serverless & fine-tuned inference',
    docsUrl: 'https://docs.fireworks.ai',
  },
  {
    id: 'cerebras',
    name: 'Cerebras',
    category: 'Inference Clouds',
    protocol: 'openai',
    baseUrl: 'https://api.cerebras.ai/v1',
    requiresKey: true,
    keyPrefix: 'csk-',
    keyHint: 'Starts with "csk-"',
    supportsStreaming: true,
    supportsImage: false,
    supportsJsonMode: true,
    defaultTextModel: 'llama-3.3-70b',
    models: ['llama-3.3-70b', 'llama3.1-8b', 'qwen-3-32b'],
    tagline: 'Wafer-scale extreme token throughput',
    docsUrl: 'https://inference-docs.cerebras.ai',
  },
  {
    id: 'sambanova',
    name: 'SambaNova',
    category: 'Inference Clouds',
    protocol: 'openai',
    baseUrl: 'https://api.sambanova.ai/v1',
    requiresKey: true,
    keyPrefix: '',
    keyHint: 'SambaNova Cloud API key',
    supportsStreaming: true,
    supportsImage: false,
    supportsJsonMode: false,
    defaultTextModel: 'Meta-Llama-3.3-70B-Instruct',
    models: ['Meta-Llama-3.3-70B-Instruct', 'DeepSeek-R1', 'Qwen2.5-72B-Instruct'],
    tagline: 'RDU-accelerated Llama & DeepSeek hosting',
    docsUrl: 'https://docs.sambanova.ai',
  },
  {
    id: 'nvidia',
    name: 'NVIDIA NIM',
    category: 'Inference Clouds',
    protocol: 'openai',
    baseUrl: 'https://integrate.api.nvidia.com/v1',
    requiresKey: true,
    keyPrefix: 'nvapi-',
    keyHint: 'Starts with "nvapi-"',
    supportsStreaming: true,
    supportsImage: false,
    supportsJsonMode: true,
    defaultTextModel: 'nvidia/llama-3.3-nemotron-super-49b-v1',
    models: ['nvidia/llama-3.3-nemotron-super-49b-v1', 'meta/llama-3.3-70b-instruct'],
    tagline: 'NVIDIA Nemotron & NIM enterprise endpoints',
    docsUrl: 'https://build.nvidia.com',
  },
  {
    id: 'deepinfra',
    name: 'DeepInfra',
    category: 'Inference Clouds',
    protocol: 'openai',
    baseUrl: 'https://api.deepinfra.com/v1/openai',
    requiresKey: true,
    keyPrefix: '',
    keyHint: 'DeepInfra API token',
    supportsStreaming: true,
    supportsImage: false,
    supportsJsonMode: true,
    defaultTextModel: 'meta-llama/Llama-3.3-70B-Instruct',
    models: ['meta-llama/Llama-3.3-70B-Instruct', 'Qwen/QwQ-32B'],
    tagline: 'Pay-per-token open-weights inference',
    docsUrl: 'https://deepinfra.com/docs',
  },
  {
    id: 'novita',
    name: 'Novita AI',
    category: 'Inference Clouds',
    protocol: 'openai',
    baseUrl: 'https://api.novita.ai/v3/openai',
    requiresKey: true,
    keyPrefix: '',
    keyHint: 'Novita AI API key',
    supportsStreaming: true,
    supportsImage: false,
    supportsJsonMode: true,
    defaultTextModel: 'deepseek/deepseek-r1',
    models: ['deepseek/deepseek-r1', 'meta-llama/llama-3.3-70b-instruct'],
    tagline: 'Serverless GPU inference for open models',
    docsUrl: 'https://novita.ai/docs',
  },
  {
    id: 'hyperbolic',
    name: 'Hyperbolic',
    category: 'Inference Clouds',
    protocol: 'openai',
    baseUrl: 'https://api.hyperbolic.xyz/v1',
    requiresKey: true,
    keyPrefix: '',
    keyHint: 'Hyperbolic API key',
    supportsStreaming: true,
    supportsImage: false,
    supportsJsonMode: false,
    defaultTextModel: 'meta-llama/Llama-3.3-70B-Instruct',
    models: ['meta-llama/Llama-3.3-70B-Instruct', 'Qwen/Qwen2.5-72B-Instruct'],
    tagline: 'Decentralized & open-model inference cloud',
    docsUrl: 'https://docs.hyperbolic.xyz',
  },
  {
    id: 'nebius',
    name: 'Nebius AI Studio',
    category: 'Inference Clouds',
    protocol: 'openai',
    baseUrl: 'https://api.studio.nebius.com/v1',
    requiresKey: true,
    keyPrefix: '',
    keyHint: 'Nebius AI Studio API key',
    supportsStreaming: true,
    supportsImage: false,
    supportsJsonMode: true,
    defaultTextModel: 'meta-llama/Llama-3.3-70B-Instruct',
    models: ['meta-llama/Llama-3.3-70B-Instruct', 'Qwen/Qwen2.5-Coder-32B-Instruct'],
    tagline: 'European AI cloud for open foundation models',
    docsUrl: 'https://docs.nebius.com',
  },
  {
    id: 'featherless',
    name: 'Featherless AI',
    category: 'Inference Clouds',
    protocol: 'openai',
    baseUrl: 'https://api.featherless.ai/v1',
    requiresKey: true,
    keyPrefix: 'rc_',
    keyHint: 'Starts with "rc_"',
    supportsStreaming: true,
    supportsImage: false,
    supportsJsonMode: false,
    defaultTextModel: 'meta-llama/Llama-3.3-70B-Instruct',
    models: ['meta-llama/Llama-3.3-70B-Instruct', 'Qwen/Qwen2.5-32B-Instruct'],
    tagline: 'Serverless access to thousands of HuggingFace models',
    docsUrl: 'https://featherless.ai/docs',
  },
  {
    id: 'ollama',
    name: 'Ollama (Local)',
    category: 'Local & Self-Hosted',
    protocol: 'openai',
    baseUrl: 'http://localhost:11434/v1',
    requiresKey: false,
    keyPrefix: '',
    keyHint: 'Optional locally — leave blank or enter "ollama"',
    supportsStreaming: true,
    supportsImage: false,
    supportsJsonMode: true,
    defaultTextModel: 'llama3.3',
    models: ['llama3.3', 'qwen2.5-coder', 'deepseek-r1', 'gemma3'],
    tagline: 'Run open models locally on port 11434',
    docsUrl: 'https://ollama.com/blog/openai-compatibility',
  },
  {
    id: 'lmstudio',
    name: 'LM Studio (Local)',
    category: 'Local & Self-Hosted',
    protocol: 'openai',
    baseUrl: 'http://localhost:1234/v1',
    requiresKey: false,
    keyPrefix: '',
    keyHint: 'Optional locally — defaults to port 1234',
    supportsStreaming: true,
    supportsImage: false,
    supportsJsonMode: true,
    defaultTextModel: 'local-model',
    models: ['local-model'],
    tagline: 'Desktop GGUF & MLX local inference server',
    docsUrl: 'https://lmstudio.ai/docs/api',
  },
  {
    id: 'vllm',
    name: 'vLLM (Self-Hosted)',
    category: 'Local & Self-Hosted',
    protocol: 'openai',
    baseUrl: 'http://localhost:8000/v1',
    requiresKey: false,
    keyPrefix: '',
    keyHint: 'Optional Bearer key if vLLM --api-key is set',
    supportsStreaming: true,
    supportsImage: false,
    supportsJsonMode: true,
    defaultTextModel: 'meta-llama/Llama-3.3-70B-Instruct',
    models: ['meta-llama/Llama-3.3-70B-Instruct'],
    tagline: 'Production PagedAttention OpenAI-compatible server',
    docsUrl: 'https://docs.vllm.ai',
  },
  {
    id: 'custom',
    name: 'Custom API / FastAPI',
    category: 'Custom',
    protocol: 'openai',
    baseUrl: '',
    requiresKey: false,
    keyPrefix: '',
    keyHint: 'Optional Bearer token for your custom endpoint',
    supportsStreaming: true,
    supportsImage: true,
    supportsJsonMode: true,
    defaultTextModel: 'default',
    defaultImageModel: 'default',
    models: ['default'],
    imageModels: ['default'],
    tagline: 'Any OpenAI-compatible, FastAPI, LiteLLM, or private proxy',
    docsUrl: 'https://github.com/raigenlabs/CustomAI',
  },
];

export function getProviderById(id: string): ProviderConfig | undefined {
  return PROVIDERS.find((p) => p.id === id);
}

const BLOCKED_METADATA_HOSTS = new Set([
  '169.254.169.254',
  'metadata.google.internal',
  'metadata.goog',
]);

export function validateBaseUrl(rawUrl: string): { valid: boolean; normalized?: string; error?: string } {
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!trimmed) {
    return { valid: false, error: 'Base URL is required for this provider.' };
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: 'Enter a valid URL starting with https:// or http://.' };
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { valid: false, error: 'Only HTTP and HTTPS protocols are permitted.' };
  }
  if (BLOCKED_METADATA_HOSTS.has(parsed.hostname.toLowerCase())) {
    return { valid: false, error: 'Cloud metadata addresses are blocked for security.' };
  }
  return { valid: true, normalized: trimmed };
}

export function validateProviderRequest(input: {
  providerId: string;
  apiKey?: string;
  customBaseUrl?: string;
}): { valid: boolean; error?: string; provider?: ProviderConfig; baseUrl?: string } {
  const provider = getProviderById(input.providerId);
  if (!provider) {
    return { valid: false, error: `Unknown provider "${input.providerId}".` };
  }

  const trimmedKey = (input.apiKey ?? '').trim();
  if (provider.requiresKey && !trimmedKey) {
    return { valid: false, error: `An API key is required for ${provider.name}.` };
  }

  let effectiveBaseUrl = provider.baseUrl;
  if (
    provider.id === 'custom' ||
    (provider.category === 'Local & Self-Hosted' && input.customBaseUrl?.trim())
  ) {
    const urlCheck = validateBaseUrl(input.customBaseUrl || provider.baseUrl);
    if (!urlCheck.valid || !urlCheck.normalized) {
      return { valid: false, error: urlCheck.error };
    }
    effectiveBaseUrl = urlCheck.normalized;
  }

  return { valid: true, provider, baseUrl: effectiveBaseUrl };
}

export interface UpstreamRequestSpec {
  url: string;
  headers: Record<string, string>;
  body: Record<string, unknown>;
}

export function buildUpstreamRequest(
  payload: ProxyChatPayload,
  provider: ProviderConfig,
  effectiveBaseUrl: string
): UpstreamRequestSpec {
  const model = (payload.model || '').trim() || provider.defaultTextModel;
  const apiKey = (payload.apiKey || '').trim();
  const stream = payload.stream ?? true;
  const temperature = typeof payload.temperature === 'number' ? payload.temperature : 0.7;
  const maxTokens = typeof payload.maxTokens === 'number' ? payload.maxTokens : 2048;
  const systemPrompt = (payload.systemPrompt || '').trim();

  if (provider.protocol === 'anthropic') {
    const filteredMessages = payload.messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({ role: m.role, content: m.content }));

    const body: Record<string, unknown> = {
      model,
      max_tokens: maxTokens,
      temperature,
      messages: filteredMessages,
      stream,
    };
    if (systemPrompt) {
      body.system = systemPrompt;
    }
    return {
      url: `${effectiveBaseUrl}/messages`,
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body,
    };
  }

  if (provider.protocol === 'gemini') {
    const endpoint = stream ? 'streamGenerateContent?alt=sse&' : 'generateContent?';
    const contents = payload.messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

    const generationConfig: Record<string, unknown> = {
      temperature,
      maxOutputTokens: maxTokens,
    };
    if (payload.jsonMode && provider.supportsJsonMode) {
      generationConfig.responseMimeType = 'application/json';
    }

    const body: Record<string, unknown> = {
      contents,
      generationConfig,
    };
    if (systemPrompt) {
      body.systemInstruction = { parts: [{ text: systemPrompt }] };
    }

    return {
      url: `${effectiveBaseUrl}/models/${encodeURIComponent(model)}:${endpoint}key=${encodeURIComponent(apiKey)}`,
      headers: {
        'Content-Type': 'application/json',
      },
      body,
    };
  }

  if (provider.protocol === 'cohere') {
    const messages = [
      ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
      ...payload.messages.filter((m) => m.role !== 'system'),
    ];
    const body: Record<string, unknown> = {
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
      stream,
    };
    if (payload.jsonMode && provider.supportsJsonMode) {
      body.response_format = { type: 'json_object' };
    }
    return {
      url: `${effectiveBaseUrl}/chat`,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body,
    };
  }

  // Standard OpenAI-compatible protocol (OpenAI, OpenRouter, DeepSeek, Groq, xAI, Mistral, Together, Fireworks, HuggingFace Router, Ollama, LM Studio, vLLM, Custom)
  const messages = [
    ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
    ...payload.messages.filter((m) => m.role !== 'system'),
  ];

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  } else if (provider.category === 'Local & Self-Hosted') {
    headers.Authorization = 'Bearer local';
  }
  if (provider.id === 'openrouter') {
    headers['HTTP-Referer'] = 'https://github.com/raigenlabs/CustomAI';
    headers['X-Title'] = 'CustomAI Universal Frontend';
  }

  const body: Record<string, unknown> = {
    model,
    messages,
    temperature,
    max_tokens: maxTokens,
    stream,
  };
  if (payload.jsonMode && provider.supportsJsonMode) {
    body.response_format = { type: 'json_object' };
  }

  return {
    url: `${effectiveBaseUrl}/chat/completions`,
    headers,
    body,
  };
}

export function extractAssistantText(protocol: ProviderProtocol, data: any): string {
  if (!data) return '';
  if (protocol === 'anthropic') {
    const blocks = Array.isArray(data.content) ? data.content : [];
    return blocks
      .filter((b: any) => b?.type === 'text' && typeof b.text === 'string')
      .map((b: any) => b.text)
      .join('');
  }
  if (protocol === 'gemini') {
    const parts = data.candidates?.[0]?.content?.parts;
    if (!Array.isArray(parts)) return '';
    return parts
      .filter((p: any) => typeof p?.text === 'string')
      .map((p: any) => p.text)
      .join('');
  }
  if (protocol === 'cohere') {
    const blocks = data.message?.content;
    if (Array.isArray(blocks)) {
      return blocks.map((b: any) => b?.text ?? '').join('');
    }
    return data.text ?? '';
  }
  // OpenAI-compatible
  return data.choices?.[0]?.message?.content ?? data.output_text ?? '';
}

export function extractStreamDelta(protocol: ProviderProtocol, eventJson: any): string {
  if (!eventJson) return '';
  if (protocol === 'anthropic') {
    if (eventJson.type === 'content_block_delta' && eventJson.delta?.type === 'text_delta') {
      return eventJson.delta.text || '';
    }
    return '';
  }
  if (protocol === 'gemini') {
    const parts = eventJson.candidates?.[0]?.content?.parts;
    if (!Array.isArray(parts)) return '';
    return parts.map((p: any) => p?.text ?? '').join('');
  }
  if (protocol === 'cohere') {
    if (eventJson.type === 'content-delta') {
      return eventJson.delta?.message?.content?.text || '';
    }
    return '';
  }
  // OpenAI-compatible
  return eventJson.choices?.[0]?.delta?.content ?? '';
}

export function generateCodeSnippet(
  language: 'curl' | 'typescript' | 'python',
  opts: {
    provider: ProviderConfig;
    model: string;
    baseUrl: string;
    systemPrompt?: string;
    prompt: string;
  }
): string {
  const model = opts.model || opts.provider.defaultTextModel;
  const prompt = opts.prompt || 'Hello!';
  const baseUrl = opts.baseUrl || opts.provider.baseUrl;

  if (opts.provider.protocol === 'anthropic') {
    if (language === 'curl') {
      return `curl https://api.anthropic.com/v1/messages \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: $ANTHROPIC_API_KEY" \\
  -H "anthropic-version: 2023-06-01" \\
  -d '${JSON.stringify({
    model,
    max_tokens: 1024,
    ...(opts.systemPrompt ? { system: opts.systemPrompt } : {}),
    messages: [{ role: 'user', content: prompt }],
  }, null, 2)}'`;
    }
    if (language === 'typescript') {
      return `const response = await fetch("https://api.anthropic.com/v1/messages", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": process.env.ANTHROPIC_API_KEY!,
    "anthropic-version": "2023-06-01",
  },
  body: JSON.stringify({
    model: "${model}",
    max_tokens: 1024,${opts.systemPrompt ? `\n    system: ${JSON.stringify(opts.systemPrompt)},` : ''}
    messages: [{ role: "user", content: ${JSON.stringify(prompt)} }],
  }),
});
const data = await response.json();
console.log(data.content[0].text);`;
    }
    return `import anthropic

client = anthropic.Anthropic()
message = client.messages.create(
    model="${model}",
    max_tokens=1024,${opts.systemPrompt ? `\n    system=${JSON.stringify(opts.systemPrompt)},` : ''}
    messages=[{"role": "user", "content": ${JSON.stringify(prompt)}}],
)
print(message.content[0].text)`;
  }

  // OpenAI-compatible / Universal
  const messages = [
    ...(opts.systemPrompt ? [{ role: 'system', content: opts.systemPrompt }] : []),
    { role: 'user', content: prompt },
  ];

  if (language === 'curl') {
    return `curl ${baseUrl}/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer $API_KEY" \\
  -d '${JSON.stringify({ model, messages, stream: true }, null, 2)}'`;
  }
  if (language === 'typescript') {
    return `const response = await fetch("${baseUrl}/chat/completions", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": \`Bearer \${process.env.API_KEY}\`,
  },
  body: JSON.stringify({
    model: "${model}",
    messages: ${JSON.stringify(messages, null, 4)},
  }),
});
const data = await response.json();
console.log(data.choices[0].message.content);`;
  }
  return `from openai import OpenAI

client = OpenAI(
    base_url="${baseUrl}",
    api_key="YOUR_API_KEY",
)
completion = client.chat.completions.create(
    model="${model}",
    messages=${JSON.stringify(messages, null, 4)},
)
print(completion.choices[0].message.content)`;
}
