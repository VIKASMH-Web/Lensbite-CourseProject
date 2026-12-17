import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  Cpu,
  Sliders,
  LineChart,
  Award,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Scan,
  Layers,
  Database
} from 'lucide-react';

const STAGES = [
  {
    step: '01',
    title: 'Optical Capture & Sensor Ingestion',
    summary: 'The camera captures a high-resolution top-down or perspective photograph of your food.',
    details: 'LensBite standardizes lighting conditions and isolates the plate surface from the surrounding background, preparing pixel arrays for deep feature extraction.',
    icon: Camera,
    badge: 'Input Phase'
  },
  {
    step: '02',
    title: 'Convolutional Plate Segmentation',
    summary: 'Neural networks identify boundaries between individual food items.',
    details: 'Our semantic segmentation models distinguish between complex overlapping foods — isolating the avocado fan from the boiled egg halves and the bed of cooked quinoa.',
    icon: Cpu,
    badge: 'AI Vision'
  },
  {
    step: '03',
    title: 'Volumetric & Density Estimation',
    summary: 'Calculates 3D depth, surface area, and portion gram weights.',
    details: 'By using standard ceramic plate references and perspective geometry, the engine converts 2D pixel clusters into estimated portion volumes in grams and milliliters.',
    icon: Sliders,
    badge: 'Spatial Math'
  },
  {
    step: '04',
    title: 'Nutritional Telemetry Mapping',
    summary: 'Cross-references ingredients with verified scientific food databases.',
    details: 'Every identified ingredient is matched with validated macronutrient and micronutrient profiles (USDA FoodData Central, OpenFoodFacts) to derive exact calories, protein, carbs, fats, and fiber.',
    icon: Database,
    badge: 'Data Synthesis'
  },
  {
    step: '05',
    title: 'Habit & Metabolic Feedback Loop',
    summary: 'Integrates into your daily calorie balance and fasting rhythm.',
    details: 'The meal is automatically aggregated into your daily progress ring, weekly macronutrient trends, and dietary allergen verification system.',
    icon: Award,
    badge: 'Optimization'
  }
];

export default function HowItWorksPage() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <div className="min-h-screen bg-brand-lightMint/40 pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Page Hero */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-lightMint text-brand-primary text-xs font-semibold uppercase tracking-wider mb-3 border border-brand-mint">
            <Sparkles className="w-3.5 h-3.5" />
            5-Stage Visual Intelligence Architecture
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold text-brand-forest tracking-tight">
            How LensBite Deconstructs Food.
          </h1>
          <p className="text-base sm:text-lg text-brand-secondaryText mt-4 leading-relaxed">
            From the instant you photograph your plate to deep macronutrient telemetry, here is the exact science and engineering driving LensBite.
          </p>
        </div>

        {/* Interactive 5-Stage Stepper Component */}
        <div className="glass-panel p-6 sm:p-10 rounded-3xl border border-white/80 shadow-2xl space-y-8">
          
          {/* Step Pill Navigation */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 border-b border-gray-100 pb-6">
            {STAGES.map((stage, idx) => (
              <button
                key={stage.step}
                onClick={() => setActiveStep(idx)}
                className={`p-3 rounded-2xl text-left transition-all border ${
                  activeStep === idx
                    ? 'bg-brand-forest text-white border-brand-forest shadow-md'
                    : 'bg-white/60 text-gray-600 border-gray-200 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-mono font-bold mb-1">
                  <span>STAGE {stage.step}</span>
                  <span className={`text-[9px] px-1.5 py-0.2 rounded ${activeStep === idx ? 'bg-brand-fresh text-white' : 'bg-gray-100 text-gray-500'}`}>
                    {stage.badge}
                  </span>
                </div>
                <div className="text-xs font-bold truncate">{stage.title.split('&')[0]}</div>
              </button>
            ))}
          </div>

          {/* Active Stage Detailed Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center animate-fade-in">
            <div className="lg:col-span-6 space-y-4">
              <span className="text-xs font-mono uppercase tracking-wider text-brand-primary font-bold">
                Stage {STAGES[activeStep].step} Breakdown
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-brand-forest">
                {STAGES[activeStep].title}
              </h3>
              <p className="text-sm font-semibold text-brand-forest/90 leading-relaxed">
                {STAGES[activeStep].summary}
              </p>
              <p className="text-xs sm:text-sm text-brand-secondaryText leading-relaxed">
                {STAGES[activeStep].details}
              </p>

              <div className="pt-2 flex items-center gap-3">
                <button
                  onClick={() => setActiveStep((activeStep + 1) % STAGES.length)}
                  className="px-5 py-2.5 rounded-xl bg-brand-forest hover:bg-brand-primary text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm"
                >
                  Next Stage <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-black aspect-video flex items-center justify-center">
                <img
                  src={
                    activeStep === 0
                      ? '/assets/food/hero-plate.jpg'
                      : activeStep === 1 || activeStep === 2
                      ? '/assets/food/separated-plate.jpg'
                      : '/assets/food/bowl-perspective.jpg'
                  }
                  alt={STAGES[activeStep].title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-xl bg-black/60 backdrop-blur-md text-white text-[11px] font-mono flex items-center gap-2">
                  <Scan className="w-3.5 h-3.5 text-brand-fresh" />
                  Neural Stage Simulator {STAGES[activeStep].step}/05
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Comparison Callout: Manual vs LensBite */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass-panel p-8 rounded-3xl border border-red-100 shadow-lg space-y-4">
            <h4 className="text-lg font-bold text-red-900">Old Manual Calorie Trackers</h4>
            <ul className="space-y-2 text-xs text-gray-600">
              <li className="flex items-start gap-2">
                <span className="text-red-500 font-bold">✕</span>
                Requires manual typing of every ingredient and guessing serving weights.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 font-bold">✕</span>
                Ignores visual food composition, oil dressings, and ingredient synergies.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 font-bold">✕</span>
                Average 5-7 minutes required to log a single homemade meal.
              </li>
            </ul>
          </div>

          <div className="glass-panel p-8 rounded-3xl border border-emerald-100 shadow-lg space-y-4 bg-brand-lightMint/60">
            <h4 className="text-lg font-bold text-brand-forest">LensBite Intelligent Flow</h4>
            <ul className="space-y-2 text-xs text-gray-700">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-fresh shrink-0" />
                One photo captures whole dish and segments individual ingredients in under 2 seconds.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-fresh shrink-0" />
                Automatic calculation of calories, protein, carbs, fats, and fiber with user confirmation.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-fresh shrink-0" />
                Zero friction barcode and voice dictation options whenever you prefer.
              </li>
            </ul>
          </div>
        </div>

        {/* CTA */}
        <div className="p-8 md:p-12 rounded-3xl bg-brand-forest text-white text-center space-y-4 shadow-2xl">
          <h3 className="text-2xl sm:text-4xl font-extrabold">Ready to test the pipeline yourself?</h3>
          <p className="text-xs sm:text-sm text-brand-mint/80 max-w-md mx-auto">
            Try the food scanner, scan a product barcode, or speak a meal into the voice logger.
          </p>
          <div className="pt-2">
            <Link
              to="/dashboard"
              className="px-8 py-3.5 rounded-xl bg-brand-fresh hover:bg-brand-primary text-white font-bold text-xs transition-colors shadow-lg shadow-brand-fresh/30 inline-flex items-center gap-2"
            >
              Open Live Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}

