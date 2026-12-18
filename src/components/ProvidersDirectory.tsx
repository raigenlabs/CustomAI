import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { PROVIDERS, type ProviderCategory } from '../shared/providers';
import { ProviderIcon } from './ProviderIcon';

interface ProvidersDirectoryProps {
  selectedProviderId: string;
  onSelectProvider: (id: string) => void;
}

const FILTER_TABS: Array<'All' | ProviderCategory> = [
  'All',
  'Frontier Labs',
  'Inference Clouds',
  'Local & Self-Hosted',
  'Custom',
];

export const ProvidersDirectory: React.FC<ProvidersDirectoryProps> = ({
  selectedProviderId,
  onSelectProvider,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | ProviderCategory>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROVIDERS.filter((p) => {
      const matchesCat = category === 'All' || p.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.models.some((m) => m.toLowerCase().includes(q))
      );
    });
  }, [query, category]);

  const handleChoose = (id: string) => {
    onSelectProvider(id);
    const el = document.getElementById('workbench');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="providers" className="scroll-mt-24 py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight text-balance">
            {PROVIDERS.length} Supported AI Services
          </h2>
          <p className="mt-3 text-base text-zinc-400 leading-relaxed">
            Connect directly with your own API keys to frontier labs, high-throughput inference clouds, local Ollama or vLLM servers, and custom FastAPI endpoints. Select any service to load it into the workbench.
          </p>
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search provider or model..."
            aria-label="Search AI providers"
            className="w-full pl-9 pr-3 py-2.5 rounded-xl glass-input text-sm text-white placeholder:text-zinc-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-8">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setCategory(tab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              category === tab
                ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/20'
                : 'glass-subpanel text-zinc-300 hover:text-white hover:border-violet-400/35'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="p-10 rounded-2xl glass-card text-center">
          <p className="text-sm text-zinc-300">No providers match "{query}".</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
            }}
            className="mt-3 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((p) => {
            const isSelected = p.id === selectedProviderId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleChoose(p.id)}
                className={`group text-left p-5 rounded-2xl transition-all duration-200 cursor-pointer flex flex-col justify-between min-w-0 ${
                  isSelected
                    ? 'glass-panel border-violet-400/60 bg-violet-500/[0.12]'
                    : 'glass-card hover:border-violet-400/40 hover:-translate-y-0.5'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <ProviderIcon providerId={p.id} size="md" />
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-white group-hover:text-violet-300 transition-colors truncate">
                          {p.name}
                        </h3>
                        <div className="mt-0.5 text-[11px] text-zinc-400 truncate">
                          <span>{p.category}</span>
                          {p.supportsImage && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span>Images</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-zinc-500 group-hover:text-violet-300 shrink-0 transition-colors mt-1" />
                  </div>

                  <p className="mt-3 text-xs text-zinc-300/85 leading-relaxed">{p.tagline}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-zinc-400 gap-2">
                  <span className="truncate">{p.defaultTextModel}</span>
                  <span className="text-violet-300 shrink-0 font-medium">
                    {isSelected ? 'Selected' : 'Use'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
