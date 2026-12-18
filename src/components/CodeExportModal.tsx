import React, { useEffect, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { generateCodeSnippet, type ProviderConfig } from '../shared/providers';
import { ProviderIcon } from './ProviderIcon';

interface CodeExportModalProps {
  open: boolean;
  onClose: () => void;
  provider: ProviderConfig | null;
  model: string;
  baseUrl: string;
  systemPrompt: string;
  prompt: string;
}

export const CodeExportModal: React.FC<CodeExportModalProps> = ({
  open,
  onClose,
  provider,
  model,
  baseUrl,
  systemPrompt,
  prompt,
}) => {
  const [lang, setLang] = useState<'curl' | 'typescript' | 'python'>('curl');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || !provider) return null;

  const snippet = generateCodeSnippet(lang, {
    provider,
    model,
    baseUrl,
    systemPrompt,
    prompt,
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-code-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl glass-panel overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <ProviderIcon providerId={provider.id} size="sm" />
            <div className="min-w-0">
              <h2 id="export-code-title" className="text-base font-semibold text-white">
                Export Request Snippet
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5 truncate">
                {provider.name} · {model || provider.defaultTextModel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            aria-label="Close code export dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg glass-subpanel">
              {(['curl', 'typescript', 'python'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setLang(tab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    lang === tab
                      ? 'bg-violet-600 text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {tab === 'curl' ? 'cURL' : tab === 'typescript' ? 'TypeScript' : 'Python'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-medium text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied Snippet' : 'Copy Code'}</span>
            </button>
          </div>

          <pre className="p-4 rounded-xl border border-white/10 bg-black/50 text-xs leading-relaxed font-mono text-zinc-200 overflow-x-auto max-h-[360px]">
            <code>{snippet}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
