import React from 'react';
import { Link } from 'react-router-dom';
import FullScreenHeroScroll from '../components/FullScreenHeroScroll';
import {
  Camera,
  Droplet,
  Timer,
  ArrowRight,
  Sparkles,
  Utensils
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-brand-lightMint text-brand-darkText">
      
      {/* 1. HERO: Full-Screen (100vw, 100vh) EZ3 Storytelling Image Sequence */}
      <FullScreenHeroScroll />

      {/* 2. Editorial Statement: Food-First Nutrition */}
      <section className="py-24 bg-brand-forest text-white relative overflow-hidden border-t border-brand-mint/10">
        <div className="max-w-5xl mx-auto px-6 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-primary/50 text-brand-mint text-xs font-semibold uppercase tracking-wider border border-brand-fresh/30">
            <Sparkles className="w-3.5 h-3.5 text-brand-fresh" />
            The LensBite Approach
          </div>

          <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-tight">
            Nutrition Grounded in <br />
            <span className="text-brand-mint font-normal">
              Real Meals and Practical Portions.
            </span>
          </h2>

          <p className="text-base sm:text-xl text-brand-mint/90 max-w-2xl mx-auto font-normal leading-relaxed">
            Every traditional dish balances taste and sustenance. From whole-wheat flatbreads and slow-simmered lentils to fragrant rice and fresh curd, LensBite measures your food using real ingredients and sensible portion estimates.
          </p>

          <div className="pt-6 flex flex-wrap justify-center gap-4">
            <Link
              to="/about"
              className="px-7 py-3.5 rounded-2xl bg-brand-fresh text-brand-forest font-bold text-xs hover:bg-white transition-all shadow-xl"
            >
              Our Mission
            </Link>
            <Link
              to="/how-it-works"
              className="px-7 py-3.5 rounded-2xl bg-brand-primary/40 border border-brand-fresh/40 text-brand-mint font-semibold text-xs hover:bg-brand-primary transition-colors"
            >
              How It Works
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Feature Portals (Direct access to dedicated application views) */}
      <section className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-primary bg-brand-lightMint px-3 py-1 rounded-full border border-brand-mint/40">
                Core Features
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-brand-forest tracking-tight mt-3">
                Simple Tools for Everyday Health.
              </h2>
            </div>
            <Link
              to="/features"
              className="mt-4 md:mt-0 text-sm font-bold text-brand-primary hover:text-brand-forest flex items-center gap-1.5 transition-colors"
            >
              View All Features <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10 pt-4">
            {/* Feature 1 */}
            <div className="flex flex-col justify-between p-7 sm:p-8 rounded-3xl bg-brand-lightMint/30 border border-brand-forest/10 hover:border-brand-primary/30 shadow-sm hover:shadow-md transition-all">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary mb-5">
                  <Camera className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-brand-forest tracking-tight mb-2">Camera Meal Scanner</h3>
                <p className="text-sm text-brand-darkText/75 leading-relaxed mb-6 font-normal">
                  Point your camera at your plate to identify traditional dishes, estimative bowl sizes, and itemized ingredients.
                </p>
              </div>
              <Link
                to="/features"
                className="text-xs font-bold text-brand-primary hover:text-brand-forest flex items-center gap-1 transition-colors"
              >
                <span>Scanner Details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Feature 2 */}
            <div className="flex flex-col justify-between p-7 sm:p-8 rounded-3xl bg-brand-lightMint/30 border border-brand-forest/10 hover:border-brand-primary/30 shadow-sm hover:shadow-md transition-all">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 mb-5">
                  <Droplet className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-brand-forest tracking-tight mb-2">Daily Water Log</h3>
                <p className="text-sm text-brand-darkText/75 leading-relaxed mb-6 font-normal">
                  Track your fluid intake throughout the day with one-tap logging and personal daily targets.
                </p>
              </div>
              <Link
                to="/features"
                className="text-xs font-bold text-brand-primary hover:text-brand-forest flex items-center gap-1 transition-colors"
              >
                <span>Water Tracking</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Feature 3 */}
            <div className="flex flex-col justify-between p-7 sm:p-8 rounded-3xl bg-brand-lightMint/30 border border-brand-forest/10 hover:border-brand-primary/30 shadow-sm hover:shadow-md transition-all">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-700 mb-5">
                  <Timer className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-brand-forest tracking-tight mb-2">Fasting Timer</h3>
                <p className="text-sm text-brand-darkText/75 leading-relaxed mb-6 font-normal">
                  Simple interval timers for 16:8 and custom schedules to help you maintain consistent eating windows.
                </p>
              </div>
              <Link
                to="/features"
                className="text-xs font-bold text-brand-primary hover:text-brand-forest flex items-center gap-1 transition-colors"
              >
                <span>Fasting Protocols</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Direct Access Banner to Dashboard */}
      <section className="py-20 bg-brand-lightMint text-center">
        <div className="max-w-4xl mx-auto px-6">
          <div className="p-8 sm:p-12 rounded-3xl bg-brand-forest text-white shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="text-left">
              <h3 className="text-2xl sm:text-3xl font-bold">Ready to log your meal?</h3>
              <p className="text-xs sm:text-sm text-brand-mint/80 mt-1 max-w-md">
                Launch the application to view your daily totals, recent meals, and nutrient breakdown.
              </p>
            </div>
            <Link
              to="/dashboard"
              className="px-7 py-4 rounded-xl bg-brand-fresh hover:bg-white text-brand-forest font-bold text-xs whitespace-nowrap transition-all shadow-md"
            >
              Open App Dashboard
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
