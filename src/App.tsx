import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  Globe,
  Layers,
  Lock,
  Menu,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Terminal,
  X,
  Zap,
} from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { HeroFloatingLogos, HeroMobileFloatingLogos } from './components/HeroFloatingLogos';
import { Workbench } from './components/Workbench';
import { ProvidersDirectory } from './components/ProvidersDirectory';
import { DocsPreview } from './components/DocsPreview';
import { PROVIDERS } from './shared/providers';

const FEATURES = [
  {
    icon: Server,
    title: 'CORS-Free Stateless Proxy',
    description:
      'Routes requests cleanly through a lightweight Express backend so Anthropic, Hugging Face, DeepSeek, and local endpoints work in any browser without CORS errors.',
  },
  {
    icon: Zap,
    title: 'Normalized SSE Streaming',
    description:
      'Real-time token streaming across OpenAI, Anthropic Messages, Gemini, and Cohere v2 with full GFM Markdown, tables, and syntax-ready code blocks.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Unified Parameter Controls',
    description:
      'Tune system prompts, temperature, max output tokens, JSON mode, and SSE streaming per provider from one workspace.',
  },
  {
    icon: Code2,
    title: 'Instant SDK Code Export',
    description:
      'Generate copy-ready cURL, TypeScript, and Python SDK snippets mirroring your exact provider, model, system prompt, and parameters.',
  },
  {
    icon: Lock,
    title: 'Zero-Retention Key Privacy',
    description:
      'Credentials live only in browser memory or optional tab-scoped session storage. Nothing is persisted to databases or server disk.',
  },
  {
    icon: Cpu,
    title: 'Cloud, Local & Custom APIs',
    description:
      'Switch seamlessly between frontier cloud APIs, Ollama, LM Studio, vLLM, and your own FastAPI or LiteLLM gateways.',
  },
];

const BENEFITS = [
  {
    icon: Layers,
    title: 'No Boilerplate Frontend Required',
    description:
      'Skip building chat threads, streaming parsers, image galleries, and parameter drawers for every new API key or internal model endpoint.',
  },
  {
    icon: ShieldCheck,
    title: 'SSRF-Hardened Architecture',
    description:
      'Built-in URL validation blocks cloud metadata targets and unsafe protocols while keeping local development servers accessible.',
  },
  {
    icon: Globe,
    title: '26+ Services Out of the Box',
    description:
      'Preconfigured endpoints and model presets for OpenAI, Anthropic, Gemini, Hugging Face Router, OpenRouter, Groq, xAI, DeepSeek, and more.',
  },
  {
    icon: Terminal,
    title: 'Open Source & Self-Hostable',
    description:
      'MIT-licensed React, TypeScript, Tailwind CSS, and Express stack designed to deploy on Cloud Run, Docker, Render, or localhost in minutes.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'CustomAI saved us weeks of frontend boilerplate. We switch effortlessly between GPT-4.1, Claude Sonnet, and DeepSeek with our own keys before writing integration code.',
    author: 'Sarah Chen',
    role: 'AI Systems Researcher',
  },
  {
    quote:
      'Having one clean glassmorphic workspace for OpenRouter, Groq, and our local Ollama models accelerated our engineering workflow immediately.',
    author: 'Mike Johnson',
    role: 'Startup Founder',
  },
  {
    quote:
      'Switching between providers and exporting working TypeScript and cURL snippets from the same window eliminated half our API debugging loop.',
    author: 'David Rodriguez',
    role: 'Staff Backend Engineer',
  },
];

