import React, { useEffect, useState } from 'react';
import { Droplet, Plus, Trash2, Clock, CheckCircle2, Sparkles } from 'lucide-react';
import { api } from '../services/api';

export default function HydrationView() {
  const [data, setData] = useState(null);
  const [customMl, setCustomMl] = useState('');
  const [loading, setLoading] = useState(true);

  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    loadHydration();
  }, []);

  const loadHydration = async () => {
    try {
      const res = await api.hydration.get(todayStr);
      setData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (amount) => {
    try {
      await api.hydration.log({
        amount_ml: parseInt(amount, 10),
        record_date: todayStr
      });
      loadHydration();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.hydration.delete(id);
      loadHydration();
    } catch (err) {
      console.error(err);
    }
  };

  const current = data?.current_ml || 0;
  const target = data?.target_ml || 2500;
  const percentage = Math.min(100, Math.round((current / target) * 100));

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
      
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-semibold uppercase tracking-wider mb-2">
          <Droplet className="w-3.5 h-3.5 text-blue-500 fill-blue-500" />
          Hydration Tracker
        </div>
        <h2 className="text-2xl sm:text-4xl font-extrabold text-brand-forest">
          Daily Hydration Balance
        </h2>
        <p className="text-sm text-brand-secondaryText">
          Monitor your fluid balance to maintain peak cognitive focus and healthy cellular hydration.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        
        {/* Visual Glass */}
        <div className="md:col-span-5 flex flex-col items-center justify-center">
          <div className="relative w-48 h-72 rounded-b-[40px] rounded-t-lg border-4 border-white/80 bg-gradient-to-b from-blue-50/40 to-blue-100/30 shadow-2xl backdrop-blur-md overflow-hidden flex flex-col justify-end p-2">
            <div className="absolute top-2 inset-x-4 h-1.5 rounded-full bg-white/70" />
            <div
              className="w-full bg-gradient-to-t from-blue-600 via-sky-400 to-sky-300 rounded-b-[32px] transition-all duration-700 relative overflow-hidden flex items-center justify-center shadow-[inset_0_4px_12px_rgba(255,255,255,0.4)]"
              style={{ height: `${percentage}%` }}
            >
              <div className="absolute -top-2 inset-x-0 h-4 bg-white/30 rounded-full blur-[1px] animate-pulse" />
              <span className="text-white font-extrabold text-2xl tracking-tight drop-shadow-md">
                {percentage}%
              </span>
            </div>
          </div>
          <div className="mt-3 text-xs font-bold text-brand-forest">
            {current} ml / {target} ml
          </div>
        </div>

        {/* Controls & Quick Add */}
        <div className="md:col-span-7 glass-panel p-6 sm:p-8 rounded-3xl border border-white/80 shadow-lg space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-gray-100">
            <div>
              <span className="text-xs text-gray-400 block">Remaining for Today</span>
              <span className="text-2xl font-extrabold text-blue-600">
                {Math.max(0, target - current)} ml
              </span>
            </div>
            {percentage >= 100 && (
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Goal Reached!
              </span>
            )}
          </div>

          <div>
            <span className="text-xs font-bold text-brand-forest uppercase tracking-wider block mb-3">
              Quick Log Actions
            </span>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => handleAdd(250)}
                className="p-3 rounded-2xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 border border-blue-200"
              >
                <Plus className="w-3.5 h-3.5" /> +250 ml
              </button>
              <button
                onClick={() => handleAdd(500)}
                className="p-3 rounded-2xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 border border-blue-200"
              >
                <Plus className="w-3.5 h-3.5" /> +500 ml
              </button>
              <button
                onClick={() => handleAdd(750)}
                className="p-3 rounded-2xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 border border-blue-200"
              >
                <Plus className="w-3.5 h-3.5" /> +750 ml
              </button>
            </div>
          </div>

          {/* Custom ml input */}
          <div className="flex gap-2">
            <input
              type="number"
              value={customMl}
              onChange={e => setCustomMl(e.target.value)}
              placeholder="Custom amount (e.g. 350 ml)"
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={() => { if (customMl) { handleAdd(customMl); setCustomMl(''); } }}
              className="px-5 py-2.5 rounded-xl bg-brand-forest hover:bg-brand-primary text-white text-xs font-bold transition-colors"
            >
              Add
            </button>
          </div>
        </div>

      </div>

      {/* Today's Intake Log */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/80 shadow-lg space-y-4">
        <h3 className="text-base font-bold text-brand-forest">Today's Intake Log</h3>
        
        {data?.entries?.length === 0 ? (
          <p className="text-xs text-gray-400 py-4 text-center">No water logged yet today.</p>
        ) : (
          <div className="space-y-2">
            {data?.entries?.map(entry => (
              <div key={entry.id} className="p-3 rounded-xl bg-white border border-gray-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-brand-forest">
                  <Droplet className="w-3.5 h-3.5 text-blue-500 fill-blue-500" />
                  <strong className="text-sm font-bold">{entry.amount_ml} ml</strong>
                  <span className="text-gray-400">at {entry.record_time || 'Recorded'}</span>
                </div>
                <button
                  onClick={() => handleDelete(entry.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

