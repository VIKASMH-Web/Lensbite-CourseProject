import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, ArrowRight } from 'lucide-react';

export default function Footer({ onGetStarted, onOpenPolicy }) {
  return (
    <footer className="bg-brand-forest text-white pt-20 pb-12 relative overflow-hidden border-t border-brand-primary/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Final CTA Banner */}
        <div className="glass-panel-dark p-8 md:p-14 rounded-3xl border border-brand-mint/20 shadow-2xl mb-16 text-center max-w-4xl mx-auto">
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4 text-balance">
            Make Every Meal Count.
          </h2>
          <p className="text-sm sm:text-base text-brand-mint/90 max-w-xl mx-auto mb-8 font-normal">
            Understand your food down to the micronutrient. Track your nutrition effortlessly and build sustainable daily habits with LensBite.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/dashboard"
              className="px-8 py-4 rounded-2xl bg-brand-fresh hover:bg-brand-primary text-brand-forest hover:text-white font-bold text-sm transition-all duration-200 shadow-lg shadow-black/30 inline-flex items-center gap-2 hover:-translate-y-0.5"
            >
              <span>Launch LensBite App</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Footer Navigation & Brand */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/10 text-sm">
          
          {/* Brand info */}
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-brand-fresh flex items-center justify-center text-brand-forest">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-extrabold text-white tracking-tight">LensBite</span>
            </Link>
            <p className="text-xs text-brand-mint/70 max-w-sm leading-relaxed">
              Eat Smart. Live Better. Every Ingredient Has a Story. Advanced AI food scanning, full-screen scroll visualization, hydration tracking, and intermittent fasting platform.
            </p>
            <div className="text-[11px] text-brand-mint/50">
              Disclaimer: Nutritional metrics are estimates based on portion models and reference food databases. Consult medical professionals for specialized dietary therapy.
            </div>
          </div>

          {/* Platform Pages */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-brand-fresh">Platform Pages</h4>
            <ul className="space-y-2 text-xs text-gray-300">
              <li><Link to="/" className="hover:text-white transition-colors">Home (Full-Screen Hero)</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">About LensBite</Link></li>
              <li><Link to="/features" className="hover:text-white transition-colors">Features & Tools</Link></li>
              <li><Link to="/how-it-works" className="hover:text-white transition-colors">How It Works</Link></li>
              <li><Link to="/technology" className="hover:text-white transition-colors">Technology & 3D Engine</Link></li>
              <li><Link to="/library" className="hover:text-white transition-colors">Nutrition Library</Link></li>
            </ul>
          </div>

          {/* Legal & App */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-brand-fresh">Application & Legal</h4>
            <ul className="space-y-2 text-xs text-gray-300">
              <li><Link to="/dashboard" className="text-brand-mint font-semibold hover:text-white">Live Dashboard</Link></li>
              <li>
                <button onClick={() => onOpenPolicy('privacy')} className="hover:text-white transition-colors">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => onOpenPolicy('terms')} className="hover:text-white transition-colors">
                  Terms & Conditions
                </button>
              </li>
              <li>
                <button onClick={() => onOpenPolicy('dietary')} className="hover:text-white transition-colors">
                  Dietary Allergen Notice
                </button>
              </li>
            </ul>
          </div>

        </div>

        {/* Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-brand-mint/60">
          <div>© {new Date().getFullYear()} LensBite Health Technologies Inc. All rights reserved.</div>
          <div className="flex items-center gap-1 mt-2 sm:mt-0">
            Engineered with precision for human health
          </div>
        </div>

      </div>
    </footer>
  );
}
