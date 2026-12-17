import React, { useState } from 'react';
import { Camera, Barcode, Mic, CheckCircle, ArrowRight } from 'lucide-react';

export default function SmartLoggingDemo({ onSelectMethod }) {
  const [activeTab, setActiveTab] = useState('camera');

  return (
    <section id="features" className="py-24 bg-brand-lightMint/50 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-mint/40 text-brand-forest text-xs font-semibold uppercase tracking-wider mb-3">
            Intelligent Meal Logging
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-brand-forest tracking-tight mb-4">
            Multiple Ways to Track. One Smart Platform.
          </h2>
          <p className="text-base sm:text-lg text-brand-secondaryText">
            Whether you cook from scratch, grab a packaged snack, or prefer speaking out loud, LensBite adapts to your lifestyle.
          </p>
        </div>

        {/* 3 Premium Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Card 1: AI Food Scanner */}
          <div className="glass-panel p-8 rounded-3xl border border-white/80 shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
            <div>
              <div className="w-14 h-14 rounded-2xl bg-brand-forest text-brand-mint flex items-center justify-center mb-6 shadow-md shadow-brand-forest/15">
                <Camera className="w-7 h-7 text-brand-fresh" />
              </div>
              <h3 className="text-xl font-bold text-brand-forest mb-2">AI Food Scanner</h3>
              <p className="text-sm text-brand-secondaryText leading-relaxed mb-6">
                Capture or upload any food photograph to automatically identify whole meals and decompose them into precise ingredients and macronutrients.
              </p>
            </div>
            <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-brand-primary">Computer Vision</span>
              <button
                onClick={() => onSelectMethod('scan')}
                className="text-xs font-bold text-brand-forest hover:text-brand-fresh flex items-center gap-1 transition-colors"
              >
                Launch Scanner <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Card 2: Barcode Scanner */}
          <div className="glass-panel p-8 rounded-3xl border border-white/80 shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
            <div>
              <div className="w-14 h-14 rounded-2xl bg-brand-primary text-white flex items-center justify-center mb-6 shadow-md shadow-brand-primary/15">
                <Barcode className="w-7 h-7 text-brand-mint" />
              </div>
              <h3 className="text-xl font-bold text-brand-forest mb-2">Barcode Scanner</h3>
              <p className="text-sm text-brand-secondaryText leading-relaxed mb-6">
                Scan packaged food barcodes with your device camera or manual entry to instantly retrieve verified brand details, serving sizes, and nutrition facts.
              </p>
            </div>
            <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-brand-primary">Global Product Registry</span>
              <button
                onClick={() => onSelectMethod('barcode')}
                className="text-xs font-bold text-brand-forest hover:text-brand-fresh flex items-center gap-1 transition-colors"
              >
                Scan Barcode <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Card 3: Voice Logging */}
          <div className="glass-panel p-8 rounded-3xl border border-white/80 shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
            <div>
              <div className="w-14 h-14 rounded-2xl bg-brand-fresh text-brand-forest flex items-center justify-center mb-6 shadow-md shadow-brand-fresh/15">
                <Mic className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-brand-forest mb-2">Voice Logging</h3>
              <p className="text-sm text-brand-secondaryText leading-relaxed mb-6">
                Speak naturally. Describe your meal like "I had two boiled eggs and an avocado" and LensBite extracts food types, quantities, and calculates the totals.
              </p>
            </div>
            <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-brand-primary">Speech-to-Nutrition NLP</span>
              <button
                onClick={() => onSelectMethod('voice')}
                className="text-xs font-bold text-brand-forest hover:text-brand-fresh flex items-center gap-1 transition-colors"
              >
                Try Voice Log <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}

