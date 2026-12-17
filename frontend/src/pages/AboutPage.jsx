import React from 'react';
import { Leaf, Heart, Shield, Award, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-brand-lightMint/40 pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Page Hero Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-lightMint text-brand-primary text-xs font-semibold uppercase tracking-wider mb-3 border border-brand-mint">
            <Leaf className="w-3.5 h-3.5" />
            Our Mission & Origin
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold text-brand-forest tracking-tight">
            Nutrition Grounded in Truth, Not Guesses.
          </h1>
          <p className="text-base sm:text-lg text-brand-secondaryText mt-4 leading-relaxed">
            LensBite was founded on a simple realization: human beings don't eat isolated numbers — we eat food. We created LensBite to bridge the gap between visual plates and biological nutrition.
          </p>
        </div>

        {/* Narrative & Visual Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-forest">
              From Manual Guesswork to Computer Vision Precision
            </h2>
            <p className="text-sm text-brand-secondaryText leading-relaxed">
              Traditional calorie counting is exhausting and prone to severe estimation errors. Searching through databases for "mixed salad" tells you nothing about the actual olive oil drizzle, the density of the quinoa, or the bioavailable protein in your eggs.
            </p>
            <p className="text-sm text-brand-secondaryText leading-relaxed">
              LensBite utilizes advanced image decomposition models to separate whole dishes into their constituent building blocks, calculating macronutrient ratios, fiber saturation, and micronutrient densities in real time.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
              <div>
                <div className="text-3xl font-black text-brand-forest">100%</div>
                <div className="text-xs text-brand-secondaryText font-medium mt-1">Whole Food Focus</div>
              </div>
              <div>
                <div className="text-3xl font-black text-brand-forest">&lt;1.2s</div>
                <div className="text-xs text-brand-secondaryText font-medium mt-1">Plate Recognition</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-brand-forest">
              <img
                src="/assets/food/hero-plate.jpg"
                alt="LensBite Philosophy"
                className="w-full h-auto object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-forest/90 via-transparent to-transparent flex flex-col justify-end p-8 text-white">
                <span className="text-xs font-mono text-brand-mint uppercase tracking-wider">The Standard</span>
                <h3 className="text-xl font-bold mt-1">Every Ingredient Has a Story</h3>
                <p className="text-xs text-gray-200 mt-1">Real nutrition comes from the synergy of fresh, whole foods.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Core Principles */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-brand-forest">Our Core Pillars</h3>
            <p className="text-xs sm:text-sm text-brand-secondaryText mt-1">Guiding how we engineer every feature and algorithm.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glass-panel p-8 rounded-3xl border border-white/80 shadow-lg">
              <div className="w-12 h-12 rounded-2xl bg-brand-forest text-brand-mint flex items-center justify-center mb-6">
                <Shield className="w-6 h-6 text-brand-fresh" />
              </div>
              <h4 className="text-lg font-bold text-brand-forest mb-2">Radical Transparency</h4>
              <p className="text-xs text-brand-secondaryText leading-relaxed">
                We clearly disclose when portion estimates are machine-derived and let users verify every single ingredient before saving. No black-box claims.
              </p>
            </div>

            <div className="glass-panel p-8 rounded-3xl border border-white/80 shadow-lg">
              <div className="w-12 h-12 rounded-2xl bg-brand-primary text-white flex items-center justify-center mb-6">
                <Heart className="w-6 h-6 text-brand-mint" />
              </div>
              <h4 className="text-lg font-bold text-brand-forest mb-2">Cellular Health First</h4>
              <p className="text-xs text-brand-secondaryText leading-relaxed">
                We prioritize whole, anti-inflammatory nutrition, healthy fats, fiber, and adequate hydration over restrictive, unsustainable starvation diets.
              </p>
            </div>

            <div className="glass-panel p-8 rounded-3xl border border-white/80 shadow-lg">
              <div className="w-12 h-12 rounded-2xl bg-brand-fresh text-brand-forest flex items-center justify-center mb-6">
                <Award className="w-6 h-6 text-white" />
              </div>
              <h4 className="text-lg font-bold text-brand-forest mb-2">Habit Sustainability</h4>
              <p className="text-xs text-brand-secondaryText leading-relaxed">
                Circadian fasting tracking, fluid monitoring, and voice meal logging remove the friction of long-term consistency.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="glass-panel-dark p-8 md:p-12 rounded-3xl text-center text-white space-y-4">
          <h3 className="text-2xl sm:text-3xl font-extrabold">Ready to transform how you see food?</h3>
          <p className="text-xs sm:text-sm text-brand-mint/80 max-w-lg mx-auto">
            Experience LensBite's intelligent meal logging and interactive 3D platform today.
          </p>
          <div className="pt-2 flex justify-center">
            <Link
              to="/dashboard"
              className="px-8 py-3.5 rounded-xl bg-brand-fresh hover:bg-brand-primary text-white font-bold text-xs transition-colors shadow-lg shadow-brand-fresh/30 inline-flex items-center gap-2"
            >
              <span>Launch LensBite App</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}

