import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Loader2,
  MessageSquare,
  RotateCcw,
  SlidersHorizontal,
  Square,
  Trash2,
} from 'lucide-react';
import {
  PROVIDERS,
  getProviderById,
  type ChatMessageInput,
  type ProviderCategory,
  type ProviderConfig,
} from '../shared/providers';
import { generateProviderImage, runChatRequest, testProviderConnection } from '../utils/apiClient';
import { BrandLogo } from './BrandLogo';
import { CodeExportModal } from './CodeExportModal';
import { MarkdownMessage } from './MarkdownMessage';
import { ProviderIcon } from './ProviderIcon';

type WorkbenchMode = 'chat' | 'image';

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  model?: string;
  providerName?: string;
  latencyMs?: number;
  error?: boolean;
}

interface GeneratedImageItem {
  id: string;
  prompt: string;
  dataUrl: string;
  model: string;
  providerName: string;
  latencyMs: number;
}

interface WorkbenchProps {
  selectedProviderId: string;
  onSelectProviderId: (id: string) => void;
}

const CATEGORIES: ProviderCategory[] = [
  'Frontier Labs',
  'Inference Clouds',
  'Local & Self-Hosted',
  'Custom',
];

const SESSION_KEYS_STORAGE = 'customai_session_keys_v1';

