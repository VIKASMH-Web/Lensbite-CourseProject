import React, { useEffect, useState } from 'react';
import { Timer, Play, Square, Flame, Clock, CheckCircle2, History } from 'lucide-react';
import { api } from '../services/api';

export default function FastingView() {
  const [data, setData] = useState(null);
  const [schedule, setSchedule] = useState('16:8');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFasting();
    const interval = setInterval(loadFasting, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadFasting = async () => {
    try {
      const res = await api.fasting.get();
      setData(res);
      if (res.active_session?.schedule_type) {
        setSchedule(res.active_session.schedule_type);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStart = async () => {
    try {
      await api.fasting.start(schedule);
      loadFasting();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEnd = async () => {
    try {
      await api.fasting.end();
      loadFasting();
    } catch (err) {
      console.error(err);
    }
  };

  const active = data?.active_session;
  const progress = data?.progress;
  const elapsed = progress?.elapsed_hours || 0;
  const target = active?.target_hours || (schedule === '18:6' ? 18 : schedule === '20:4' ? 20 : 16);
  const percentage = Math.min(100, progress?.percentage || 0);

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
      
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold uppercase tracking-wider mb-2">
          <Timer className="w-3.5 h-3.5" />
          Circadian Fasting Tracker
        </div>
        <h2 className="text-2xl sm:text-4xl font-extrabold text-brand-forest">
          Intermittent Fasting
        </h2>
        <p className="text-sm text-brand-secondaryText">
          Support cellular repair, insulin sensitivity, and natural metabolic flexibility with tracked fasting intervals.
        </p>
      </div>

      <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-white/80 shadow-xl grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        
        {/* Circle dial */}
        <div className="md:col-span-5 flex flex-col items-center justify-center">
          <div className="relative w-56 h-56 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="112" cy="112" r="92" className="stroke-gray-100" strokeWidth="12" fill="transparent" />
              <circle
                cx="112"
                cy="112"
                r="92"
                className="stroke-amber-500 transition-all duration-1000"
                strokeWidth="12"
                strokeDasharray={2 * Math.PI * 92}
                strokeDashoffset={2 * Math.PI * 92 * (1 - (active ? percentage : 0) / 100)}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>

            <div className="absolute flex flex-col items-center text-center">
              <span className="text-[10px] uppercase font-bold text-amber-700 tracking-wider">
                {active ? 'Fast In Progress' : 'Ready to Fast'}
              </span>
              <span className="text-3xl font-black text-brand-forest my-1">
                {active ? `${elapsed}h` : `${target}h`}
              </span>
              <span className="text-xs text-gray-400 font-mono">
                {active ? `Target: ${target}h` : `${schedule} Plan`}
              </span>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="md:col-span-7 space-y-6">
          {!active && (
            <div>
              <label className="text-xs font-bold text-brand-forest uppercase tracking-wider block mb-2">
                Choose Protocol
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['16:8', '18:6', '20:4'].map(proto => (
                  <button
                    key={proto}
                    onClick={() => setSchedule(proto)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                      schedule === proto
                        ? 'bg-brand-forest text-white border-brand-forest shadow-md'
                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {proto} Schedule
                  </button>
                ))}
              </div>
            </div>
          )}

          {active && (
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2 text-xs">
              <div className="flex items-center gap-2 font-semibold text-amber-900">
                <Clock className="w-4 h-4 text-amber-600" />
                <span>Started: {new Date(active.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <div className="flex items-center gap-2 text-amber-800">
                <Flame className="w-4 h-4 text-amber-600" />
                <span>
                  {elapsed >= 14 ? 'Autophagy Phase: Cellular renewal active' : elapsed >= 12 ? 'Fat Oxidation Phase: Ketone synthesis underway' : 'Digestion Phase: Energy from recent meal'}
                </span>
              </div>
            </div>
          )}

          <div>
            {active ? (
              <button
                onClick={handleEnd}
                className="w-full py-3.5 px-6 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-lg shadow-red-600/20"
              >
                <Square className="w-4 h-4" />
                End Fast & Log Duration
              </button>
            ) : (
              <button
                onClick={handleStart}
                className="w-full py-3.5 px-6 rounded-2xl bg-brand-fresh hover:bg-brand-primary text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-lg shadow-brand-fresh/20"
              >
                <Play className="w-4 h-4" />
                Start {schedule} Fasting Window
              </button>
            )}
          </div>
        </div>

      </div>

      {/* History */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/80 shadow-lg space-y-4">
        <h3 className="text-base font-bold text-brand-forest">Completed Fasting Sessions</h3>
        {data?.history?.length === 0 ? (
          <p className="text-xs text-gray-400 py-4 text-center">No completed sessions logged yet.</p>
        ) : (
          <div className="space-y-2">
            {data?.history?.map(s => (
              <div key={s.id} className="p-3 bg-white rounded-xl border border-gray-100 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-brand-forest">{s.schedule_type} Fast</span>
                  <span className="text-[11px] text-gray-400 block">{new Date(s.start_time).toLocaleDateString()}</span>
                </div>
                <div className="text-right">
                  <span className="font-extrabold text-amber-700">{s.actual_hours} hours completed</span>
                  <span className="block text-[10px] text-emerald-600 font-semibold">Goal: {s.target_hours}h</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

