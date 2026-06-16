import React, { useEffect, useState } from 'react';
import { 
  BarChart3, 
  MousePointerClick, 
  Calendar, 
  Map, 
  Smartphone, 
  Globe2, 
  RefreshCw, 
  X,
  TrendingUp,
  Inbox
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { URLShortenerStats } from '../types';

interface StatsDashboardProps {
  selectedUrlId: string | null;
  selectedUrlTitle: string | null;
  onClearFilter: () => void;
}

export default function StatsDashboard({ selectedUrlId, selectedUrlTitle, onClearFilter }: StatsDashboardProps) {
  const [stats, setStats] = useState<URLShortenerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const url = selectedUrlId 
        ? `/api/analytics?urlId=${encodeURIComponent(selectedUrlId)}`
        : '/api/analytics';
      
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error('Failed to retrieve analytical details.');
      }
      const data = await res.json();
      setStats(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred fetching metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [selectedUrlId]);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 flex flex-col items-center justify-center min-h-[300px]">
        <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin mb-3" />
        <p className="text-slate-500 text-xs">Computing analytics matrices and aggregation indices...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 flex flex-col items-center justify-center min-h-[300px]">
        <p className="text-rose-500 text-xs font-semibold mb-2">Error: {error || 'Data empty'}</p>
        <button 
          onClick={fetchStats}
          className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-semibold hover:bg-indigo-100 transition-colors"
        >
          Try Reloading
        </button>
      </div>
    );
  }

  // Find top values for quick cards
  const topReferrer = stats.referrers[0]?.name || 'Direct';
  const topCountry = stats.countries[0]?.name || 'Canada';

  return (
    <div className="space-y-6">
      {/* Analytics context header indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-100 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-sm">
              {selectedUrlId ? 'URL Traffic Scope Analytics' : 'Collective Network Activity'}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {selectedUrlId ? (
                <>Filtered for: <span className="font-mono bg-indigo-50 text-indigo-700 px-1.5 py-0.2 rounded font-bold">{selectedUrlId}</span> ({selectedUrlTitle || 'Custom Link'})</>
              ) : (
                'Aggregated real-time metrics showing cosmic routing click-through values.'
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {selectedUrlId && (
            <button
              id="clear-filter"
              onClick={onClearFilter}
              className="flex items-center gap-1 px-3 py-1.5 text-xs text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors rounded-lg font-semibold cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Reset To Aggregate Global Stats
            </button>
          )}

          <button
            id="refresh-stats"
            onClick={fetchStats}
            className="p-1.5 text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer flex items-center justify-center shadow-xs"
            title="Refresh database"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* KPI Cards Bento Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI: Total Clicks */}
        <div className="bg-white p-4.5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3.5">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl shrink-0">
            <MousePointerClick className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Click-throughs</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold text-slate-800">{stats.totalClicks}</span>
              <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5 font-mono">
                <TrendingUp className="h-3 w-3" />
                +14%
              </span>
            </div>
          </div>
        </div>

        {/* KPI: Clicks Today */}
        <div className="bg-white p-4.5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3.5">
          <div className="p-3 bg-teal-50 text-teal-600 rounded-xl shrink-0">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Recorded Today</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold text-slate-800">{stats.clicksToday}</span>
              <span className="text-[10px] font-medium text-slate-500 bg-teal-50 px-1.5 py-0.5 rounded font-mono">
                24h Window
              </span>
            </div>
          </div>
        </div>

        {/* KPI: Top Referrer */}
        <div className="bg-white p-4.5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3.5">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl shrink-0">
            <Globe2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Primary Channel</span>
            <span className="text-md font-bold text-slate-800 truncate block mt-0.5">
              {topReferrer}
            </span>
          </div>
        </div>

        {/* KPI: Top Region */}
        <div className="bg-white p-4.5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3.5">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl shrink-0">
            <Map className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Leading Territory</span>
            <span className="text-md font-bold text-slate-800 truncate block mt-0.5">
              {topCountry}
            </span>
          </div>
        </div>
      </div>

      {/* Main Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timeline Area graph: 2/3 width */}
        <div className="lg:col-span-2 bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h4 className="font-bold text-slate-800 text-sm">Chronological Traffic Sequence</h4>
              <p className="text-[10px] text-slate-400">Aggregated redirection clicks over the last week</p>
            </div>
            <div className="text-[10px] text-slate-500 bg-slate-50 px-2 py-1 rounded font-medium border border-slate-100">
              Timeseries UTC
            </div>
          </div>

          <div className="h-[230px] w-full text-xs font-mono">
            {stats.totalClicks === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-450 gap-2">
                <Inbox className="h-8 w-8 text-slate-300" />
                <span className="text-xs">No redirect click records are compiled for this selection yet.</span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={stats.clicksOverTime}
                  margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="date" 
                    tickLine={false} 
                    axisLine={false} 
                    stroke="#94a3b8" 
                    dy={10}
                    tickFormatter={(tick) => {
                      const parts = tick.split('-');
                      return parts.length === 3 ? `${parts[1]}/${parts[2]}` : tick;
                    }}
                  />
                  <YAxis tickLine={false} axisLine={false} stroke="#94a3b8" allowDecimals={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1e293b', 
                      borderRadius: '8px', 
                      border: 'none',
                      color: '#ffffff',
                      fontFamily: 'monospace',
                      fontSize: '11px'
                    }}
                    labelFormatter={(label) => `Date: ${label}`}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="count" 
                    name="Clicks" 
                    stroke="#4f46e5" 
                    strokeWidth={2.5}
                    fillOpacity={1} 
                    fill="url(#colorClicks)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Right side bento box: Device & Geo Distribution (High-Density progression lists) */}
        <div className="lg:col-span-1 bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
          {/* Section: Device Category */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-bold text-slate-800 text-sm">Device Distribution</h4>
              <Smartphone className="h-4 w-4 text-slate-400" />
            </div>

            {stats.devices.length === 0 ? (
              <p className="text-[11px] text-slate-400 py-4 text-center">Waiting for click sessions...</p>
            ) : (
              <div className="space-y-3">
                {stats.devices.map((device, idx) => {
                  const percentage = stats.totalClicks > 0 
                    ? Math.round((device.value / stats.totalClicks) * 100) 
                    : 0;
                  const colors = [
                    'bg-indigo-600',
                    'bg-teal-500',
                    'bg-purple-500',
                    'bg-slate-400'
                  ];
                  return (
                    <div key={device.name} className="space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold text-slate-700">
                        <span>{device.name}</span>
                        <span className="font-mono">{device.value} ({percentage}%)</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div 
                          className={`${colors[idx % colors.length]} h-full rounded-full transition-all duration-500`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <hr className="border-slate-100" />

          {/* Section: Referral Platform */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-bold text-slate-800 text-sm">Top Channels</h4>
              <Globe2 className="h-4 w-4 text-slate-400" />
            </div>

            {stats.referrers.length === 0 ? (
              <p className="text-[11px] text-slate-400 py-4 text-center">Waiting for click sessions...</p>
            ) : (
              <div className="space-y-3">
                {stats.referrers.map((ref, idx) => {
                  const percentage = stats.totalClicks > 0 
                    ? Math.round((ref.value / stats.totalClicks) * 100) 
                    : 0;
                  return (
                    <div key={ref.name} className="flex items-center justify-between text-xs">
                      <span className="font-mono text-slate-600 truncate max-w-[150px]" title={ref.name}>
                        {ref.name}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-indigo-400 h-full rounded-full" 
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                        <span className="font-bold text-slate-700 font-mono text-[11px] w-6 text-right">
                          {ref.value}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Nations / Geographic Distribution Grid */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
            <Globe2 className="h-4 w-4 text-indigo-500" />
            Demographics & Geographic Origin Spread
          </h4>
          <span className="text-[10px] text-indigo-600 font-bold font-mono bg-indigo-50 px-2 py-0.5 rounded">
            Header Geo IP Resolved
          </span>
        </div>

        {stats.countries.length === 0 ? (
          <p className="text-[11px] text-slate-400 py-4 text-center">Waiting for demographic records...</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3.5">
            {stats.countries.map((c) => {
              const countryPercent = stats.totalClicks > 0 
                ? Math.round((c.value / stats.totalClicks) * 100) 
                : 0;
              return (
                <div key={c.name} className="p-3 bg-slate-50/50 rounded-xl border border-slate-100 flex flex-col justify-between hover:border-indigo-100 hover:bg-white transition-all">
                  <span className="text-xs font-bold text-slate-700 truncate">{c.name}</span>
                  <div className="flex justify-between items-end mt-2">
                    <span className="text-lg font-black text-slate-800 font-mono tracking-tight">{c.value}</span>
                    <span className="text-[10px] text-slate-400 font-semibold mb-0.5">{countryPercent}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
