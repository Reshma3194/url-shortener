import React, { useState } from 'react';
import { Hash, Server, Binary, Database, Network } from 'lucide-react';
import { motion } from 'motion/react';

export default function AlgorithmExplainer() {
  const [testString, setTestString] = useState('https://example.com/premium-url-shortener');
  
  // Implementation of Djb2 in client-side to dynamically show hashing live to the user!
  const getDynamicDjb2 = (str: string) => {
    let hash = 5381;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) + hash) + str.charCodeAt(i);
    }
    const val32 = Math.abs(hash) >>> 0;
    
    // Base62 encode
    const BASE62_CHARS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let result = '';
    let temp = val32;
    if (temp === 0) result = '0';
    while (temp > 0) {
      result = BASE62_CHARS[temp % 62] + result;
      temp = Math.floor(temp / 62);
    }
    return {
      hashValue: val32,
      base62Code: result.substring(0, 7) || '0'
    };
  };

  const dynamicRes = getDynamicDjb2(testString);

  return (
    <div id="algorithm-explainer" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-600 border border-indigo-100">
            For Resume Demonstration ⭐⭐⭐⭐⭐
          </span>
          <h2 className="text-2xl font-bold text-slate-900 mt-2">
            Hashing & Data Structure Architecture
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Deep dive into the underlying engineering, algorithms, and system design.
          </p>
        </div>
        <div className="flex items-center gap-2 text-slate-400 text-xs">
          <Binary className="h-4 w-4" />
          <span>Full-Stack CSR & SSR Pipeline Enabled</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Seed Hashing Live Interactive Simulation */}
        <div className="lg:col-span-1 bg-slate-50 rounded-xl p-5 border border-slate-100">
          <div className="flex items-center gap-2 mb-4">
            <Hash className="h-5 w-5 text-indigo-600" />
            <h3 className="font-semibold text-slate-800 text-sm">Live Hashing Simulator</h3>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            Type any URL to see how the <strong>DJB2 Hashing Algorithm</strong> generates a unique 32-bit integer array representation, then converts it into a clean <strong>Base-62 compact shortcode</strong>.
          </p>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                Input String
              </label>
              <input
                id="live-hashing-input"
                type="text"
                value={testString}
                onChange={(e) => setTestString(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter string to hash..."
              />
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-200/60">
              <div className="flex justify-between items-center bg-white p-2.5 rounded-lg border border-slate-200/50">
                <span className="text-[10px] uppercase font-bold text-slate-400">Step 1: Raw String</span>
                <span className="text-xs font-mono truncate max-w-[140px] text-slate-700">{testString}</span>
              </div>

              <div className="flex justify-between items-center bg-white p-2.5 rounded-lg border border-slate-200/50">
                <span className="text-[10px] uppercase font-bold text-slate-400">Step 2: DJB2 Polynomial</span>
                <span className="text-xs font-mono text-indigo-600 font-bold">{dynamicRes.hashValue}</span>
              </div>

              <div className="flex justify-between items-center bg-indigo-50 p-2.5 rounded-lg border border-indigo-100">
                <span className="text-[10px] uppercase font-bold text-indigo-500">Step 3: Base62 Encod</span>
                <span className="text-xs font-mono text-indigo-700 font-extrabold bg-indigo-100/60 px-1.5 py-0.5 rounded">
                  {dynamicRes.base62Code}
                </span>
              </div>
            </div>

            <div className="bg-amber-50/50 rounded-lg p-3 border border-amber-100/50 text-[11px] text-amber-800 leading-relaxed font-sans">
              <strong>Algorithm Details:</strong>
              <code className="block text-[10px] font-mono bg-amber-100/30 px-1 py-0.5 rounded mt-1 overflow-x-auto">
                hash = ((hash &lt;&lt; 5) + hash) + charCode;
              </code>
              DJB2 is extremely fast with great collision resistance, making it perfect for rapid URL indexing keys.
            </div>
          </div>
        </div>

        {/* Middle Column: Visualizing standard hashing choices */}
        <div className="lg:col-span-1 space-y-4">
          <div className="flex items-center gap-2">
            <Server className="h-5 w-5 text-indigo-600" />
            <h3 className="font-semibold text-slate-800 text-sm">Dynamic Code Generation Modes</h3>
          </div>

          <div className="space-y-3">
            <div className="bg-white p-4.5 rounded-xl border border-slate-100 shadow-xs">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-semibold text-slate-900">1. Base62 Autoincrement Index</span>
                <span className="text-[10px] bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded font-mono">Sequential</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Converts an incrementing database counter (e.g. 10001) to characters `[0-9a-zA-Z]`. Guarantees shortest possible URL length and <strong>zero collisions</strong>, but exposes consecutive sequences.
              </p>
            </div>

            <div className="bg-white p-4.5 rounded-xl border border-slate-100 shadow-xs">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-semibold text-slate-900">2. DJB2 Cryptographic Reduction</span>
                <span className="text-[10px] bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded font-mono">Unordered</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Computes a deterministic hash of the long URL mixed with an optional transaction timestamp. Yields high-entropy short URLs of fixed length, concealing database ID counts from crawlers.
              </p>
            </div>

            <div className="bg-white p-4.5 rounded-xl border border-slate-100 shadow-xs">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-semibold text-slate-900">3. Custom Collated Alias</span>
                <span className="text-[10px] bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded font-mono">Strict User Key</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Custom string mapped as unique identifier key. The database enforces strict lookup checks: returns <code className="bg-purple-50 text-purple-700 px-1 rounded text-[10px]">400 Bad Request</code> collision errors upon duplicates.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Database Design / Entity Relationship Model */}
        <div className="lg:col-span-1 bg-indigo-950 text-indigo-100 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-indigo-300">
            <Database className="h-5 w-5" />
            <h3 className="font-semibold text-sm">System Database Schema</h3>
          </div>
          <p className="text-xs text-indigo-300 leading-normal">
            Relational and index design showing parent redirection entities cascade-linked with analytical event captures.
          </p>

          <div className="space-y-3 font-mono text-[10px]">
            {/* Table ShortUrls */}
            <div className="border border-indigo-850 bg-indigo-900 rounded-lg overflow-hidden">
              <div className="bg-indigo-900 px-2.5 py-1.5 border-b border-indigo-850 flex justify-between font-bold text-indigo-200">
                <span>TABLE: short_urls</span>
                <span className="text-indigo-400 font-normal">Index on [ id ]</span>
              </div>
              <div className="p-2 space-y-1 text-indigo-300">
                <div className="flex justify-between"><span className="text-yellow-400 font-bold">🔑 id (VARCHAR[50])</span><span>PK, NOT NULL</span></div>
                <div className="flex justify-between"><span>original_url (TEXT)</span><span>NOT NULL</span></div>
                <div className="flex justify-between"><span>title (VARCHAR[255])</span><span>NULLABLE</span></div>
                <div className="flex justify-between"><span>algorithm (ENUM)</span><span>NOT NULL</span></div>
                <div className="flex justify-between"><span>created_at (TIMESTAMP)</span><span>DEFAULT NOW()</span></div>
                <div className="flex justify-between"><span>clicks (INTEGER)</span><span>DEFAULT 0</span></div>
              </div>
            </div>

            {/* Relationship line */}
            <div className="flex items-center justify-center -my-1 text-indigo-500">
              <Network className="h-3 w-3 animate-pulse" />
              <span className="text-[9px] uppercase tracking-wider mx-1 font-sans">1:N CASCADE REFERENCE</span>
            </div>

            {/* Table Analytics */}
            <div className="border border-indigo-850 bg-indigo-900 rounded-lg overflow-hidden">
              <div className="bg-indigo-900 px-2.5 py-1.5 border-b border-indigo-850 flex justify-between font-bold text-indigo-200">
                <span>TABLE: click_analytics</span>
                <span className="text-indigo-400 font-normal">Index on [ url_id ]</span>
              </div>
              <div className="p-2 space-y-1 text-indigo-300">
                <div className="flex justify-between"><span className="text-yellow-400 font-bold">🔑 id (VARCHAR[50])</span><span>PK, NOT NULL</span></div>
                <div className="flex justify-between"><span className="text-blue-300">🔗 url_id (VARCHAR[50])</span><span>FK REFERENCES short_urls</span></div>
                <div className="flex justify-between"><span>timestamp (TIMESTAMP)</span><span>NOT NULL</span></div>
                <div className="flex justify-between"><span>ip_address (VARCHAR[45])</span><span>NOT NULL</span></div>
                <div className="flex justify-between"><span>device_type (VARCHAR[15])</span><span>Desktop/Mobile...</span></div>
                <div className="flex justify-between"><span>country (VARCHAR[100])</span><span>GCP Geo IP header</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
