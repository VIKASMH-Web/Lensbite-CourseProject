import React, { useState } from 'react';
import { Droplet, Plus, Check, Sparkles } from 'lucide-react';

export default function HydrationDemo({ onOpenHydrationApp }) {
  const [currentMl, setCurrentMl] = useState(1750);
  const targetMl = 2500;
  const percentage = Math.min(100, Math.round((currentMl / targetMl) * 100));

  const addWater = (amount) => {
    setCurrentMl(prev => Math.min(3500, prev + amount));
  };

  return (
    <section id="hydration" className="py-24 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-semibold uppercase tracking-wider mb-3">
            <Droplet className="w-3.5 h-3.5 text-blue-500 fill-blue-500" />
            Hydration Intelligence
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-brand-forest tracking-tight mb-4">
            Stay Hydrated. Stay Balanced.
          </h2>
          <p className="text-base sm:text-lg text-brand-secondaryText">
            Proper hydration optimizes metabolism, nutrient absorption, and cognitive focus. Track every glass seamlessly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center max-w-5xl mx-auto">
          
          {/* Water Glass Graphic with dynamic fill */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <div className="relative w-48 h-72 rounded-b-[40px] rounded-t-lg border-4 border-white/80 bg-gradient-to-b from-blue-50/40 to-blue-100/30 shadow-2xl backdrop-blur-md overflow-hidden flex flex-col justify-end p-2">
              {/* Rim glass reflection */}
              <div className="absolute top-2 inset-x-4 h-1.5 rounded-full bg-white/70" />

              {/* Water Liquid Fill */}
              <div
                className="w-full bg-gradient-to-t from-blue-600 via-sky-400 to-sky-300 rounded-b-[32px] transition-all duration-700 relative overflow-hidden flex items-center justify-center shadow-[inset_0_4px_12px_rgba(255,255,255,0.4)]"
                style={{ height: `${percentage}%` }}
              >
                {/* Surface Wave ripple */}
                <div className="absolute -top-2 inset-x-0 h-4 bg-white/30 rounded-full blur-[1px] animate-pulse" />

                {/* Bubble animations */}
                <div className="absolute bottom-4 left-6 w-2 h-2 rounded-full bg-white/60 animate-pulse" />
                <div className="absolute bottom-12 right-8 w-3 h-3 rounded-full bg-white/40 animate-pulse" />

                <span className="text-white font-extrabold text-xl tracking-tight drop-shadow-md">
                  {percentage}%
                </span>
              </div>
            </div>

            <div className="mt-4 text-xs font-medium text-brand-secondaryText text-center">
              Dynamic Liquid Simulator
            </div>
          </div>

          {/* Controls & Metrics */}
          <div className="lg:col-span-7 space-y-6">
            <div className="glass-panel p-6 rounded-3xl border border-blue-100 shadow-xl space-y-6">
              
              <div className="flex justify-between items-end">
                <div>
                  <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Today's Intake</span>
                  <div className="text-4xl font-extrabold text-brand-forest mt-1">
                    {currentMl} <span className="text-lg font-normal text-gray-500">/ {targetMl} ml</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-brand-secondaryText">Remaining</div>
                  <div className="text-xl font-bold text-blue-600">
                    {Math.max(0, targetMl - currentMl)} ml
                  </div>
                </div>
              </div>

              {/* Quick Add Buttons */}
              <div>
                <span className="text-xs font-bold text-brand-forest block mb-3">Quick Add Hydration</span>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => addWater(250)}
                    className="p-3 rounded-2xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 border border-blue-200"
                  >
                    <Plus className="w-3.5 h-3.5" /> +250 ml (Glass)
                  </button>
                  <button
                    onClick={() => addWater(500)}
                    className="p-3 rounded-2xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 border border-blue-200"
                  >
                    <Plus className="w-3.5 h-3.5" /> +500 ml (Bottle)
                  </button>
                  <button
                    onClick={() => addWater(750)}
                    className="p-3 rounded-2xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 border border-blue-200"
                  >
                    <Plus className="w-3.5 h-3.5" /> +750 ml (Flask)
                  </button>
                </div>
              </div>

              {/* Habit tip */}
              <div className="p-4 rounded-2xl bg-brand-lightMint/60 border border-brand-mint/40 text-xs text-brand-forest flex items-start gap-3">
                <Sparkles className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                <span>
                  <strong>Tip for Quinoa & High-Fiber meals:</strong> Fiber requires adequate water intake to facilitate optimal digestion and slow carbohydrate absorption.
                </span>
              </div>
            </div>

            <button
              onClick={onOpenHydrationApp}
              className="px-6 py-3 rounded-xl bg-brand-forest text-white font-semibold text-xs hover:bg-brand-primary transition-colors shadow-md"
            >
              Open Full Hydration Tracker
            </button>
          </div>

        </div>

      </div>
    </section>
  );
}

