import React, { useState } from 'react';
import { Camera, Scan, Sparkles, CheckCircle2, ArrowRight, Layers, RefreshCw } from 'lucide-react';

export default function AIScannerDemo({ onTryScanner }) {
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState(2); // 0 = idle, 1 = scanning, 2 = result

  const handleSimulateScan = () => {
    setIsScanning(true);
    setScanStep(1);
    setTimeout(() => {
      setIsScanning(false);
      setScanStep(2);
    }, 1800);
  };

  return (
    <section id="scanner" className="py-24 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lightMint text-brand-primary text-xs font-semibold uppercase tracking-wider mb-3">
            <Camera className="w-3.5 h-3.5" />
            Computer Vision Powered
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-brand-forest tracking-tight mb-4">
            Snap. Scan. Understand.
          </h2>
          <p className="text-base sm:text-lg text-brand-secondaryText">
            Turn a simple food photograph into accurate nutritional insights, portion measurements, and ingredient-level breakdowns.
          </p>
        </div>

        {/* Interactive Scanner Demonstration Frame */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Scanner Viewport Device */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="relative w-full max-w-md rounded-[40px] p-4 bg-brand-forest shadow-2xl border-4 border-gray-900">
              
              {/* Phone Speaker Notch */}
              <div className="w-28 h-4 bg-gray-900 rounded-full mx-auto mb-3" />

              {/* Screen Area */}
              <div className="relative aspect-[4/5] rounded-[28px] overflow-hidden bg-black">
                {/* Food Image */}
                <img
                  src="/assets/food/hero-plate.jpg"
                  alt="Food Scan Sample"
                  className="w-full h-full object-cover"
                />

                {/* Laser Scanning Line Animation */}
                {scanStep === 1 && (
                  <div className="absolute inset-x-0 h-1 bg-brand-fresh shadow-[0_0_15px_#4CAF70] animate-[bounce_1.5s_infinite]" />
                )}

                {/* Targeting HUD overlay */}
                <div className="absolute inset-6 border-2 border-dashed border-brand-mint/60 rounded-2xl pointer-events-none flex flex-col justify-between p-4">
                  <div className="flex justify-between items-center text-xs font-mono text-brand-mint bg-black/50 px-2.5 py-1 rounded-md backdrop-blur-md self-start">
                    <Scan className="w-3.5 h-3.5 mr-1.5 animate-pulse text-brand-fresh" />
                    LensBite Neural Net v2.4
                  </div>

                  {scanStep === 1 && (
                    <div className="self-center bg-brand-forest/90 text-brand-mint text-xs font-semibold px-4 py-2 rounded-xl border border-brand-fresh/40 shadow-xl animate-pulse">
                      Segmenting Ingredients...
                    </div>
                  )}

                  {scanStep === 2 && (
                    <div className="self-center bg-brand-forest/95 text-white text-xs px-3.5 py-1.5 rounded-xl border border-brand-fresh/60 shadow-xl flex items-center gap-1.5 backdrop-blur-md">
                      <CheckCircle2 className="w-4 h-4 text-brand-fresh" />
                      5 Ingredients Quantified
                    </div>
                  )}
                </div>

                {/* Action button inside viewport */}
                <div className="absolute bottom-4 inset-x-4 flex items-center justify-between">
                  <button
                    onClick={handleSimulateScan}
                    disabled={isScanning}
                    className="flex-1 py-3 px-4 rounded-xl bg-brand-fresh hover:bg-brand-primary text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 shadow-lg"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
                    {isScanning ? 'Analyzing Food...' : 'Rescan Plate'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Breakdown Cards & Explanation */}
          <div className="lg:col-span-6 space-y-6">
            <div className="glass-panel p-6 rounded-3xl border border-brand-mint/40 shadow-xl">
              <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-brand-primary">Detected Meal</span>
                  <h3 className="text-xl font-bold text-brand-forest">Signature Quinoa Wellness Bowl</h3>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-extrabold text-brand-forest">334 <span className="text-xs font-normal text-gray-500">kcal</span></div>
                  <span className="text-[10px] text-brand-primary bg-brand-lightMint px-2 py-0.5 rounded-full font-semibold">98% confidence</span>
                </div>
              </div>

              {/* Macro Bar */}
              <div className="py-4 space-y-2">
                <div className="flex justify-between text-xs font-medium text-brand-secondaryText">
                  <span>Protein: <strong className="text-brand-forest">13.6g</strong></span>
                  <span>Carbs: <strong className="text-brand-forest">32.1g</strong></span>
                  <span>Healthy Fat: <strong className="text-brand-forest">18.6g</strong></span>
                </div>
                <div className="h-2.5 w-full bg-gray-100 rounded-full overflow-hidden flex">
                  <div className="bg-amber-500 h-full w-[22%]" title="Protein 22%" />
                  <div className="bg-emerald-500 h-full w-[48%]" title="Carbs 48%" />
                  <div className="bg-lime-500 h-full w-[30%]" title="Fat 30%" />
                </div>
              </div>

              {/* Detected items list */}
              <div className="space-y-2.5 pt-2">
                <span className="text-xs font-bold text-brand-forest tracking-wide">Ingredient Breakdown</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-brand-lightMint/60 border border-brand-mint/30 flex justify-between">
                    <span className="font-medium text-brand-forest">Sliced Avocado (75g)</span>
                    <span className="font-bold text-brand-primary">120 kcal</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-brand-lightMint/60 border border-brand-mint/30 flex justify-between">
                    <span className="font-medium text-brand-forest">Boiled Egg (2 halves)</span>
                    <span className="font-bold text-brand-primary">78 kcal</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-brand-lightMint/60 border border-brand-mint/30 flex justify-between">
                    <span className="font-medium text-brand-forest">Cooked Quinoa (92g)</span>
                    <span className="font-bold text-brand-primary">111 kcal</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-brand-lightMint/60 border border-brand-mint/30 flex justify-between">
                    <span className="font-medium text-brand-forest">Cherry Tomatoes (40g)</span>
                    <span className="font-bold text-brand-primary">18 kcal</span>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA to live scanner module */}
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <button
                onClick={onTryScanner}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-brand-forest text-white font-semibold text-sm hover:bg-brand-primary transition-all duration-300 shadow-xl shadow-brand-forest/20 flex items-center justify-center gap-2"
              >
                Try Food Scanner Live
                <ArrowRight className="w-4 h-4 text-brand-mint" />
              </button>
              <span className="text-xs text-brand-secondaryText">No manual calorie lookup needed</span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}

