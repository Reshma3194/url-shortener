import React, { useState } from 'react';
import { 
  Search, 
  ExternalLink, 
  Copy, 
  Check, 
  BarChart3, 
  Trash2, 
  Trash, 
  ChevronRight, 
  Globe, 
  Network, 
  Hash, 
  Clock, 
  Link
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ShortUrl } from '../types';

interface UrlTableProps {
  urls: ShortUrl[];
  onSelectUrl: (id: string, title: string) => void;
  onUrlDeleted: () => void;
  selectedUrlId: string | null;
}

export default function UrlTable({ urls, onSelectUrl, onUrlDeleted, selectedUrlId }: UrlTableProps) {
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const getFullShortLink = (id: string) => {
    return `${window.location.protocol}//${window.location.host}/${id}`;
  };

  const handleCopy = async (id: string) => {
    try {
      await navigator.clipboard.writeText(getFullShortLink(id));
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/urls/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        throw new Error('Could not delete requested URL.');
      }
      setDeleteConfirmId(null);
      onUrlDeleted();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const filteredUrls = urls.filter((url) => {
    const searchLower = search.toLowerCase();
    return (
      url.id.toLowerCase().includes(searchLower) ||
      (url.title && url.title.toLowerCase().includes(searchLower)) ||
      url.originalUrl.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      {/* Table Header Controls */}
      <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row gap-4 items-center justify-between bg-slate-50/50">
        <div>
          <h3 className="font-bold text-slate-800 text-sm">Shortened URLs Directory</h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Manage your links, review individual analytics, or test dynamic redirection pipelines.
          </p>
        </div>

        {/* Search Bar Input */}
        <div className="relative w-full sm:w-64 shrink-0">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </div>
          <input
            id="table-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search keywords, alias, domain..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 placeholder-slate-400 font-sans"
          />
        </div>
      </div>

      {/* Directory Table View */}
      <div className="overflow-x-auto">
        {filteredUrls.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center min-h-[220px]">
            <Link className="h-8 w-8 text-slate-350 animate-bounce mb-3" />
            <p className="text-slate-600 text-xs font-semibold">No Shortened URLs Found</p>
            <p className="text-slate-400 text-[11px] mt-1">
              {search ? 'No links match your search keyword.' : 'Shorten your first destination link to populate this records index.'}
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] uppercase tracking-wider font-bold text-slate-400 bg-slate-50/20">
                <th className="px-6 py-3.5">Destination & Link title</th>
                <th className="px-6 py-3.5">Short URL Code</th>
                <th className="px-6 py-3.5 hidden md:table-cell">Reduction Engine</th>
                <th className="px-6 py-3.5 text-center">Total Click-throughs</th>
                <th className="px-6 py-3.5 text-right">Actions Dashboard</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-xs text-slate-600">
              {filteredUrls.map((url) => {
                const isSelected = selectedUrlId === url.id;
                return (
                  <tr 
                    key={url.id} 
                    className={`hover:bg-indigo-50/20 transition-colors ${
                      isSelected ? 'bg-indigo-50/30 font-medium' : ''
                    }`}
                  >
                    {/* Destination Column */}
                    <td className="px-6 py-4.5 max-w-sm">
                      <div className="font-bold text-slate-800 truncate" title={url.title || ''}>
                        {url.title || 'Untitled Webpage'}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono truncate max-w-xs mt-1 flex items-center gap-1">
                        <Globe className="h-3 w-3 inline text-slate-400/80" />
                        {url.originalUrl}
                      </div>
                    </td>

                    {/* Short Code Link Column */}
                    <td className="px-6 py-4.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold font-mono text-indigo-700 bg-indigo-50/50 px-2 py-1 rounded text-[11px] border border-indigo-100/50">
                          /{url.id}
                        </span>
                        <button
                          onClick={() => handleCopy(url.id)}
                          className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer"
                          title="Copy Link to Clipboard"
                        >
                          {copiedId === url.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </td>

                    {/* Generator Engine Type */}
                    <td className="px-6 py-4.5 hidden md:table-cell">
                      <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-semibold">
                        {url.algorithm === 'base62_counter'
                          ? 'Auto Base62 Index'
                          : url.algorithm === 'base62_hash'
                          ? 'DJB2 Polynomial'
                          : 'Random Hex 6'}
                      </span>
                      <div className="text-[9px] text-slate-400 font-mono mt-1 flex items-center gap-0.5">
                        <Clock className="h-2.5 w-2.5 inline" />
                        {new Date(url.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </div>
                    </td>

                    {/* Clicks Column */}
                    <td className="px-6 py-4.5 text-center">
                      <span className="font-bold font-mono text-slate-800 text-sm">
                        {url.clicks}
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">redirects</span>
                    </td>

                    {/* Actions tray column */}
                    <td className="px-6 py-4.5 text-right">
                      <div className="flex gap-1 justify-end items-center">
                        {/* Open live redirect in new tab */}
                        <button
                          onClick={() => window.open(getFullShortLink(url.id), '_blank')}
                          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer"
                          title="Open Link in New Tab ↗"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </button>

                        {/* Select for stats focus */}
                        <button
                          onClick={() => onSelectUrl(url.id, url.title || url.id)}
                          className={`p-1.5 rounded-lg transition-colors flex items-center gap-1 text-xs cursor-pointer ${
                            isSelected
                              ? 'bg-indigo-600 text-white font-bold'
                              : 'text-slate-500 hover:text-indigo-600 hover:bg-indigo-50/50'
                          }`}
                          title="View detailed click logs"
                        >
                          <BarChart3 className="h-4 w-4" />
                          <span className="hidden sm:inline text-[10px]">Analyze</span>
                        </button>

                        {/* Separation line */}
                        <span className="text-slate-200 h-4 w-px mx-0.5"></span>

                        {/* Conditional Delete button block */}
                        {deleteConfirmId === url.id ? (
                          <div className="flex items-center gap-1 bg-rose-50 border border-rose-100 rounded-lg p-0.5 animate-fadeIn">
                            <button
                              onClick={() => handleDelete(url.id)}
                              className="px-2 py-1 text-[10px] font-bold text-rose-700 hover:bg-rose-100 rounded"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="px-1.5 py-1 text-[10px] font-bold text-slate-400 hover:bg-slate-100 rounded"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirmId(url.id)}
                            className="p-1.5 hover:bg-rose-50 rounded-lg text-slate-405 hover:text-rose-600 transition-colors cursor-pointer"
                            title="Delete URL and click logs"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
