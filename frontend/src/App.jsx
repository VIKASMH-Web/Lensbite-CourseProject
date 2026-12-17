import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import UserCursor from './components/UserCursor';

import HomePage from './pages/HomePage';

// Code-split other pages to keep initial homepage bundle under 300 KB gzipped
const AboutPage = lazy(() => import('./pages/AboutPage'));
const FeaturesPage = lazy(() => import('./pages/FeaturesPage'));
const HowItWorksPage = lazy(() => import('./pages/HowItWorksPage'));
const TechnologyPage = lazy(() => import('./pages/TechnologyPage'));
const LibraryPage = lazy(() => import('./pages/LibraryPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));

import { X, Shield } from 'lucide-react';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [policyModal, setPolicyModal] = useState(null);

  // Dedicated App Mode for /dashboard and direct module routes
  const APP_ROUTES = ['/dashboard', '/scanner', '/meals', '/nutrition', '/hydration', '/fasting', '/recipes', '/history'];
  const isAppDashboard = APP_ROUTES.includes(location.pathname);

  return (
    <div className="min-h-screen bg-brand-lightMint text-brand-darkText font-sans selection:bg-brand-mint selection:text-brand-forest">
      <ScrollToTop />

      {/* Global Live Collaborator Cursor across entire website & app */}
      <UserCursor name="LensBite" color="#16A34A" />

      {/* Show Global Navbar on public pages */}
      {!isAppDashboard && (
        <Navbar />
      )}

      {/* Routes for Every Separate Dedicated Page — No Login Gate */}
      <Suspense fallback={
        <div className="min-h-screen bg-brand-forest flex items-center justify-center text-brand-mint text-sm">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-fresh animate-ping" />
            <span>Loading LensBite...</span>
          </div>
        </div>
      }>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/technology" element={<TechnologyPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/scanner" element={<DashboardPage initialTab="scanner" />} />
          <Route path="/meals" element={<DashboardPage initialTab="log-meal" />} />
          <Route path="/nutrition" element={<DashboardPage initialTab="nutrition" />} />
          <Route path="/hydration" element={<DashboardPage initialTab="hydration" />} />
          <Route path="/fasting" element={<DashboardPage initialTab="fasting" />} />
          <Route path="/recipes" element={<DashboardPage initialTab="recipes" />} />
          <Route path="/history" element={<DashboardPage initialTab="history" />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </Suspense>

      {/* Show Global Footer on public pages */}
      {!isAppDashboard && (
        <Footer
          onGetStarted={() => navigate('/dashboard')}
          onOpenPolicy={setPolicyModal}
        />
      )}

      {/* Policy Modals */}
      {policyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-xl bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-gray-100 max-h-[85vh] overflow-y-auto">
            <button
              onClick={() => setPolicyModal(null)}
              className="absolute top-5 right-5 p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-4">
              <Shield className="w-5 h-5 text-brand-primary" />
              <h3 className="text-xl font-bold text-brand-forest capitalize">
                {policyModal === 'privacy' && 'Privacy Policy'}
                {policyModal === 'terms' && 'Terms and Conditions'}
                {policyModal === 'dietary' && 'Dietary & Medical Disclaimer'}
              </h3>
            </div>

            <div className="text-xs text-brand-secondaryText leading-relaxed space-y-3 pt-2 border-t border-gray-100">
              {policyModal === 'privacy' && (
                <>
                  <p>
                    <strong>Data Privacy at LensBite:</strong> We adhere to strict user data isolation. Your personal biometric records (weight, height, age, eating habits, photos) are encrypted and never sold to third-party ad networks.
                  </p>
                  <p>
                    All food photos submitted through the AI scanner are processed securely for neural feature extraction and archived strictly within your private session.
                  </p>
                </>
              )}
              {policyModal === 'terms' && (
                <>
                  <p>
                    <strong>Terms of Service:</strong> By accessing LensBite, you agree to utilize our nutritional software for lawful personal wellness tracking.
                  </p>
                  <p>
                    Automated scraping of nutritional algorithms or unauthorized load generation is strictly prohibited.
                  </p>
                </>
              )}
              {policyModal === 'dietary' && (
                <>
                  <p>
                    <strong>Medical Disclaimer:</strong> LensBite calculations are estimates derived from standard nutritional databases (USDA, OpenFoodFacts). They do not constitute certified clinical diagnosis, treatment, or dietary therapy.
                  </p>
                  <p>
                    Always consult your physician, registered dietitian, or medical specialist before undertaking radical caloric deficits or extended intermittent fasts.
                  </p>
                </>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-gray-100 text-right">
              <button
                onClick={() => setPolicyModal(null)}
                className="px-5 py-2.5 rounded-xl bg-brand-forest text-white text-xs font-bold hover:bg-brand-primary transition-colors"
              >
                Close Notice
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
