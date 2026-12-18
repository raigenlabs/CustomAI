import React, { useState } from 'react';
import { BookOpen, Check, Copy } from 'lucide-react';
import { PROVIDERS } from '../shared/providers';

type DocTab = 'quickstart' | 'api' | 'security' | 'deploy';

const DOC_CONTENT: Record<
  DocTab,
  { title: string; subtitle: string; code: string; notes: string[] }
> = {
  quickstart: {
    title: 'Local Quickstart',
    subtitle: 'Clone the repository, install dependencies, and start the Express + Vite server.',
    code: `git clone https://github.com/raigenlabs/CustomAI.git
cd CustomAI
npm install
cp .env.example .env
npm run dev`,
    notes: [
      'Open http://localhost:3000 to launch the CustomAI Studio Workbench.',
      'Select any provider, paste your own API key (or point to local Ollama/vLLM), and connect.',
      `All ${PROVIDERS.length} supported BYOK and local endpoints route cleanly through the stateless proxy with zero CORS blocks.`,
    ],
  },
  api: {
    title: 'Stateless Proxy API',
    subtitle: 'Forward unified chat, streaming SSE, connection checks, and image payloads via /api/proxy/*.',
    code: `POST /api/proxy/chat
Content-Type: application/json

{
  "providerId": "anthropic",
  "apiKey": "sk-ant-...",
  "model": "claude-sonnet-4-5-20250929",
  "systemPrompt": "Be concise.",
  "messages": [{ "role": "user", "content": "Hello!" }],
  "stream": true
}`,
    notes: [
      'Normalized SSE events emit {"delta": "..."} chunks followed by {"done": true, "latencyMs": ...}.',
      'POST /api/proxy/test validates credentials and upstream reachability with a 15s timeout.',
      'Full schema reference is documented in API.md.',
    ],
  },
  security: {
    title: 'Zero-Retention Security Model',
    subtitle: 'Designed so end-user API credentials never touch server logs, databases, or disk.',
    code: `Browser (Memory / optional sessionStorage)
   └── HTTPS POST /api/proxy/chat (ephemeral payload)
         └── SSRF & Protocol Guard (blocks metadata IPs)
               └── Direct Upstream TLS Request (no key persistence)`,
    notes: [
      'API keys are held strictly in browser memory (or optional tab-scoped sessionStorage).',
      'Express proxy forwards requests in memory without writing credentials to disk or telemetry.',
      'Custom base URLs validate http/https schemes and block cloud metadata endpoints (169.254.169.254).',
    ],
  },
  deploy: {
    title: 'Production & Docker Build',
    subtitle: 'Compile client assets and bundle the Express server for Cloud Run, Render, Fly.io, or Docker.',
    code: `npm run build
NODE_ENV=production PORT=3000 npm start`,
    notes: [
      'No server-side AI API keys required—each user connects with their own BYOK credentials.',
      'Configure reverse proxies (Nginx / Caddy) with proxy_buffering off for smooth SSE streaming.',
      'Full deployment recipes are documented in DEPLOYMENT.md.',
    ],
  },
};

export const DocsPreview: React.FC = () => {
  const [tab, setTab] = useState<DocTab>('quickstart');
  const [copied, setCopied] = useState(false);

  const active = DOC_CONTENT[tab];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(active.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <section id="docs" className="scroll-mt-24 py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.3fr] gap-10 items-start">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-violet-300 mb-3">
            <BookOpen className="w-4 h-4" />
            <span>Open-Source Documentation</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight text-balance">
            Built for Self-Hosting & Contributors
          </h2>
          <p className="mt-3 text-base text-zinc-400 leading-relaxed">
            CustomAI ships with complete MIT-licensed documentation—covering architecture, API contracts, security hardening, deployment guides, and contributor guidelines.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {(
              [
                ['quickstart', 'Quickstart'],
                ['api', 'API Spec'],
                ['security', 'Security'],
                ['deploy', 'Deployment'],
              ] as Array<[DocTab, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  tab === key
                    ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/20'
                    : 'glass-subpanel text-zinc-300 hover:text-white hover:border-violet-400/35'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <ul className="mt-6 space-y-2.5 text-sm text-zinc-300">
            {active.notes.map((note) => (
              <li key={note} className="flex items-start gap-2.5">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-violet-400 shrink-0" />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 rounded-2xl glass-panel overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-white/10 glass-subpanel">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white truncate">{active.title}</div>
              <div className="text-xs text-zinc-400 truncate">{active.subtitle}</div>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-medium text-white cursor-pointer shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="p-5 overflow-x-auto text-xs sm:text-[13px] leading-relaxed font-mono text-zinc-200 bg-black/45">
            <code>{active.code}</code>
          </pre>
        </div>
      </div>
    </section>
  );
};
