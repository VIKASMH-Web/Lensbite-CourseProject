import React from 'react';
import { Camera, Cpu, Sliders, LineChart, Award, Database, Eye, Mic, Server } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    title: 'Capture',
    desc: 'Snap a photo of your plate, scan a packaged product barcode, or dictate your meal.',
    icon: Camera,
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  },
  {
    step: '02',
    title: 'Analyze',
    desc: 'Computer vision segments individual ingredients and references nutritional densities.',
    icon: Cpu,
    color: 'bg-green-50 text-green-700 border-green-200'
  },
  {
    step: '03',
    title: 'Review',
    desc: 'Confirm automated portion estimates and adjust ingredients to match your preparation.',
    icon: Sliders,
    color: 'bg-teal-50 text-teal-700 border-teal-200'
  },
  {
    step: '04',
    title: 'Track',
    desc: 'Log calories, protein, carbs, fats, water, and fasting sessions into your daily record.',
    icon: LineChart,
    color: 'bg-lime-50 text-lime-700 border-lime-200'
  },
  {
    step: '05',
    title: 'Improve',
    desc: 'Receive AI insights on dietary allergens, weekly trends, and habit adherence.',
    icon: Award,
    color: 'bg-amber-50 text-amber-700 border-amber-200'
  }
];

const TECH_STACK = [
  { name: 'Computer Vision', label: 'Food & Plate Ingredient Segmentation', icon: Eye },
  { name: 'Speech Recognition', label: 'Web Speech API Natural Language Voice Input', icon: Mic },
  { name: 'Product Registry', label: 'OpenFoodFacts Compatible Global Barcode DB', icon: Database },
  { name: 'Modular Architecture', label: 'Node.js Express + SQLite / Postgres Engine', icon: Server }
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 bg-gradient-to-b from-brand-lightMint/50 via-white to-brand-lightMint/30 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Workflow Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-primary bg-brand-lightMint px-3 py-1 rounded-full">
            5-Step Seamless Flow
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-brand-forest tracking-tight mt-3 mb-4">
            How LensBite Works.
          </h2>
          <p className="text-base sm:text-lg text-brand-secondaryText">
            From the moment your plate is served to long-term habit optimization, every step is friction-free.
          </p>
        </div>

        {/* 5-Step Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-24">
          {STEPS.map((item, i) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="glass-panel p-6 rounded-3xl border border-white/80 shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-black text-brand-forest/20 font-mono">{item.step}</span>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${item.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="text-lg font-bold text-brand-forest mb-2">{item.title}</h3>
                  <p className="text-xs text-brand-secondaryText leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Technology Integrated Section (Section 11) */}
        <div className="p-8 md:p-12 rounded-3xl bg-brand-forest text-white shadow-2xl relative overflow-hidden">
          <div className="max-w-2xl mb-8">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-fresh block mb-2">
              Technology Stack
            </span>
            <h3 className="text-2xl sm:text-4xl font-extrabold text-white mb-2">
              Smart Technology. Meaningful Nutrition Insights.
            </h3>
            <p className="text-sm text-brand-mint/80">
              Only real, integrated technologies powering our image segmentation, speech-to-nutrition parsing, and offline data sync.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TECH_STACK.map(tech => {
              const Icon = tech.icon;
              return (
                <div key={tech.name} className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                  <div className="w-10 h-10 rounded-xl bg-brand-fresh/20 flex items-center justify-center text-brand-mint mb-3">
                    <Icon className="w-5 h-5 text-brand-fresh" />
                  </div>
                  <h4 className="text-base font-bold text-white mb-1">{tech.name}</h4>
                  <p className="text-xs text-gray-300">{tech.label}</p>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
}

