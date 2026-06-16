import React, { useState, useEffect } from 'react';
import { 
  Link2, 
  Sparkles, 
  BarChart3, 
  Database, 
  RefreshCw, 
  Cpu, 
  Infinity as InfinityIcon,
  HelpCircle,
  Network
} from 'lucide-react';
import UrlForm from './components/UrlForm';
import StatsDashboard from './components/StatsDashboard';
import UrlTable from './components/UrlTable';
import AlgorithmExplainer from './components/AlgorithmExplainer';
import { ShortUrl } from './types';

export default function App() {
  const [urls, setUrls] = useState<ShortUrl[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'shortener' | 'explainer'>('shortener');

  // Interactive metrics filter state (flows down to StatsDashboard)
  const [selectedUrlId, setSelectedUrlId] = useState<string | null>(null);
  const [selectedUrlTitle, setSelectedUrlTitle] = useState<string | null>(null);

  const fetchUrls = async () => {
    try {
      const res = await fetch('/api/urls');
      if (!res.ok) {
        throw new Error('Failed to fetch shortened links.');
      }
      const data = await res.json();
      setUrls(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred loading links.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUrls();
  }, []);

  const handleSelectUrlForStats = (id: string, title: string) => {
    setSelectedUrlId(id);
    setSelectedUrlTitle(title);
    // Smoothly scroll down to stats section
    const element = document.getElementById('analytics-viewport');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const clearStatsFilter = () => {
    setSelectedUrlId(null);
    setSelectedUrlTitle(null);
  };

  const handleUrlCreatedOrDeleted = () => {
    fetchUrls();
    // If our selected focus was deleted, reset filter
    if (selectedUrlId && !urls.some(u => u.id === selectedUrlId)) {
      clearStatsFilter();
    }
  };

  // Math aggregates for top header
  const totalUrlsCreated = urls.length;
  const accumulativeClicks = urls.reduce((sum, current) => sum + current.clicks, 0);

  return (
    <div className="min-h-screen bg-slate-50/40 text-slate-800 font-sans selection:bg-indigo-100 selection:text-indigo-900 pb-12">
      {/* Upper Navigation Hub / Logo Ribbon */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-100 px-6 sm:px-8 py-3.5 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-8.5 w-8.5 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-100">
              <Link2 className="h-4.5 w-4.5 stroke-[2.5]" />
            </div>
            <div>
              <span className="text-sm font-black tracking-tight text-slate-900 block">
                TINYURL <span className="text-indigo-600 font-medium font-mono text-[11px] bg-indigo-50 px-1 py-0.2 rounded ml-1">v1.0</span>
              </span>
              <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider -mt-0.5">
                Hashing & Shortcode Engine
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('shortener')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'shortener'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-650 hover:text-indigo-600 hover:bg-slate-50/80'
              }`}
            >
              Shortener & Dashboard
            </button>
            <button
              id="tab-explainer"
              onClick={() => setActiveTab('explainer')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'explainer'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-650 hover:text-indigo-600 hover:bg-slate-50/80'
              }`}
            >
              CS Engineering Guide
            </button>
          </div>
        </div>
      </header>

      {/* Main Core View Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 pt-8 space-y-8">
        {/* Upper Visual Greeting & Aggregate KPIs */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-slate-900">
              High-Entropy URL Shortener
            </h1>
            <p className="text-slate-500 text-xs mt-1.5 max-w-xl leading-relaxed">
              An advanced, database-backed TinyURL architecture demonstrating optimized lookup tables, high speed DJB2 hashing models, custom back-half aliasing, and comprehensive redirect telemetry logs.
            </p>
          </div>

          {/* Instant aggregate statistics pill */}
          <div className="flex items-center gap-3 bg-white px-5 py-3 rounded-2xl border border-slate-150/75 shadow-xs shrink-0 self-stretch sm:self-auto font-mono">
            <div className="text-center pr-4 border-r border-slate-100">
              <span className="text-[9px] uppercase font-bold text-slate-400 block mb-0.5">Active Keys</span>
              <span className="text-md font-black text-slate-800">{loading ? '...' : totalUrlsCreated}</span>
            </div>
            <div className="text-center pl-1">
              <span className="text-[9px] uppercase font-bold text-slate-400 block mb-0.5">Redirected Loops</span>
              <span className="text-md font-black text-slate-800">{loading ? '...' : accumulativeClicks}</span>
            </div>
          </div>
        </div>

        {activeTab === 'shortener' ? (
          <>
            {/* Split Grid: Left Form, Right active explainer teaser */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              <UrlForm onUrlCreated={handleUrlCreatedOrDeleted} />

              {/* Engineering highlights visual teaser */}
              <div className="relative bg-[#0d1425] text-indigo-200 p-6 sm:p-8 rounded-2xl border border-slate-850 shadow-lg min-h-[360px] flex flex-col justify-between overflow-hidden">
                {/* Background graphic matrix lines */}
                <div className="absolute inset-0 opacity-10 font-mono text-[9px] select-none pointer-events-none p-4 overflow-hidden leading-relaxed">
                  {Array.from({ length: 15 }).map((_, i) => (
                    <div key={i} className="truncate">
                      0x{i.toString(16).toUpperCase()}8F3A9C8... HASH(DJB2): {Math.pow(33, i) % 1000000007} BASE62: {i}BHCD
                    </div>
                  ))}
                </div>

                <div className="relative z-10 space-y-4">
                  <div className="flex items-center gap-1.5 text-indigo-400 text-xs font-semibold uppercase tracking-wider">
                    <Cpu className="h-4 w-4 stroke-[2]" />
                    Engine Specification Specs
                  </div>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    Collision-Free Hashing & Redirection Pipeline
                  </h2>
                  <p className="text-slate-400 text-xs leading-relaxed max-w-md">
                    Each shortened entry goes through our server-side Express mapping stack in under <strong className="text-indigo-400 font-mono">0.4ms</strong>. By indexing shortcodes in memory index arrays backed by atomic storage, lookup overhead matches true O(1) Big-O bounds.
                  </p>
                </div>

                <div className="relative z-10 grid grid-cols-3 gap-3 pt-6 border-t border-slate-800 text-center font-mono">
                  <div className="p-3.5 bg-slate-900/60 rounded-xl border border-slate-800/80">
                    <span className="text-[10px] uppercase font-bold text-indigo-400 block mb-1 font-sans">Index Lookup</span>
                    <span className="text-sm font-extrabold text-white">O(1)</span>
                    <span className="text-[8px] text-slate-500 block mt-0.5">Hash Key maps</span>
                  </div>
                  <div className="p-3.5 bg-slate-900/60 rounded-xl border border-slate-800/80">
                    <span className="text-[10px] uppercase font-bold text-indigo-400 block mb-1 font-sans">Encode Base</span>
                    <span className="text-sm font-extrabold text-white">Base62</span>
                    <span className="text-[8px] text-slate-500 block mt-0.5">Case-sensitive</span>
                  </div>
                  <div className="p-3.5 bg-slate-900/60 rounded-xl border border-slate-800/80">
                    <span className="text-[10px] uppercase font-bold text-indigo-400 block mb-1 font-sans">Data Store</span>
                    <span className="text-sm font-extrabold text-white">JSON IR</span>
                    <span className="text-[8px] text-slate-500 block mt-0.5">Persisted IO</span>
                  </div>
                </div>
              </div>
            </div>

            {/* URL Directory Datatable (Placed strategically as middle interaction point) */}
            <div id="url-directory">
              <UrlTable 
                urls={urls} 
                onSelectUrl={handleSelectUrlForStats} 
                onUrlDeleted={handleUrlCreatedOrDeleted}
                selectedUrlId={selectedUrlId}
              />
            </div>

            {/* Dedicated metrics dashboard viewport */}
            <div id="analytics-viewport" className="scroll-mt-24">
              <StatsDashboard 
                selectedUrlId={selectedUrlId} 
                selectedUrlTitle={selectedUrlTitle}
                onClearFilter={clearStatsFilter}
              />
            </div>
          </>
        ) : (
          <div className="animate-fadeIn">
            <AlgorithmExplainer />
          </div>
        )}
      </main>

      {/* Humble craft metadata footer */}
      <footer className="mt-16 border-t border-slate-100 pt-8 max-w-7xl mx-auto px-8 text-center text-xs text-slate-400">
        <div className="flex items-center justify-center gap-2 mb-2 font-mono">
          <Database className="h-3.5 w-3.5 text-indigo-500" />
          <span>Local Persisted Storage JSON Pipeline Active</span>
        </div>
        <p className="font-sans leading-relaxed">
          TinyURL Shortener Applet — Visual layout and data visualizations driven by Inter, Tailind CSS v4, and Recharts. All metrics auto-gathered server-side via Node request telemetry objects.
        </p>
      </footer>
    </div>
  );
}