export default function App() {
  const [selectedProviderId, setSelectedProviderId] = useState<string>('openai');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  const activeTestimonial = TESTIMONIALS[testimonialIdx];

  const handleHeroLogoSelect = (providerId: string) => {
    setSelectedProviderId(providerId);
    document.getElementById('workbench')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="relative min-h-screen bg-[#000000] text-zinc-100 flex flex-col overflow-x-clip">
      {/* Subtle Ambient Violet Glow via GPU-Friendly Radial Gradients */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 pointer-events-none overflow-hidden"
        style={{ transform: 'translate3d(0, 0, 0)' }}
      >
        <div
          className="absolute top-[38%] -left-56 w-[760px] h-[760px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(126, 34, 206, 0.14) 0%, rgba(126, 34, 206, 0.04) 45%, transparent 72%)',
          }}
        />
        <div
          className="absolute bottom-[2%] -right-52 w-[820px] h-[820px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(139, 92, 246, 0.12) 0%, rgba(139, 92, 246, 0.03) 45%, transparent 72%)',
          }}
        />
      </div>

      {/* Floating Cylindrical Glassmorphic Navigation Bar (from original repo) */}
      <header className="fixed top-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] sm:w-auto max-w-4xl">
        <div className="glass-nav rounded-full px-5 sm:px-7 h-14 flex items-center justify-between gap-4 sm:gap-8 hover:border-violet-400/40 transition-colors duration-200">
          {/* Zone 1: Blinking Violet Dot + Brand Wordmark */}
          <a
            href="#"
            className="inline-flex items-center gap-3 pl-1 text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            <BrandLogo />
            <span>CustomAI</span>
          </a>

          {/* Zone 2: 4 Single-line Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-300">
            <a href="#workbench" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Workbench
            </a>
            <a href="#providers" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Providers
            </a>
            <a href="#features" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#docs" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Docs
            </a>
          </nav>

          {/* Zone 3: Primary Action + Mobile Trigger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href="#workbench"
              className="hidden sm:inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-[#8a2be2] hover:bg-[#993ef0] text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 shadow-[0_6px_20px_rgba(138,43,226,0.35)]"
            >
              Start Chatting
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-full border border-white/15 bg-white/5 text-zinc-200 hover:text-white cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Floating Mobile Glass Drawer */}
        {mobileMenuOpen && (
          <nav className="md:hidden mt-2 rounded-2xl glass-panel p-2 space-y-1">
            {[
              ['#workbench', 'Workbench'],
              ['#providers', 'Providers'],
              ['#features', 'Features'],
              ['#docs', 'Docs'],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-zinc-200 hover:text-white hover:bg-white/10"
              >
                {label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1">
        {/* Responsive Hero Section with Scattered 3D Glassmorphic Provider Logos */}
        <section className="relative overflow-hidden pt-28 pb-24 sm:pt-36 md:pb-20 lg:pt-44 lg:pb-28 px-4 sm:px-6 lg:px-8 text-center md:min-h-[600px] lg:min-h-[650px] flex items-center justify-center">
          {/* Original Centered Purple Radial Blur */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] max-w-[120vw] h-[420px] rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(137, 43, 226, 0.22) 0%, rgba(137, 43, 226, 0.08) 44%, transparent 72%)',
            }}
          />

          {/* Desktop & Tablet 3D Glassmorphic Scattered AI Logos */}
          <HeroFloatingLogos onSelectProvider={handleHeroLogoSelect} />

          {/* Mobile-Only 3D Glassmorphic Scattered AI Logos */}
          <HeroMobileFloatingLogos onSelectProvider={handleHeroLogoSelect} />

          <div className="relative z-10 w-full max-w-2xl md:max-w-xl lg:max-w-2xl mx-auto mt-10 md:mt-0 flex flex-col items-center text-center md:block">
            {/* Original Pill Badge with Blinking Violet Dot */}
            <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-white/[0.05] border border-white/10 text-xs sm:text-[13px] font-medium text-zinc-200 backdrop-blur-md">
              <BrandLogo />
              <span>A No-code AI interface</span>
            </div>

            {/* Responsive Gradient Headline */}
            <h1 className="mt-6 sm:mt-7 text-[clamp(2.15rem,5.8vw,4.75rem)] font-bold tracking-[-0.03em] leading-[1.08] bg-gradient-to-b from-white to-[#4b4b53] bg-clip-text text-transparent text-balance">
              Universal{' '}
              <span className="whitespace-nowrap bg-gradient-to-br from-[#8a2be2] to-[#c0b1cd] bg-clip-text text-transparent">
                AI API
              </span>{' '}
              <span className="block sm:inline">Frontend</span>
            </h1>

            {/* Subtitle */}
            <p className="mt-5 sm:mt-6 text-sm sm:text-lg lg:text-xl text-[#8e8e93] max-w-[580px] mx-auto leading-[1.6] px-1">
              Connect to any AI model instantly without building your own frontend. Support for OpenAI, Anthropic, Gemini, HuggingFace, and {PROVIDERS.length - 4}+ more AI services.
            </p>

            {/* Hero Dual CTA Pill Buttons */}
            <div className="mt-8 sm:mt-9 flex flex-wrap items-center justify-center gap-4">
              <a
                href="#workbench"
                className="px-7 py-3.5 rounded-full bg-[#8a2be2] hover:bg-[#9b45f0] hover:-translate-y-0.5 text-sm sm:text-base font-medium text-white transition-all whitespace-nowrap shadow-[0_10px_28px_rgba(138,43,226,0.38)]"
              >
                Workbench Studio
              </a>
              <a
                href="#providers"
                className="px-7 py-3.5 rounded-full glass-card hover:bg-white/[0.1] hover:border-white/25 hover:-translate-y-0.5 text-sm sm:text-base font-medium text-white transition-all whitespace-nowrap"
              >
                Explore Supported APIs
              </a>
            </div>
          </div>
        </section>

        {/* Interactive Studio Workbench */}
        <Workbench
          selectedProviderId={selectedProviderId}
          onSelectProviderId={setSelectedProviderId}
        />

        {/* Supported Providers Directory */}
        <ProvidersDirectory
          selectedProviderId={selectedProviderId}
          onSelectProvider={setSelectedProviderId}
        />

        {/* Features Grid */}
        <section id="features" className="scroll-mt-24 py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10">
          <div className="max-w-2xl mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight text-balance">
              Engineered for Modern AI Workflows
            </h2>
            <p className="mt-3 text-base text-zinc-400 leading-relaxed">
              Rebuilt on React, TypeScript, and a stateless Express proxy to eliminate browser CORS limits and unify streaming across every major provider.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="p-6 rounded-2xl glass-card hover:border-violet-400/40 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl border border-violet-400/25 bg-violet-500/12 backdrop-blur-md flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-violet-300" />
                  </div>
                  <h3 className="text-base font-semibold text-white">{feat.title}</h3>
                  <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{feat.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Why Choose CustomAI */}
        <section id="why" className="scroll-mt-24 py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10">
          <div className="max-w-2xl mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight text-balance">
              Why Choose CustomAI?
            </h2>
            <p className="mt-3 text-base text-zinc-400 leading-relaxed">
              Built for developers, researchers, and teams who want direct API control without vendor lock-in.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {BENEFITS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-4 p-6 rounded-2xl glass-card hover:border-violet-400/40 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl border border-violet-400/25 bg-violet-500/12 backdrop-blur-md flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-violet-300" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-white">{item.title}</h3>
                    <p className="mt-1.5 text-sm text-zinc-400 leading-relaxed">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Testimonials */}
        <section id="testimonials" className="py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto border-t border-white/10 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Trusted by Builders & Teams
          </h2>
          <div className="mt-8 p-6 sm:p-8 rounded-2xl glass-panel">
            <blockquote className="text-base sm:text-lg text-zinc-200 leading-relaxed">
              "{activeTestimonial.quote}"
            </blockquote>
            <div className="mt-5 text-sm font-semibold text-white">{activeTestimonial.author}</div>
            <div className="text-xs text-zinc-400">{activeTestimonial.role}</div>

            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                aria-label="Previous testimonial"
                onClick={() =>
                  setTestimonialIdx((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
                }
                className="p-2 rounded-xl glass-subpanel hover:border-violet-400/40 text-zinc-300 hover:text-white cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono tabular-nums text-zinc-400">
                {testimonialIdx + 1} / {TESTIMONIALS.length}
              </span>
              <button
                type="button"
                aria-label="Next testimonial"
                onClick={() => setTestimonialIdx((i) => (i + 1) % TESTIMONIALS.length)}
                className="p-2 rounded-xl glass-subpanel hover:border-violet-400/40 text-zinc-300 hover:text-white cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Open-Source Docs Preview */}
        <DocsPreview />
      </main>

      {/* Clean Glassmorphic Footer */}
      <footer className="border-t border-white/10 glass-subpanel">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <div className="inline-flex items-center gap-3 text-base font-bold text-white">
                <BrandLogo />
                <span>CustomAI</span>
              </div>
              <p className="mt-3 text-xs text-zinc-400 leading-relaxed">
                Universal no-code AI API frontend supporting OpenAI, Anthropic, Gemini, HuggingFace, and 20+ AI services.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-zinc-200 uppercase tracking-wider">Workspace</h3>
              <ul className="mt-3 space-y-2 text-xs text-zinc-400">
                <li><a href="#workbench" className="hover:text-white">Studio Workbench</a></li>
                <li><a href="#providers" className="hover:text-white">Provider Directory</a></li>
                <li><a href="#features" className="hover:text-white">Core Features</a></li>
                <li><a href="#why" className="hover:text-white">Architecture</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-zinc-200 uppercase tracking-wider">Documentation</h3>
              <ul className="mt-3 space-y-2 text-xs text-zinc-400">
                <li><a href="#docs" className="hover:text-white">Quickstart Guide</a></li>
                <li><a href="#docs" className="hover:text-white">API Reference</a></li>
                <li><a href="#docs" className="hover:text-white">Security Model</a></li>
                <li><a href="#docs" className="hover:text-white">Deployment Guide</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-zinc-200 uppercase tracking-wider">Open Source</h3>
              <ul className="mt-3 space-y-2 text-xs text-zinc-400">
                <li>
                  <a
                    href="https://github.com/raigenlabs/CustomAI"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white"
                  >
                    GitHub Repository
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/raigenlabs/CustomAI/blob/main/CONTRIBUTING.md"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white"
                  >
                    Contributing Guide
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/raigenlabs/CustomAI/blob/main/SECURITY.md"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white"
                  >
                    Security Policy
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/raigenlabs/CustomAI/blob/main/LICENSE"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white"
                  >
                    MIT License
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
            <p>© {new Date().getFullYear()} CustomAI · Released under the MIT License.</p>
            <p>
              Maintained by{' '}
              <a
                href="https://github.com/raigenlabs"
                target="_blank"
                rel="noopener noreferrer"
                className="text-violet-300 font-medium hover:text-violet-200 underline-offset-4 hover:underline transition-colors"
              >
                raigenlabs
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
