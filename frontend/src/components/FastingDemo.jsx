import React, { useState, useEffect } from 'react';
import { Timer, Play, Square, Flame, Clock } from 'lucide-react';

export default function FastingDemo({ onOpenFastingApp }) {
  const [isFasting, setIsFasting] = useState(true);
  const [schedule, setSchedule] = useState('16:8');
  const [elapsedHours, setElapsedHours] = useState(13.4);
  const targetHours = schedule === '18:6' ? 18 : schedule === '20:4' ? 20 : 16;
  const percentage = Math.min(100, Math.round((elapsedHours / targetHours) * 100));

  const toggleFasting = () => {
    if (isFasting) {
      setIsFasting(false);
    } else {
      setIsFasting(true);
      setElapsedHours(0.1);
    }
  };

  return (
    <section className="py-24 bg-brand-lightMint/40 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold uppercase tracking-wider mb-3">
            <Timer className="w-3.5 h-3.5" />
            Intermittent Fasting
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-brand-forest tracking-tight mb-4">
            Build Better Eating Routines.
          </h2>
          <p className="text-base sm:text-lg text-brand-secondaryText">
            Synchronize your meals with your circadian rhythm. Track fasting intervals, metabolic switches, and sustained energy levels.
          </p>
        </div>

        <div className="max-w-4xl mx-auto glass-panel p-8 md:p-12 rounded-3xl border border-white/80 shadow-2xl grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          
          {/* Circular Progress Gauge */}
          <div className="md:col-span-5 flex flex-col items-center justify-center">
            <div className="relative w-56 h-56 flex items-center justify-center">
              {/* Outer SVG Circle */}
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="112"
                  cy="112"
                  r="92"
                  className="stroke-gray-200"
                  strokeWidth="12"
                  fill="transparent"
                />
                <circle
                  cx="112"
                  cy="112"
                  r="92"
                  className="stroke-brand-fresh transition-all duration-1000"
                  strokeWidth="12"
                  strokeDasharray={2 * Math.PI * 92}
                  strokeDashoffset={2 * Math.PI * 92 * (1 - percentage / 100)}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>

              {/* Inner Countdown details */}
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="text-[11px] uppercase tracking-wider font-semibold text-brand-primary">
                  {isFasting ? 'Fasting Active' : 'Eating Window'}
                </span>
                <span className="text-3xl font-extrabold text-brand-forest my-0.5">
                  {elapsedHours}h
                </span>
                <span className="text-xs text-gray-500 font-mono">
                  of {targetHours}h target
                </span>
                <span className="mt-1 text-[10px] px-2 py-0.5 rounded-full bg-brand-lightMint text-brand-primary font-bold">
                  {percentage}%
                </span>
              </div>
            </div>
          </div>

          {/* Schedule Select & Actions */}
          <div className="md:col-span-7 space-y-6">
            <div>
              <span className="text-xs font-bold text-brand-forest uppercase tracking-wider block mb-2">
                Fasting Protocol
              </span>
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

            <div className="space-y-2 text-xs text-brand-secondaryText">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-brand-primary" />
                <span>Fast started yesterday at <strong>8:00 PM</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-500" />
                <span>Estimated Ketosis & Fat Oxidation: <strong>Active (12h+ milestone reached)</strong></span>
              </div>
            </div>

            {/* Toggle Start/End */}
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={toggleFasting}
                className={`flex-1 py-3 px-6 rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-2 shadow-md ${
                  isFasting
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-brand-fresh hover:bg-brand-primary text-white'
                }`}
              >
                {isFasting ? (
                  <>
                    <Square className="w-3.5 h-3.5" /> End Fast
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" /> Start Fasting
                  </>
                )}
              </button>
              <button
                onClick={onOpenFastingApp}
                className="py-3 px-5 rounded-xl border border-brand-forest/20 text-brand-forest font-semibold text-xs hover:bg-brand-lightMint"
              >
                History & Logs
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}

