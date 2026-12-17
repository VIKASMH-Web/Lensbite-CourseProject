import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const TOTAL_FRAMES = 288;
const PRELOAD_AHEAD = 14;
const PRELOAD_BEHIND = 6;

export default function FullScreenHeroScroll() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const heroCopyRef = useRef(null);
  const scrimRef = useRef(null);
  const endCtaRef = useRef(null);
  const navigate = useNavigate();

  const [isLoaded, setIsLoaded] = useState(false);

  // Engine state in mutable ref (zero React re-renders on scroll)
  const engineRef = useRef({
    bitmaps: new Map(), // frameIndex -> ImageBitmap
    loadingSet: new Set(),
    currentFrame: 1,
    progress: 0,
    targetProgress: 0,
    rafId: null,
    isMobile: false,
    dpr: 1.5,
  });

  // Native createImageBitmap decoding off-main-thread with native downsampling
  const loadFrameBitmap = useCallback((frameIdx) => {
    const engine = engineRef.current;
    if (engine.bitmaps.has(frameIdx) || engine.loadingSet.has(frameIdx)) return;

    engine.loadingSet.add(frameIdx);
    const pad = String(frameIdx).padStart(3, '0');
    const url = `/assets/sequences/ez4/ezgif-frame-${pad}.webp`;

    fetch(url)
      .then(res => res.blob())
      .then(blob => {
        const resizeW = engine.isMobile ? 960 : 1600;
        return window.createImageBitmap(blob, {
          resizeWidth: resizeW,
          resizeQuality: 'medium'
        });
      })
      .then(bitmap => {
        engine.bitmaps.set(frameIdx, bitmap);
        engine.loadingSet.delete(frameIdx);

        if (frameIdx === 1 || frameIdx === engine.currentFrame) {
          drawFrame(frameIdx);
        }
      })
      .catch(() => {
        engine.loadingSet.delete(frameIdx);
      });
  }, []);

  // Cover-fit canvas draw using pre-decoded ImageBitmap
  const drawFrame = useCallback((frameIndex) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const engine = engineRef.current;

    let bitmap = engine.bitmaps.get(frameIndex);
    if (!bitmap) {
      let offset = 1;
      while (offset <= 15) {
        if (engine.bitmaps.has(frameIndex - offset)) {
          bitmap = engine.bitmaps.get(frameIndex - offset);
          break;
        }
        if (engine.bitmaps.has(frameIndex + offset)) {
          bitmap = engine.bitmaps.get(frameIndex + offset);
          break;
        }
        offset++;
      }
      if (!bitmap) bitmap = engine.bitmaps.get(1);
    }

    if (!bitmap) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'medium';
    ctx.clearRect(0, 0, w, h);

    const imgAspect = bitmap.width / bitmap.height;
    const canvasAspect = w / h;
    let drawW, drawH, drawX, drawY;

    if (canvasAspect > imgAspect) {
      drawW = w;
      drawH = w / imgAspect;
      drawX = 0;
      drawY = (h - drawH) / 2;
    } else if (engine.isMobile) {
      // Mobile portrait: scale to fit screen width so the 16:9 plate, steam, and
      // lower-left baked typography (dish name, calories, description) remain
      // 100% visible, fully readable, and seamlessly blend into the forest background.
      drawW = w;
      drawH = w / imgAspect;
      drawX = 0;
      drawY = (h - drawH) / 2;
    } else {
      drawH = h;
      drawW = h * imgAspect;
      drawX = (w - drawW) / 2;
      drawY = 0;
    }

    ctx.drawImage(bitmap, drawX, drawY, drawW, drawH);
  }, []);

  // Sliding window memory management: prune distant frames
  const manageBuffer = useCallback((centerIdx) => {
    const engine = engineRef.current;
    const minKeep = Math.max(1, centerIdx - PRELOAD_BEHIND);
    const maxKeep = Math.min(TOTAL_FRAMES, centerIdx + PRELOAD_AHEAD);

    const step = engine.isMobile ? 2 : 1;
    for (let f = minKeep; f <= maxKeep; f += step) {
      if (!engine.bitmaps.has(f)) {
        loadFrameBitmap(f);
      }
    }

    for (const [fIdx, bitmap] of engine.bitmaps.entries()) {
      if (fIdx !== 1 && (fIdx < minKeep - 5 || fIdx > maxKeep + 8)) {
        bitmap.close();
        engine.bitmaps.delete(fIdx);
      }
    }
  }, [loadFrameBitmap]);

  // Main lifecycle setup
  useEffect(() => {
    const isMob = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, isMob ? 1.25 : 1.5);
    engineRef.current.isMobile = isMob;
    engineRef.current.dpr = dpr;

    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
    }

    // Read optional query param for instant frame inspection
    const searchParams = new URLSearchParams(window.location.search);
    const paramP = parseFloat(searchParams.get('p'));
    const startP = !isNaN(paramP) && paramP >= 0 && paramP <= 1 ? paramP : 0;
    engineRef.current.progress = startP;
    engineRef.current.targetProgress = startP;

    const initialFrame = Math.min(
      TOTAL_FRAMES,
      Math.max(1, Math.floor(startP * (TOTAL_FRAMES - 1)) + 1)
    );
    engineRef.current.currentFrame = initialFrame;

    // Load initial frame immediately
    loadFrameBitmap(initialFrame);
    if (initialFrame !== 1) loadFrameBitmap(1);
    setIsLoaded(true);
    manageBuffer(initialFrame);

    // Continuous RAF Render Loop for Butter-Smooth Scrubbing
    const loop = () => {
      const engine = engineRef.current;
      engine.rafId = requestAnimationFrame(loop);

      const currP = engine.progress;
      const targetP = engine.targetProgress;
      const smoothP = currP + (targetP - currP) * 0.12;
      engine.progress = smoothP;

      // FAST-FADE SCROLL CURVE:
      // Fades out immediately upon scrolling within ~10-12% scroll
      const heroOpacity = Math.max(0, 1 - Math.pow(Math.min(1, smoothP * 8), 1.2));
      const endCtaOpacity = smoothP >= 0.88 ? 1 : 0;

      if (heroCopyRef.current) {
        heroCopyRef.current.style.opacity = heroOpacity;
        heroCopyRef.current.style.transform = `translateY(-${Math.min(1, smoothP * 8) * 40}px)`;
        heroCopyRef.current.style.display = heroOpacity <= 0.01 ? 'none' : 'block';
      }

      if (scrimRef.current) {
        scrimRef.current.style.opacity = heroOpacity * 0.75;
      }

      if (endCtaRef.current) {
        endCtaRef.current.style.opacity = endCtaOpacity;
        endCtaRef.current.style.transform = endCtaOpacity ? 'translateY(0)' : 'translateY(12px)';
        endCtaRef.current.style.pointerEvents = endCtaOpacity ? 'auto' : 'none';
      }

      // Frame mapping
      let frame = Math.min(
        TOTAL_FRAMES,
        Math.max(1, Math.floor(smoothP * (TOTAL_FRAMES - 1)) + 1)
      );

      if (engine.isMobile) {
        frame = Math.round(frame / 2) * 2;
        frame = Math.max(1, Math.min(TOTAL_FRAMES, frame));
      }

      if (frame !== engine.currentFrame) {
        engine.currentFrame = frame;
        drawFrame(frame);
        manageBuffer(frame);
      }
    };

    loop();

    // Scroll listener (updates mutable target ref only, zero React setState)
    const handleScroll = () => {
      if (!containerRef.current) return;
      // If inspecting a specific frame via ?p=..., preserve it unless user actively scrolls
      if (!isNaN(paramP) && paramP > 0 && window.scrollY === 0) return;
      const rect = containerRef.current.getBoundingClientRect();
      const scrollable = containerRef.current.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const raw = Math.max(0, Math.min(1, -rect.top / scrollable));
      engineRef.current.targetProgress = raw;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // Resize listener
    const handleResize = () => {
      const c = canvasRef.current;
      if (!c) return;
      const mob = window.innerWidth < 768;
      const d = Math.min(window.devicePixelRatio || 1, mob ? 1.25 : 1.5);
      engineRef.current.isMobile = mob;
      engineRef.current.dpr = d;
      c.width = window.innerWidth * d;
      c.height = window.innerHeight * d;
      drawFrame(engineRef.current.currentFrame);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
      if (engineRef.current.rafId) {
        cancelAnimationFrame(engineRef.current.rafId);
      }
      for (const bitmap of engineRef.current.bitmaps.values()) {
        bitmap.close();
      }
      engineRef.current.bitmaps.clear();
    };
  }, [loadFrameBitmap, drawFrame, manageBuffer]);

  return (
    <div ref={containerRef} className="relative h-[500vh] w-full bg-brand-forest">
      
      {/* Sticky Full-Screen Viewport — 100vw x 100vh Edge-to-Edge */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between">
        
        {/* Full-Screen Edge-to-Edge Canvas (No boxes, no margins, no containers) */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full object-cover z-0"
        />

        {/* Subtle Atmospheric Gradient Scrim for Top Nav & Text Readability */}
        <div
          ref={scrimRef}
          className="absolute inset-0 bg-gradient-to-b from-brand-forest/75 via-transparent to-brand-forest/80 pointer-events-none z-10 transition-opacity duration-150"
          style={{ opacity: 0.75 }}
        />

        {/* MINIMAL BRANDED PRELOADER */}
        {!isLoaded && (
          <div className="fixed inset-0 z-50 bg-brand-forest flex flex-col items-center justify-center text-white transition-opacity duration-300">
            <div className="w-8 h-8 rounded-full border-2 border-brand-mint/30 border-t-brand-fresh animate-spin mb-3" />
            <span className="text-[11px] uppercase tracking-widest text-brand-mint font-semibold">
              LensBite
            </span>
          </div>
        )}

        {/* HERO SECTION TYPOGRAPHY & BUTTONS (Fades away almost immediately on scroll) */}
        <div
          ref={heroCopyRef}
          className="relative z-20 pt-28 sm:pt-40 px-4 sm:px-6 max-w-4xl mx-auto text-center pointer-events-none transition-all duration-150 w-full"
        >
          <h1 className="text-3xl sm:text-6xl md:text-7xl font-extrabold text-white tracking-[-0.03em] leading-[1.1] text-balance pointer-events-auto">
            Eat Smart.
            <span className="block text-brand-mint font-normal mt-1">
              Live Better.
            </span>
          </h1>

          <div className="mt-5 sm:mt-6 pointer-events-auto max-w-full px-2">
            <p className="text-xs sm:text-base text-brand-darkText font-medium max-w-full sm:max-w-[56ch] mx-auto leading-relaxed bg-brand-lightMint/95 px-4 sm:px-6 py-2.5 sm:py-3 rounded-2xl border border-white/80 shadow-md">
              Every meal has a story. Every ingredient has a purpose. Scroll down to explore authentic Indian dishes deconstructed layer by layer.
            </p>
          </div>

          <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pointer-events-auto px-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full sm:w-auto px-7 py-3.5 sm:px-8 sm:py-4 rounded-xl bg-brand-fresh hover:bg-brand-primary text-brand-forest hover:text-white font-bold text-xs sm:text-sm transition-all duration-200 shadow-md shadow-black/25 hover:-translate-y-0.5 flex items-center justify-center gap-2"
            >
              <span>Explore Health Suite</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <Link
              to="/how-it-works"
              className="w-full sm:w-auto px-6 py-3.5 sm:px-7 sm:py-4 rounded-xl bg-brand-forest/70 hover:bg-brand-forest border border-brand-mint/40 text-brand-mint font-semibold text-xs sm:text-sm transition-all duration-200 hover:-translate-y-0.5 text-center"
            >
              How It Works
            </Link>
          </div>
        </div>

        {/* Bottom-Right End-of-Story CTA (Appears only when sequence completes) */}
        <div className="absolute bottom-8 right-6 sm:right-10 z-20 pointer-events-none">
          <div
            ref={endCtaRef}
            className="transition-all duration-300 pointer-events-auto"
            style={{ opacity: 0, transform: 'translateY(12px)' }}
          >
            <Link
              to="/dashboard"
              className="px-6 py-3.5 rounded-full bg-brand-fresh hover:bg-white text-brand-forest font-bold text-xs tracking-wide shadow-xl shadow-black/40 flex items-center gap-2 transition-all hover:-translate-y-0.5 border border-white/20"
            >
              <span>Open Health Suite</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

      </div>

    </div>
  );
}
