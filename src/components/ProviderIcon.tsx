import React, { useState } from 'react';
import { Code2 } from 'lucide-react';

interface ProviderIconProps {
  providerId: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

interface BadgeTheme {
  bg: string;
  border: string;
}

const KNOWN_PROVIDER_LOGOS = new Set([
  'openai',
  'anthropic',
  'gemini',
  'xai',
  'deepseek',
  'mistral',
  'cohere',
  'perplexity',
  'ai21',
  'huggingface',
  'openrouter',
  'groq',
  'together',
  'fireworks',
  'cerebras',
  'sambanova',
  'nvidia',
  'deepinfra',
  'novita',
  'hyperbolic',
  'nebius',
  'featherless',
  'ollama',
  'lmstudio',
  'vllm',
  'custom',
]);

const BADGE_THEMES: Record<string, BadgeTheme> = {
  openai: { bg: 'bg-emerald-500/12', border: 'border-emerald-400/25' },
  anthropic: { bg: 'bg-orange-500/12', border: 'border-orange-400/25' },
  gemini: { bg: 'bg-sky-500/12', border: 'border-sky-400/25' },
  xai: { bg: 'bg-zinc-400/12', border: 'border-zinc-300/25' },
  deepseek: { bg: 'bg-blue-500/12', border: 'border-blue-400/25' },
  mistral: { bg: 'bg-amber-500/12', border: 'border-amber-400/25' },
  cohere: { bg: 'bg-teal-500/12', border: 'border-teal-400/25' },
  perplexity: { bg: 'bg-cyan-500/12', border: 'border-cyan-400/25' },
  ai21: { bg: 'bg-rose-500/12', border: 'border-rose-400/25' },
  huggingface: { bg: 'bg-yellow-500/12', border: 'border-yellow-400/25' },
  openrouter: { bg: 'bg-lime-500/12', border: 'border-lime-400/25' },
  groq: { bg: 'bg-orange-600/12', border: 'border-orange-400/25' },
  together: { bg: 'bg-indigo-500/12', border: 'border-indigo-400/25' },
  fireworks: { bg: 'bg-violet-500/14', border: 'border-violet-400/28' },
  cerebras: { bg: 'bg-orange-500/12', border: 'border-orange-400/25' },
  sambanova: { bg: 'bg-pink-500/12', border: 'border-pink-400/25' },
  nvidia: { bg: 'bg-lime-500/12', border: 'border-lime-400/25' },
  deepinfra: { bg: 'bg-blue-400/14', border: 'border-blue-300/28' },
  novita: { bg: 'bg-emerald-400/12', border: 'border-emerald-300/25' },
  hyperbolic: { bg: 'bg-indigo-400/12', border: 'border-indigo-300/25' },
  nebius: { bg: 'bg-sky-400/12', border: 'border-sky-300/25' },
  featherless: { bg: 'bg-amber-400/12', border: 'border-amber-300/25' },
  ollama: { bg: 'bg-zinc-300/12', border: 'border-white/20' },
  lmstudio: { bg: 'bg-indigo-400/12', border: 'border-indigo-300/25' },
  vllm: { bg: 'bg-amber-400/12', border: 'border-amber-300/25' },
  custom: { bg: 'bg-teal-500/12', border: 'border-teal-400/25' },
};

export const ProviderIcon: React.FC<ProviderIconProps> = ({
  providerId,
  size = 'md',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const theme = BADGE_THEMES[providerId] ?? {
    bg: 'bg-violet-500/12',
    border: 'border-violet-400/25',
  };

  const sizeClasses =
    size === 'sm'
      ? 'w-7 h-7 p-1.5 rounded-lg'
      : size === 'lg'
      ? 'w-11 h-11 p-2 rounded-xl'
      : 'w-9 h-9 p-1.5 rounded-xl';

  const logoPath = KNOWN_PROVIDER_LOGOS.has(providerId)
    ? `/providers/${providerId}.svg`
    : '/providers/custom.svg';

  return (
    <span
      className={`inline-flex items-center justify-center border backdrop-blur-md shadow-inner shrink-0 ${sizeClasses} ${theme.bg} ${theme.border} ${className}`}
      aria-hidden="true"
    >
      {!imgFailed ? (
        <img
          src={logoPath}
          alt=""
          referrerPolicy="no-referrer"
          loading="eager"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain select-none"
        />
      ) : (
        <Code2 className="w-full h-full text-violet-300" />
      )}
    </span>
  );
};
