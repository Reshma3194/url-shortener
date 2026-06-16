import React, { useState } from 'react';
import { Link2, Copy, Check, Settings2, Info, Sparkles, QrCode } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { HashAlgorithm, ShortUrl } from '../types';

interface UrlFormProps {
  onUrlCreated: () => void;
}

export default function UrlForm({ onUrlCreated }: UrlFormProps) {
  const [originalUrl, setOriginalUrl] = useState('');
  const [algorithm, setAlgorithm] = useState<HashAlgorithm>('base62_counter');
  const [customAlias, setCustomAlias] = useState('');
  const [title, setTitle] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Success state holding the newly created record
  const [createdUrl, setCreatedUrl] = useState<ShortUrl | null>(null);
  const [copied, setCopied] = useState(false);

  const getFullShortLink = (id: string) => {
    // Uses the current window location or development App URL
    return `${window.location.protocol}//${window.location.host}/${id}`;
  };

  const handleCopy = async (id: string) => {
    try {
      await navigator.clipboard.writeText(getFullShortLink(id));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreatedUrl(null);

    if (!originalUrl.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/urls', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalUrl,
          algorithm,
          customAlias: customAlias.trim() || undefined,
          title: title.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to shorten URL');
      }

      setCreatedUrl(data);
      setOriginalUrl('');
      setCustomAlias('');
      setTitle('');
      onUrlCreated(); // trigger parent refresh of the url directory and metrics
    } catch (err: any) {
      setError(err.message || 'An error occurred. Please check your data and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-8">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-indigo-500 animate-pulse" />
          Shorten a New Destination URL
        </h2>
        <p className="text-slate-500 text-xs mt-1">
          Paste your long website link, select your custom hashing algorithms, and acquire immediate shortened codes.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* URL Input field */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Link2 className="h-5 w-5" />
          </div>
          <input
            id="url-input"
            type="text"
            required
            value={originalUrl}
            onChange={(e) => setOriginalUrl(e.target.value)}
            placeholder="Paste your long link here (e.g. google.com/search?q=url+shortener)"
            className="w-full pl-11 pr-24 py-3.5 text-sm rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-slate-800 placeholder-slate-400 font-sans"
          />
          <div className="absolute inset-y-1.5 right-1.5">
            <button
              id="shorten-submit"
              type="submit"
              disabled={loading}
              className="h-full px-5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-xs font-semibold rounded-lg shadow-sm hover:shadow-indigo-100 transition-all flex items-center justify-center cursor-pointer"
            >
              {loading ? 'Shortening...' : 'Shorten Link'}
            </button>
          </div>
        </div>

        {/* Advanced settings folder button */}
        <div className="flex justify-between items-center pt-1">
          <button
            id="toggle-advanced"
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-indigo-600 transition-colors font-semibold"
          >
            <Settings2 className="h-4 w-4" />
            {showAdvanced ? 'Hide Custom & Algorithm Configurations' : 'Show Advanced Configurations (Hashing, Alias)'}
          </button>
          
          <a
            href="#algorithm-explainer"
            className="text-[11px] text-indigo-600 hover:underline flex items-center gap-1 font-medium"
          >
            <Info className="h-3 w-3" />
            How does the hashing work?
          </a>
        </div>

        {/* Expandable options panel with motion animations */}
        <AnimatePresence initial={false}>
          {showAdvanced && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-100 space-y-4 my-2 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Title field */}
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      Custom Visual Title (Optional)
                    </label>
                    <input
                      id="custom-title-input"
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. My Website Portfolio"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  {/* Custom alias field */}
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      Custom Backhalf Alias (Optional)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 inset-y-0 flex items-center text-slate-400 font-mono text-[11px] select-none">
                        tiny.url/
                      </span>
                      <input
                        id="custom-alias-input"
                        type="text"
                        value={customAlias}
                        onChange={(e) => setCustomAlias(e.target.value.replace(/[^a-zA-Z0-9_\-]/g, ''))}
                        placeholder="my-portfolio-link"
                        className="w-full pl-16 pr-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono text-[11px] text-slate-700"
                      />
                    </div>
                  </div>
                </div>

                {/* Hashing Algorithm Mode choosing */}
                <div>
                  <label className="block text-slate-600 font-semibold mb-1.5">
                    Generator Hashing Algorithm
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      id="mode-base62-counter"
                      type="button"
                      onClick={() => setAlgorithm('base62_counter')}
                      className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
                        algorithm === 'base62_counter'
                          ? 'bg-indigo-50 text-indigo-900 border-indigo-200 ring-1 ring-indigo-200'
                          : 'bg-white text-slate-600 border-slate-100 hover:bg-slate-100/50'
                      }`}
                    >
                      <div className="font-semibold text-xs flex justify-between items-center">
                        <span>Base62 Counter</span>
                        <span className="text-[9px] uppercase px-1 rounded bg-indigo-100 text-indigo-700 font-mono scale-90">Auto</span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">Shortest (1-4 chars). Zero collision rate, orderly sequence index base62.</p>
                    </button>

                    <button
                      id="mode-base62-hash"
                      type="button"
                      onClick={() => setAlgorithm('base62_hash')}
                      className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
                        algorithm === 'base62_hash'
                          ? 'bg-indigo-50 text-indigo-900 border-indigo-200 ring-1 ring-indigo-200'
                          : 'bg-white text-slate-600 border-slate-100 hover:bg-slate-100/50'
                      }`}
                    >
                      <div className="font-semibold text-xs flex justify-between items-center">
                        <span>DJB2 Hash</span>
                        <span className="text-[9px] uppercase px-1 rounded bg-indigo-100 text-indigo-700 font-mono scale-90">Polynomial</span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">Fixed length (5-7 chars). Obfuscated index, high-performance mapping.</p>
                    </button>

                    <button
                      id="mode-random-hex"
                      type="button"
                      onClick={() => setAlgorithm('random_hex')}
                      className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
                        algorithm === 'random_hex'
                          ? 'bg-indigo-50 text-indigo-900 border-indigo-200 ring-1 ring-indigo-200'
                          : 'bg-white text-slate-600 border-slate-100 hover:bg-slate-100/50'
                      }`}
                    >
                      <div className="font-semibold text-xs flex justify-between items-center">
                        <span>Random Hex</span>
                        <span className="text-[9px] uppercase px-1 rounded bg-indigo-100 text-indigo-700 font-mono scale-90">6-char</span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">Completely non-deterministic alphanumeric strings. Clean, unique hash.</p>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      {/* Error state display */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="p-3 mt-4 bg-rose-50 border border-rose-100 text-rose-700 rounded-xl text-xs font-medium"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success shortened link showcase block */}
      <AnimatePresence>
        {createdUrl && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 5 }}
            className="mt-6 p-5 bg-gradient-to-br from-indigo-50/70 to-blue-50/30 border border-indigo-100 rounded-xl space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 tracking-wide uppercase">
                  Newly Shortened link Ready
                </span>
                <h3 className="font-bold text-slate-800 text-sm mt-1.5 truncate max-w-md">
                  {createdUrl.title || 'Untitled Webpage'}
                </h3>
                <p className="text-[11px] text-slate-400 font-mono truncate max-w-sm mt-0.5">
                  Original: {createdUrl.originalUrl}
                </p>
              </div>
              <div className="text-[10px] text-slate-500 bg-white/80 border border-slate-100 px-2 py-1 rounded font-mono">
                {createdUrl.algorithm === 'base62_counter'
                  ? 'Base62 Counter Engine'
                  : createdUrl.algorithm === 'base62_hash'
                  ? 'DJB2 Hash Reduction'
                  : 'Random Entropy Generator'}
              </div>
            </div>

            {/* The active Copy group */}
            <div className="flex gap-2">
              <input
                id="copy-link-output"
                type="text"
                readOnly
                value={getFullShortLink(createdUrl.id)}
                className="flex-1 bg-white border border-slate-200/80 rounded-lg px-3 py-2 font-mono text-xs text-indigo-700 font-bold select-all focus:outline-none focus:ring-1 focus:ring-indigo-300"
              />
              <button
                id="copy-link-btn"
                type="button"
                onClick={() => handleCopy(createdUrl.id)}
                className={`px-4 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5 shadow-xs ${
                  copied
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white hover:bg-slate-50 border border-slate-250 text-slate-700'
                }`}
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5 text-slate-500" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            {/* QR Code and Actions bottom tray */}
            <div className="flex flex-col sm:flex-row items-center gap-4 bg-white/50 border border-indigo-100/30 p-3.5 rounded-lg">
              <div className="bg-white p-2 rounded-lg border border-slate-200/50 shadow-xs shrink-0 flex items-center justify-center">
                <img
                  id="qr-code-img"
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=95x95&data=${encodeURIComponent(getFullShortLink(createdUrl.id))}`}
                  alt="Short URL QR Code"
                  referrerPolicy="no-referrer"
                  className="w-[85px] h-[85px]"
                />
              </div>
              <div className="space-y-1.5 text-center sm:text-left flex-1">
                <div className="flex items-center justify-center sm:justify-start gap-1 text-slate-700 font-semibold text-[11px]">
                  <QrCode className="h-3.5 w-3.5 text-indigo-600" />
                  Free Dynamic Barcode Generated
                </div>
                <p className="text-[10px] text-slate-500 leading-normal max-w-sm">
                  Pointing directly to your short link. You can immediately save this barcode, print it, or place it on landing pages for scanner referrals.
                </p>
                <div className="pt-1 flex justify-center sm:justify-start gap-3 text-[10px]">
                  <button
                    type="button"
                    onClick={() => window.open(getFullShortLink(createdUrl.id), '_blank')}
                    className="text-indigo-600 hover:underline font-bold"
                  >
                    Open Redirect Live ↗
                  </button>
                  <span className="text-slate-300">|</span>
                  <a
                    href={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(getFullShortLink(createdUrl.id))}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-600 hover:underline font-bold"
                  >
                    Download High-res QR ↗
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
