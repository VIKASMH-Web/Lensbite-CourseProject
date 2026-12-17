import React from 'react';
import { Link } from 'react-router-dom';
import Biomolecular3DExperience from '../components/Biomolecular3DExperience';
import {
  Cpu,
  Layers,
  Database,
  Shield,
  Server,
  Zap,
  Eye,
  Mic,
  ArrowRight,
  Code2
} from 'lucide-react';

const TECH_CARDS = [
  {
    title: 'Computer Vision & Segmentation',
    category: 'Visual AI',
    desc: 'Convolutional neural networks trained on complex meal plates to detect individual ingredient boundaries, textures, and depth maps.',
    icon: Eye
  },
  {
    title: 'Three.js WebGL 3D Pipeline',
    category: '3D Graphics',
    desc: 'Custom hardware-accelerated shaders rendering organic cellular structures and nutrient biomolecules at 60 FPS with responsive DPR scaling.',
    icon: Layers
  },
  {
    title: 'Web Speech API Voice NLP',
    category: 'Speech Processing',
    desc: 'Browser-native speech recognition parsing natural linguistic meal descriptions directly into structured JSON ingredient payloads.',
    icon: Mic
  },
  {
    title: 'Global Product Barcode Registry',
    category: 'Database Mapping',
    desc: 'Direct integration with standardized UPC/EAN product databases to retrieve verified serving sizes and manufacturer nutrition labels.',
    icon: Database
  },
  {
    title: 'Client-Side Offline Engine',
    category: 'Resilience',
    desc: 'LocalStorage and IndexedDB action queue capturing pending meal logs during zero-connectivity conditions and auto-replaying on reconnection.',
    icon: Zap
  },
  {
    title: 'Node.js Express + SQLite / Postgres',
    category: 'Backend Architecture',
    desc: 'Strict user-isolated relational architecture supporting transactions, cryptographic password hashing (bcrypt), and stateless JWT authorization.',
    icon: Server
  }
];

export default function TechnologyPage() {
  return (
    <div className="min-h-screen bg-brand-lightMint/40 pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Page Hero */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-lightMint text-brand-primary text-xs font-semibold uppercase tracking-wider mb-3 border border-brand-mint">
            <Cpu className="w-3.5 h-3.5" />
            Engineering & Architecture
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold text-brand-forest tracking-tight">
            Real Technology. Meaningful Insights.
          </h1>
          <p className="text-base sm:text-lg text-brand-secondaryText mt-4 leading-relaxed">
            Transparent breakdown of the machine vision models, 3D WebGL rendering engines, and high-integrity backend systems powering LensBite.
          </p>
        </div>

        {/* Highlight 1: The Interactive 3D Biomolecular Engine */}
        <div>
          <div className="mb-6">
            <span className="text-xs font-mono uppercase tracking-wider text-brand-primary font-bold">
              Feature Component
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-forest">
              WebGL 3D Cellular Metabolism Core
            </h2>
            <p className="text-xs sm:text-sm text-brand-secondaryText mt-1">
              Interact with our custom 3D cellular model below. It visualizes how LensBite correlates plate ingredients with bioavailable micronutrients.
            </p>
          </div>

          <Biomolecular3DExperience />
        </div>

        {/* Technical Architecture Grid */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-brand-forest">
              Integrated Technical Stack
            </h3>
            <p className="text-xs sm:text-sm text-brand-secondaryText mt-1">
              Production-grade modules designed for low latency and data integrity.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {TECH_CARDS.map(tech => {
              const Icon = tech.icon;
              return (
                <div key={tech.title} className="glass-panel p-6 rounded-3xl border border-white/80 shadow-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-brand-forest text-brand-mint flex items-center justify-center">
                      <Icon className="w-5 h-5 text-brand-fresh" />
                    </div>
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-brand-lightMint text-brand-primary font-bold">
                      {tech.category}
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-brand-forest">{tech.title}</h4>
                  <p className="text-xs text-brand-secondaryText leading-relaxed">{tech.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Security & Data Integrity */}
        <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-brand-mint/60 shadow-xl space-y-6">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-brand-primary" />
            <div>
              <h3 className="text-xl font-bold text-brand-forest">Security & Privacy Protocol</h3>
              <p className="text-xs text-brand-secondaryText">User-level data isolation by design</p>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-brand-secondaryText leading-relaxed">
            All user authentication leverages industry-standard cryptographic password hashing with bcrypt salts. Food photos processed through computer vision models remain isolated to the user's private encrypted vault and are never indexed for public training without explicit user consent.
          </p>
          <div className="pt-2 flex flex-wrap gap-4 text-xs font-mono text-brand-primary font-semibold">
            <span className="p-2 rounded-xl bg-white border border-gray-200">✓ Stateless JWT Security</span>
            <span className="p-2 rounded-xl bg-white border border-gray-200">✓ HTTPS & CORS Enforcement</span>
            <span className="p-2 rounded-xl bg-white border border-gray-200">✓ Client-Side jsPDF Generation</span>
          </div>
        </div>

        {/* CTA */}
        <div className="p-8 md:p-12 rounded-3xl bg-brand-forest text-white text-center space-y-4 shadow-2xl">
          <h3 className="text-2xl sm:text-4xl font-extrabold">Ready to put our tech to work for you?</h3>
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

