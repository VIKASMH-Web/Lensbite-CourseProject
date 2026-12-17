import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  Barcode,
  Mic,
  Droplet,
  Timer,
  ChefHat,
  FileText,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import AIScannerDemo from '../components/AIScannerDemo';
import HydrationDemo from '../components/HydrationDemo';
import FastingDemo from '../components/FastingDemo';
import RecipeShowcase from '../components/RecipeShowcase';

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-brand-lightMint/40 pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        
        {/* Page Hero Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-lightMint text-brand-primary text-xs font-semibold uppercase tracking-wider mb-3 border border-brand-mint">
            <Sparkles className="w-3.5 h-3.5" />
            Complete Feature Suite
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold text-brand-forest tracking-tight">
            Engineered for Effortless Nutritional Mastery.
          </h1>
          <p className="text-base sm:text-lg text-brand-secondaryText mt-4 leading-relaxed">
            Discover all 6 core tracking and analytics modules built into LensBite. From visual AI plate scanning to clinical PDF reports, every tool is designed for daily habit consistency.
          </p>
        </div>

        {/* 1. Feature 1: AI Food Scanner Live Demo */}
        <div className="rounded-3xl overflow-hidden shadow-xl border border-white/80 bg-white p-2 sm:p-6">
          <AIScannerDemo onTryScanner={() => window.location.href = '/dashboard'} />
        </div>

        {/* 2. Feature 2: Hydration Simulator */}
        <div className="rounded-3xl overflow-hidden shadow-xl border border-white/80 bg-white p-2 sm:p-6">
          <HydrationDemo onOpenHydrationApp={() => window.location.href = '/dashboard'} />
        </div>

        {/* 3. Feature 3: Circadian Fasting Tracker */}
        <div className="rounded-3xl overflow-hidden shadow-xl border border-white/80 bg-white p-2 sm:p-6">
          <FastingDemo onOpenFastingApp={() => window.location.href = '/dashboard'} />
        </div>

        {/* 4. Feature 4: Interactive Recipe Showcase */}
        <div className="rounded-3xl overflow-hidden shadow-xl border border-white/80 bg-white p-2 sm:p-6">
          <RecipeShowcase onOpenRecipeApp={() => window.location.href = '/dashboard'} />
        </div>

        {/* 5. Additional Capabilities Grid */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-brand-forest">
              More Professional Capabilities
            </h3>
            <p className="text-xs sm:text-sm text-brand-secondaryText mt-1">
              Included standard in every LensBite profile.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-panel p-6 rounded-3xl border border-white/80 shadow-md">
              <div className="w-10 h-10 rounded-xl bg-brand-forest text-brand-mint flex items-center justify-center mb-4">
                <FileText className="w-5 h-5 text-brand-fresh" />
              </div>
              <h4 className="text-base font-bold text-brand-forest mb-1">Clinical PDF Export</h4>
              <p className="text-xs text-brand-secondaryText leading-relaxed">
                Generate clean, printable 7-day executive summaries for consultations with your physician, sports nutritionist, or trainer.
              </p>
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-white/80 shadow-md">
              <div className="w-10 h-10 rounded-xl bg-brand-primary text-white flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5 text-brand-mint" />
              </div>
              <h4 className="text-base font-bold text-brand-forest mb-1">Allergen Safety Guard</h4>
              <p className="text-xs text-brand-secondaryText leading-relaxed">
                Flag allergies to peanuts, dairy, gluten, shellfish, or eggs. LensBite actively flags potential ingredient conflicts during scans.
              </p>
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-white/80 shadow-md">
              <div className="w-10 h-10 rounded-xl bg-brand-fresh text-brand-forest flex items-center justify-center mb-4">
                <RefreshCw className="w-5 h-5 text-white" />
              </div>
              <h4 className="text-base font-bold text-brand-forest mb-1">Offline Resilience</h4>
              <p className="text-xs text-brand-secondaryText leading-relaxed">
                No signal in the grocery aisle or outdoors? LensBite queues meal and hydration logs locally in your browser and syncs automatically when connection returns.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="p-8 md:p-12 rounded-3xl bg-brand-forest text-white text-center space-y-4 shadow-2xl">
          <h3 className="text-2xl sm:text-4xl font-extrabold">Ready to explore these tools in action?</h3>
          <p className="text-xs sm:text-sm text-brand-mint/80 max-w-md mx-auto">
            Open the full health suite right now to scan meals, track water, and view your nutrition charts.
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