export const Workbench: React.FC<WorkbenchProps> = ({
  selectedProviderId,
  onSelectProviderId,
}) => {
  const [mode, setMode] = useState<WorkbenchMode>('chat');
  const [apiKeys, setApiKeys] = useState<Record<string, string>>(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_KEYS_STORAGE);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [rememberInSession, setRememberInSession] = useState(true);
  const [showKey, setShowKey] = useState(false);

  const [modelOverrides, setModelOverrides] = useState<Record<string, string>>({});
  const [customBaseUrls, setCustomBaseUrls] = useState<Record<string, string>>({});

  // Connection verification state
  const [connState, setConnState] = useState<
    Record<string, { status: 'idle' | 'testing' | 'ok' | 'error'; message?: string; latencyMs?: number }>
  >({});

  // Model parameters
  const [paramsOpen, setParamsOpen] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState('');
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(2048);
  const [streamEnabled, setStreamEnabled] = useState(true);
  const [jsonMode, setJsonMode] = useState(false);

  // Chat state
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Image state
  const [imageSize, setImageSize] = useState<'1024x1024' | '1792x1024' | '1024x1792'>('1024x1024');
  const [generatedImages, setGeneratedImages] = useState<GeneratedImageItem[]>([]);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  // Export snippet modal
  const [exportModalOpen, setExportModalOpen] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  const provider: ProviderConfig | null = useMemo(
    () => (selectedProviderId ? getProviderById(selectedProviderId) ?? null : null),
    [selectedProviderId]
  );

  const activeKey = provider ? apiKeys[provider.id] ?? '' : '';
  const activeModel = provider
    ? modelOverrides[provider.id] ??
      (mode === 'image'
        ? provider.defaultImageModel || provider.defaultTextModel
        : provider.defaultTextModel)
    : '';
  const activeBaseUrl = provider ? customBaseUrls[provider.id] ?? provider.baseUrl : '';
  const activeConn = provider ? connState[provider.id] ?? { status: 'idle' } : { status: 'idle' as const };

  useEffect(() => {
    if (!rememberInSession) {
      try {
        sessionStorage.removeItem(SESSION_KEYS_STORAGE);
      } catch {
        // ignore
      }
      return;
    }
    try {
      sessionStorage.setItem(SESSION_KEYS_STORAGE, JSON.stringify(apiKeys));
    } catch {
      // ignore
    }
  }, [apiKeys, rememberInSession]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isStreaming]);

  const handleKeyChange = (val: string) => {
    if (!provider) return;
    setApiKeys((prev) => ({ ...prev, [provider.id]: val }));
    setConnState((prev) => ({ ...prev, [provider.id]: { status: 'idle' } }));
  };

  const handleTestConnection = async () => {
    if (!provider) return;
    if (provider.requiresKey && !activeKey.trim()) {
      setConnState((prev) => ({
        ...prev,
        [provider.id]: {
          status: 'error',
          message: `An API key is required for ${provider.name}.`,
        },
      }));
      return;
    }
    if (provider.id === 'custom' && !activeBaseUrl.trim()) {
      setConnState((prev) => ({
        ...prev,
        [provider.id]: {
          status: 'error',
          message: 'Enter a valid Custom Base URL before testing.',
        },
      }));
      return;
    }

    setConnState((prev) => ({
      ...prev,
      [provider.id]: { status: 'testing', message: 'Verifying upstream endpoint...' },
    }));

    const res = await testProviderConnection({
      providerId: provider.id,
      apiKey: activeKey,
      customBaseUrl: activeBaseUrl,
      model: activeModel,
    });

    if (res.ok) {
      setConnState((prev) => ({
        ...prev,
        [provider.id]: {
          status: 'ok',
          latencyMs: res.latencyMs,
          message: res.message || `Verified in ${res.latencyMs} ms`,
        },
      }));
    } else {
      setConnState((prev) => ({
        ...prev,
        [provider.id]: {
          status: 'error',
          message: res.error || 'Connection failed',
        },
      }));
    }
  };

  const stopGeneration = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  };

  const handleSendChat = async () => {
    if (!provider) return;
    const promptText = input.trim();
    if (!promptText || isStreaming) return;

    if (provider.requiresKey && !activeKey.trim()) {
      setConnState((prev) => ({
        ...prev,
        [provider.id]: {
          status: 'error',
          message: `Enter your ${provider.name} API key before sending a prompt.`,
        },
      }));
      return;
    }

    if (provider.id === 'custom' && !activeBaseUrl.trim()) {
      setConnState((prev) => ({
        ...prev,
        [provider.id]: {
          status: 'error',
          message: 'Enter a Custom Endpoint Base URL before sending a prompt.',
        },
      }));
      return;
    }

    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: promptText,
    };
    const assistantId = `a-${Date.now() + 1}`;
    const placeholderTurn: ChatTurn = {
      id: assistantId,
      role: 'assistant',
      content: '',
      model: activeModel,
      providerName: provider.name,
    };

    const nextMessages = [...messages, userTurn];
    setMessages([...nextMessages, placeholderTurn]);
    setInput('');
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    const apiMessages: ChatMessageInput[] = nextMessages
      .filter((m) => !m.error && m.content.trim().length > 0)
      .map((m) => ({ role: m.role, content: m.content }));

    try {
      const result = await runChatRequest({
        providerId: provider.id,
        apiKey: activeKey,
        customBaseUrl: activeBaseUrl,
        model: activeModel,
        messages: apiMessages,
        systemPrompt,
        temperature,
        maxTokens,
        jsonMode,
        stream: streamEnabled,
        signal: controller.signal,
        onDelta: (chunk) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, content: m.content + chunk } : m))
          );
        },
      });

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: m.content || result.text,
                latencyMs: result.latencyMs,
                model: result.model,
              }
            : m
        )
      );
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: m.content || '_Generation stopped by user._' }
              : m
          )
        );
      } else {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content: err?.message || 'Upstream request failed.',
                  error: true,
                }
              : m
          )
        );
      }
    } finally {
      abortRef.current = null;
      setIsStreaming(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!provider) return;
    const promptText = input.trim();
    if (!promptText || isGeneratingImage) return;

    setImageError(null);

    if (!provider.supportsImage) {
      setImageError(
        `${provider.name} does not expose an image generation endpoint. Select OpenAI, Hugging Face, Together AI, xAI, or Custom API.`
      );
      return;
    }

    if (provider.requiresKey && !activeKey.trim()) {
      setImageError(`Enter an API key for ${provider.name} to generate images.`);
      return;
    }

    setInput('');
    setIsGeneratingImage(true);

    try {
      const res = await generateProviderImage({
        providerId: provider.id,
        apiKey: activeKey,
        customBaseUrl: activeBaseUrl,
        model: activeModel,
        prompt: promptText,
        size: imageSize,
      });

      setGeneratedImages((prev) => [
        {
          id: `img-${Date.now()}`,
          prompt: promptText,
          dataUrl: res.dataUrl,
          model: res.model,
          providerName: provider.name,
          latencyMs: res.latencyMs,
        },
        ...prev,
      ]);
    } catch (err: any) {
      setImageError(err?.message || 'Image generation failed.');
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!provider) return;
    if (mode === 'chat') {
      handleSendChat();
    } else {
      handleGenerateImage();
    }
  };

  const handleCopyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore
    }
  };

  const handleExportSessionJson = () => {
    if (!provider) return;
    const payload = {
      exportedAt: new Date().toISOString(),
      provider: provider.id,
      model: activeModel,
      systemPrompt,
      messages,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `customai-session-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const configuredCount = Object.values(apiKeys).filter((k) => k.trim().length > 0).length;
  const lastUserPrompt =
    [...messages].reverse().find((m) => m.role === 'user')?.content || input;

  const canSubmit =
    Boolean(provider) &&
    Boolean(input.trim()) &&
    !isGeneratingImage;

  return (
    <section id="workbench" className="scroll-mt-24 py-10 md:py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="rounded-2xl glass-panel overflow-hidden min-w-0">
        {/* Workbench Top Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-white/10 glass-subpanel">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <div
              className="inline-flex items-center gap-1 p-1 rounded-xl glass-input max-w-full overflow-x-auto"
              role="tablist"
              aria-label="Workbench mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'chat'}
                onClick={() => setMode('chat')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  mode === 'chat'
                    ? 'bg-violet-600 text-white shadow-sm'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Chat</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'image'}
                onClick={() => setMode('image')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  mode === 'image'
                    ? 'bg-violet-600 text-white shadow-sm'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Image</span>
              </button>
            </div>

            {provider ? (
              <div className="flex items-center gap-2 text-xs text-zinc-300 min-w-0">
                <ProviderIcon providerId={provider.id} size="sm" />
                <span className="text-white font-medium whitespace-nowrap">{provider.name}</span>
                <span aria-hidden="true" className="text-zinc-500">·</span>
                <span className="font-mono text-zinc-400 truncate max-w-[160px] sm:max-w-[220px]">
                  {activeModel}
                </span>
              </div>
            ) : (
              <span className="text-xs text-zinc-400">Select a provider to begin</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={!provider}
              onClick={() => setExportModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.1] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium text-zinc-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Code2 className="w-3.5 h-3.5 text-violet-300" />
              <span>Export Code</span>
            </button>

            {mode === 'chat' && messages.length > 0 && (
              <button
                type="button"
                onClick={handleExportSessionJson}
                aria-label="Save session JSON"
                title="Save session JSON"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.1] text-xs font-medium text-zinc-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save JSON</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (mode === 'chat') setMessages([]);
                else setGeneratedImages([]);
              }}
              aria-label="Clear workspace output"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.1] text-xs font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {/* Responsive 2-Column Workbench Body */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(300px,340px)_minmax(0,1fr)] lg:h-[640px]">
          {/* Left Configuration Rail */}
          <aside className="min-w-0 p-4 sm:p-5 border-b lg:border-b-0 lg:border-r border-white/10 glass-subpanel space-y-5 lg:h-full lg:overflow-y-auto">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <label htmlFor="provider-select" className="text-xs font-medium text-zinc-300">
                  AI Provider
                </label>
                <a
                  href="#providers"
                  className="text-xs text-violet-300 hover:text-violet-200 transition-colors whitespace-nowrap"
                >
                  Browse all {PROVIDERS.length}
                </a>
              </div>
              <div className="flex items-center gap-2.5 min-w-0">
                {provider && <ProviderIcon providerId={provider.id} size="md" />}
                <select
                  id="provider-select"
                  value={selectedProviderId}
                  onChange={(e) => onSelectProviderId(e.target.value)}
                  className="w-full min-w-0 px-3 py-2.5 rounded-xl glass-input text-sm text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                >
                  <option value="" className="bg-[#0d0d13] text-zinc-400">
                    Select an AI provider...
                  </option>
                  {CATEGORIES.map((category) => (
                    <optgroup key={category} label={category} className="bg-[#0d0d13] text-zinc-300">
                      {PROVIDERS.filter((p) => p.category === category).map((p) => (
                        <option key={p.id} value={p.id} className="bg-[#0d0d13] text-white">
                          {p.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
              {provider ? (
                <p className="mt-2 text-xs text-zinc-400 leading-relaxed">{provider.tagline}</p>
              ) : (
                <p className="mt-2 text-xs text-zinc-400 leading-relaxed">
                  Pick any cloud API, local model server, or custom endpoint to configure authentication.
                </p>
              )}
            </div>

            {provider && (
              <>
                {/* Model Selection */}
                <div className="space-y-2 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="model-input" className="text-xs font-medium text-zinc-300">
                      Model Identifier
                    </label>
                    {modelOverrides[provider.id] && (
                      <button
                        type="button"
                        onClick={() =>
                          setModelOverrides((prev) => {
                            const copy = { ...prev };
                            delete copy[provider.id];
                            return copy;
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Default</span>
                      </button>
                    )}
                  </div>

                  {mode === 'image' && provider.imageModels && provider.imageModels.length > 0 ? (
                    <select
                      aria-label="Image model preset"
                      value={activeModel}
                      onChange={(e) =>
                        setModelOverrides((prev) => ({ ...prev, [provider.id]: e.target.value }))
                      }
                      className="w-full min-w-0 px-3 py-2 rounded-xl glass-input text-xs font-mono text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                    >
                      {provider.imageModels.map((m) => (
                        <option key={m} value={m} className="bg-[#0d0d13]">
                          {m}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <select
                      aria-label="Text model preset"
                      value={provider.models.includes(activeModel) ? activeModel : ''}
                      onChange={(e) => {
                        if (e.target.value) {
                          setModelOverrides((prev) => ({ ...prev, [provider.id]: e.target.value }));
                        }
                      }}
                      className="w-full min-w-0 px-3 py-2 rounded-xl glass-input text-xs font-mono text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                    >
                      {provider.models.map((m) => (
                        <option key={m} value={m} className="bg-[#0d0d13]">
                          {m}
                        </option>
                      ))}
                      {!provider.models.includes(activeModel) && (
                        <option value="">Custom model override</option>
                      )}
                    </select>
                  )}

                  <input
                    id="model-input"
                    type="text"
                    value={activeModel}
                    onChange={(e) =>
                      setModelOverrides((prev) => ({ ...prev, [provider.id]: e.target.value }))
                    }
                    placeholder={provider.defaultTextModel}
                    className="w-full min-w-0 px-3 py-2 rounded-xl glass-input text-xs font-mono text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                  />
                </div>

                {/* Custom or Local Base URL */}
                {(provider.id === 'custom' || provider.category === 'Local & Self-Hosted') && (
                  <div className="min-w-0">
                    <label htmlFor="custom-base-url" className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Endpoint Base URL
                    </label>
                    <input
                      id="custom-base-url"
                      type="url"
                      value={activeBaseUrl}
                      onChange={(e) =>
                        setCustomBaseUrls((prev) => ({ ...prev, [provider.id]: e.target.value }))
                      }
                      placeholder="https://api.example.com/v1"
                      className="w-full min-w-0 px-3 py-2 rounded-xl glass-input text-xs font-mono text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                    />
                  </div>
                )}

                {/* API Key Input & Connection Verification */}
                <div className="space-y-2 min-w-0">
                  <label htmlFor="api-key-input" className="block text-xs font-medium text-zinc-300">
                    API Key {provider.requiresKey ? '(Required)' : '(Optional)'}
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2 min-w-0">
                    <div className="relative flex-1 min-w-0">
                      <input
                        id="api-key-input"
                        type={showKey ? 'text' : 'password'}
                        value={activeKey}
                        onChange={(e) => handleKeyChange(e.target.value)}
                        placeholder={provider.keyHint}
                        autoComplete="off"
                        className="w-full min-w-0 pl-3 pr-9 py-2.5 rounded-xl glass-input text-xs font-mono text-white placeholder:text-zinc-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowKey((s) => !s)}
                        aria-label={showKey ? 'Hide API key' : 'Show API key'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-zinc-400 hover:text-white cursor-pointer"
                      >
                        {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleTestConnection}
                      disabled={activeConn.status === 'testing'}
                      className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-xs font-medium text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {activeConn.status === 'testing' ? 'Testing...' : 'Connect'}
                    </button>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-relaxed">{provider.keyHint}</p>

                  <label className="flex items-center gap-2 pt-1 text-xs text-zinc-400 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberInSession}
                      onChange={(e) => setRememberInSession(e.target.checked)}
                      className="rounded border-white/20 bg-black/40 text-violet-600 focus:ring-violet-500"
                    />
                    <span>Keep key in browser session only</span>
                  </label>
                </div>

                {/* Inline Connection Status Feedback */}
                {activeConn.status !== 'idle' && activeConn.message && (
                  <div
                    role="status"
                    className={`p-3 rounded-xl border text-xs leading-relaxed backdrop-blur-md ${
                      activeConn.status === 'ok'
                        ? 'border-emerald-500/35 bg-emerald-500/12 text-emerald-200'
                        : activeConn.status === 'error'
                        ? 'border-rose-500/35 bg-rose-500/12 text-rose-200'
                        : 'border-white/15 bg-white/[0.04] text-zinc-300'
                    }`}
                  >
                    {activeConn.message}
                  </div>
                )}

                {/* Collapsible Parameters Disclosure */}
                <div className="pt-2 border-t border-white/10">
                  <button
                    type="button"
                    aria-expanded={paramsOpen}
                    onClick={() => setParamsOpen((o) => !o)}
                    className="w-full flex items-center justify-between py-1.5 text-xs font-medium text-zinc-300 hover:text-white cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <SlidersHorizontal className="w-3.5 h-3.5 text-violet-300" />
                      <span>Model Parameters</span>
                    </span>
                    <span className="text-zinc-500 font-mono">{paramsOpen ? 'Hide' : 'Show'}</span>
                  </button>

                  {paramsOpen && (
                    <div className="mt-3 space-y-3.5">
                      <div>
                        <label htmlFor="system-prompt" className="block text-xs text-zinc-400 mb-1">
                          System Prompt
                        </label>
                        <textarea
                          id="system-prompt"
                          rows={3}
                          value={systemPrompt}
                          onChange={(e) => setSystemPrompt(e.target.value)}
                          placeholder="Optional role or formatting instructions..."
                          className="w-full px-3 py-2 rounded-xl glass-input text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 resize-y"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <label htmlFor="temp-range" className="text-zinc-400">
                            Temperature
                          </label>
                          <span className="font-mono tabular-nums text-zinc-200">{temperature.toFixed(1)}</span>
                        </div>
                        <input
                          id="temp-range"
                          type="range"
                          min={0}
                          max={2}
                          step={0.1}
                          value={temperature}
                          onChange={(e) => setTemperature(parseFloat(e.target.value))}
                          className="w-full accent-violet-500 cursor-pointer"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <label htmlFor="max-tokens-input" className="text-zinc-400">
                            Max Output Tokens
                          </label>
                          <span className="font-mono tabular-nums text-zinc-200">{maxTokens}</span>
                        </div>
                        <input
                          id="max-tokens-input"
                          type="number"
                          min={64}
                          max={32768}
                          step={128}
                          value={maxTokens}
                          onChange={(e) => setMaxTokens(Math.max(64, Number(e.target.value) || 1024))}
                          className="w-full px-3 py-1.5 rounded-xl glass-input text-xs font-mono tabular-nums text-white"
                        />
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <label htmlFor="stream-toggle" className="text-xs text-zinc-300 cursor-pointer">
                          SSE Streaming
                        </label>
                        <input
                          id="stream-toggle"
                          type="checkbox"
                          checked={streamEnabled}
                          onChange={(e) => setStreamEnabled(e.target.checked)}
                          className="rounded border-white/20 bg-black/40 text-violet-600 focus:ring-violet-500"
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <label htmlFor="json-toggle" className="text-xs text-zinc-300 cursor-pointer">
                          JSON Output Mode
                        </label>
                        <input
                          id="json-toggle"
                          type="checkbox"
                          checked={jsonMode}
                          disabled={!provider.supportsJsonMode}
                          onChange={(e) => setJsonMode(e.target.checked)}
                          className="rounded border-white/20 bg-black/40 text-violet-600 focus:ring-violet-500 disabled:opacity-40"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Compact Session Metrics */}
            <div className="pt-3 border-t border-white/10 grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl glass-card">
                <div className="text-sm font-semibold font-mono tabular-nums text-white">
                  {messages.length}
                </div>
                <div className="text-[11px] text-zinc-400">Turns</div>
              </div>
              <div className="p-2.5 rounded-xl glass-card">
                <div className="text-sm font-semibold font-mono tabular-nums text-white">
                  {generatedImages.length}
                </div>
                <div className="text-[11px] text-zinc-400">Images</div>
              </div>
              <div className="p-2.5 rounded-xl glass-card">
                <div className="text-sm font-semibold font-mono tabular-nums text-white">
                  {configuredCount}
                </div>
                <div className="text-[11px] text-zinc-400">Keys</div>
              </div>
            </div>
          </aside>

          {/* Right Interactive Viewport */}
          <div className="min-w-0 flex flex-col h-[540px] sm:h-[580px] lg:h-full min-h-0 bg-black/25">
            {mode === 'chat' && (
              <div
                ref={chatScrollRef}
                className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 sm:p-6 space-y-5 min-w-0"
              >
                {!provider ? (
                  <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto py-10 px-2">
                    <div className="w-11 h-11 rounded-2xl glass-card flex items-center justify-center mb-4">
                      <BrandLogo />
                    </div>
                    <h3 className="text-lg font-semibold text-white">
                      Choose Your AI Provider
                    </h3>
                    <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                      Select an AI service from the configuration panel or directory below, enter your API key, verify your connection, and start chatting.
                    </p>
                    <a
                      href="#providers"
                      className="mt-6 px-5 py-2.5 rounded-xl glass-card hover:border-violet-400/45 text-xs font-semibold text-white transition-colors"
                    >
                      Browse {PROVIDERS.length} Supported Providers
                    </a>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto py-10 px-2">
                    <ProviderIcon providerId={provider.id} size="lg" className="mb-4" />
                    <h3 className="text-lg font-semibold text-white">
                      {provider.name}
                    </h3>
                    <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                      {provider.requiresKey && !activeKey.trim()
                        ? `Enter your ${provider.name} API key in the panel and click Connect, then send your message below.`
                        : `Configured for ${activeModel}. Enter your prompt below to begin streaming responses.`}
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex min-w-0 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`min-w-0 max-w-[92%] sm:max-w-[82%] rounded-2xl px-4 py-3 overflow-x-auto ${
                          msg.role === 'user'
                            ? 'bg-violet-600/85 backdrop-blur-md border border-violet-400/35 text-white shadow-lg shadow-violet-900/25'
                            : msg.error
                            ? 'bg-rose-500/12 backdrop-blur-md border border-rose-500/35 text-rose-200'
                            : 'glass-card text-zinc-100'
                        }`}
                      >
                        {msg.role === 'user' ? (
                          <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">{msg.content}</p>
                        ) : msg.content ? (
                          <MarkdownMessage content={msg.content} />
                        ) : (
                          <span className="text-xs text-zinc-400 font-mono">Streaming response...</span>
                        )}

                        {msg.role === 'assistant' && msg.content && (
                          <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between gap-4 text-[11px] text-zinc-400 font-mono tabular-nums">
                            <div className="flex items-center gap-2 min-w-0 truncate">
                              <span className="truncate">{msg.model || activeModel}</span>
                              {typeof msg.latencyMs === 'number' && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="shrink-0">{msg.latencyMs} ms</span>
                                </>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopyMessage(msg.id, msg.content)}
                              className="inline-flex items-center gap-1 text-zinc-400 hover:text-white transition-colors cursor-pointer shrink-0"
                              aria-label="Copy assistant response"
                            >
                              {copiedId === msg.id ? (
                                <Check className="w-3 h-3 text-emerald-400" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                              <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {mode === 'image' && (
              <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 sm:p-6 space-y-4 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
                  <div className="text-xs text-zinc-400">
                    Image-capable providers: OpenAI (<code className="font-mono text-zinc-300">gpt-image-1</code>), Hugging Face (<code className="font-mono text-zinc-300">FLUX.1-schnell</code>), Together AI, xAI, or Custom.
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <label htmlFor="image-size" className="text-xs text-zinc-400">
                      Aspect
                    </label>
                    <select
                      id="image-size"
                      value={imageSize}
                      onChange={(e) => setImageSize(e.target.value as any)}
                      className="px-2.5 py-1.5 rounded-xl glass-input text-xs font-mono text-white"
                    >
                      <option value="1024x1024" className="bg-[#0d0d13]">1024x1024 (Square)</option>
                      <option value="1792x1024" className="bg-[#0d0d13]">1792x1024 (Landscape)</option>
                      <option value="1024x1792" className="bg-[#0d0d13]">1024x1792 (Portrait)</option>
                    </select>
                  </div>
                </div>

                {provider && !provider.supportsImage && (
                  <div className="p-3.5 rounded-2xl border border-amber-500/35 bg-amber-500/10 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-amber-200">
                      {provider.name} is text-only. Switch to an image-capable provider to generate images.
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectProviderId('openai')}
                        className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white cursor-pointer"
                      >
                        Use OpenAI
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectProviderId('huggingface')}
                        className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white cursor-pointer"
                      >
                        Use Hugging Face
                      </button>
                    </div>
                  </div>
                )}

                {imageError && (
                  <div className="p-3 rounded-xl border border-rose-500/35 bg-rose-500/12 text-xs text-rose-200">
                    {imageError}
                  </div>
                )}

                {generatedImages.length === 0 ? (
                  <div className="py-12 text-center max-w-md mx-auto px-2">
                    <ImageIcon className="w-8 h-8 text-violet-300 mx-auto mb-3" />
                    <h3 className="text-base font-semibold text-white">Image Generation Studio</h3>
                    <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                      {provider
                        ? `Enter your ${provider.name} image prompt below to render and download PNG assets.`
                        : 'Select an image-capable provider in the panel, add your API key, and enter a prompt below.'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {generatedImages.map((img) => (
                      <div
                        key={img.id}
                        className="rounded-2xl glass-card overflow-hidden"
                      >
                        <img
                          src={img.dataUrl}
                          alt={img.prompt}
                          referrerPolicy="no-referrer"
                          className="w-full aspect-square object-cover bg-black/50"
                        />
                        <div className="p-3.5 space-y-2">
                          <p className="text-xs text-zinc-200 line-clamp-2">{img.prompt}</p>
                          <div className="flex items-center justify-between text-[11px] text-zinc-400 font-mono tabular-nums gap-2">
                            <span className="truncate">
                              {img.model} · {img.latencyMs} ms
                            </span>
                            <a
                              href={img.dataUrl}
                              download={`customai-${img.id}.png`}
                              className="inline-flex items-center gap-1 text-violet-300 hover:text-violet-200 shrink-0"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>PNG</span>
                            </a>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Shared Responsive Bottom Prompt Composer */}
            <form
              onSubmit={handleSubmit}
              className="shrink-0 p-3.5 sm:p-4 border-t border-white/10 glass-subpanel"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex-1 min-w-0">
                  <label htmlFor="workbench-prompt" className="sr-only">
                    Prompt input
                  </label>
                  <textarea
                    id="workbench-prompt"
                    rows={2}
                    value={input}
                    disabled={!provider}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSubmit();
                      }
                    }}
                    placeholder={
                      !provider
                        ? 'Select an AI provider first to enable messaging...'
                        : mode === 'image'
                        ? `Describe an image for ${provider.name}...`
                        : `Message ${provider.name} (${activeModel})...`
                    }
                    className="block w-full min-w-0 h-[58px] px-3.5 py-2.5 rounded-xl glass-input text-sm text-white placeholder:text-zinc-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 resize-none disabled:opacity-60"
                  />
                </div>

                {isStreaming ? (
                  <button
                    type="button"
                    onClick={stopGeneration}
                    aria-label="Stop generation"
                    title="Stop generation"
                    className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-rose-600 hover:bg-rose-500 text-white inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 shadow-[0_4px_16px_rgba(225,29,72,0.3)]"
                  >
                    <Square className="w-4 h-4 fill-current" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!canSubmit}
                    aria-label={mode === 'image' ? 'Generate image' : 'Send message'}
                    title={mode === 'image' ? 'Generate image' : 'Send message'}
                    className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 shadow-[0_4px_16px_rgba(124,58,237,0.35)]"
                  >
                    {isGeneratingImage ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ArrowUp className="w-4 h-4 sm:w-5 sm:h-5" />
                    )}
                  </button>
                )}
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400">
                <span>Press Enter to send · Shift+Enter for new line</span>
                <span className="font-mono">Stateless BYOK proxy · Zero server key storage</span>
              </div>
            </form>
          </div>
        </div>
      </div>

      <CodeExportModal
        open={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        provider={provider}
        model={activeModel}
        baseUrl={activeBaseUrl}
        systemPrompt={systemPrompt}
        prompt={lastUserPrompt}
      />
    </section>
  );
};
