import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Leaf, ArrowRight, Menu, X, LayoutDashboard } from 'lucide-react';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/features', label: 'Features' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/technology', label: 'Technology' },
  { to: '/library', label: 'Nutrition Library' },
];

/**
 * Navigation 12 — React Bits Pro Glass Pill Nav with Sliding Indicator
 * Refined with Impeccable craft standards & LensBite wellness tokens.
 */
export default function Navigation12() {
  const location = useLocation();
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [indicatorStyle, setIndicatorStyle] = useState({
    left: 0,
    width: 0,
    height: 0,
    top: 0,
    opacity: 0,
  });

  const linksContainerRef = useRef(null);
  const itemRefs = useRef([]);

  // Active index based on route
  const activeIndex = NAV_LINKS.findIndex(item => item.to === location.pathname);

  // Position indicator over target item (either hovered or active)
  const updateIndicator = useCallback((index) => {
    if (index === null || index === -1) {
      if (activeIndex !== -1 && itemRefs.current[activeIndex]) {
        const el = itemRefs.current[activeIndex];
        setIndicatorStyle({
          left: el.offsetLeft,
          width: el.offsetWidth,
          top: el.offsetTop,
          height: el.offsetHeight,
          opacity: 1,
        });
      } else {
        setIndicatorStyle(prev => ({ ...prev, opacity: 0 }));
      }
      return;
    }

    const el = itemRefs.current[index];
    if (el) {
      setIndicatorStyle({
        left: el.offsetLeft,
        width: el.offsetWidth,
        top: el.offsetTop,
        height: el.offsetHeight,
        opacity: 1,
      });
    }
  }, [activeIndex]);

  // Recalculate on route change or resize
  useEffect(() => {
    updateIndicator(hoveredIndex !== null ? hoveredIndex : activeIndex);
  }, [location.pathname, hoveredIndex, activeIndex, updateIndicator]);

  useEffect(() => {
    const handleResize = () => updateIndicator(activeIndex);
    window.addEventListener('resize', handleResize);
    // Initial delay measurement for font/layout readiness
    const t = setTimeout(() => updateIndicator(activeIndex), 80);
    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(t);
    };
  }, [activeIndex, updateIndicator]);

  return (
    <header className="fixed top-4 inset-x-0 z-50 flex flex-col items-center px-4 pointer-events-none">
      
      {/* Floating Solid Pill Container — No glassmorphism, zero backdrop-filter */}
      <div className="pointer-events-auto max-w-5xl w-full mx-auto flex items-center justify-between rounded-full px-3 py-2 sm:px-4 sm:py-2.5 shadow-md border border-brand-forest/15 bg-white transition-all duration-300">
        
        {/* Brand Mark */}
        <Link
          to="/"
          className="flex items-center gap-2.5 pl-1.5 pr-2 py-1 group select-none"
        >
          <div className="w-8 h-8 rounded-full bg-brand-forest flex items-center justify-center text-white shadow-sm group-hover:bg-brand-primary transition-colors">
            <Leaf className="w-4 h-4 text-brand-mint" />
          </div>
          <span className="text-base font-extrabold tracking-tight text-brand-forest">
            LensBite
          </span>
        </Link>

        {/* Center Desktop Navigation Pill with Smooth Sliding Indicator */}
        <nav
          ref={linksContainerRef}
          onMouseLeave={() => setHoveredIndex(null)}
          className="relative hidden md:flex items-center bg-brand-forest/5 p-1 rounded-full border border-brand-forest/10"
        >
          {/* Animated Sliding Pill Indicator */}
          <div
            className="absolute rounded-full bg-brand-forest transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-sm pointer-events-none"
            style={{
              left: `${indicatorStyle.left}px`,
              top: `${indicatorStyle.top}px`,
              width: `${indicatorStyle.width}px`,
              height: `${indicatorStyle.height}px`,
              opacity: indicatorStyle.opacity,
            }}
          />

          {/* Navigation Links */}
          {NAV_LINKS.map((link, idx) => {
            const isCurrent = location.pathname === link.to;
            const isHovered = hoveredIndex === idx;
            const isIndicatorOverThis = hoveredIndex !== null ? isHovered : isCurrent;

            return (
              <Link
                key={link.to}
                to={link.to}
                ref={el => (itemRefs.current[idx] = el)}
                onMouseEnter={() => setHoveredIndex(idx)}
                className={`relative z-10 px-3.5 py-1.5 text-xs font-semibold rounded-full transition-colors duration-200 select-none ${
                  isIndicatorOverThis
                    ? 'text-white'
                    : 'text-brand-darkText hover:text-brand-forest'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Action Button: Direct App Launch */}
        <div className="hidden sm:flex items-center gap-2">
          <Link
            to="/dashboard"
            className="px-4 py-2 rounded-full bg-brand-fresh hover:bg-brand-primary text-brand-forest hover:text-white font-bold text-xs transition-all duration-200 shadow-sm flex items-center gap-1.5 hover:-translate-y-0.5"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Open App</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-full hover:bg-brand-forest/10 text-brand-forest transition-colors"
          aria-label="Toggle Navigation"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

      </div>

      {/* Mobile Drawer Dropdown */}
      {mobileMenuOpen && (
        <div className="pointer-events-auto w-full max-w-sm mt-2 p-3 rounded-2xl border border-brand-forest/15 bg-white shadow-xl md:hidden flex flex-col gap-1.5">
          {NAV_LINKS.map(link => {
            const isCurrent = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-4 py-2.5 rounded-2xl text-xs font-semibold transition-colors flex items-center justify-between ${
                  isCurrent
                    ? 'bg-brand-forest text-white shadow-sm font-bold'
                    : 'text-brand-darkText hover:bg-brand-forest/5'
                }`}
              >
                <span>{link.label}</span>
                {isCurrent && <span className="w-1.5 h-1.5 rounded-full bg-brand-fresh" />}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-gray-100 mt-1">
            <Link
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-2.5 rounded-2xl bg-brand-fresh hover:bg-brand-primary text-brand-forest hover:text-white text-center font-bold text-xs shadow-sm flex items-center justify-center gap-2"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Open App</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

    </header>
  );
}

