import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CompleteShelfLandingPage } from '@designcodeio/threeui';
import '@designcodeio/threeui/style.css';
import {
  BookOpen,
  ArrowRight,
  X,
  Sparkles,
  ChevronRight,
  CheckCircle2,
  Bookmark,
  Share2,
  ExternalLink,
  Flame,
  Wheat,
  ShieldCheck,
  Compass,
  Layers,
  HeartPulse
} from 'lucide-react';
import { LIBRARY_BOOKS } from '../data/libraryBooks';

export function Scene() {
  return (
    <div className="shader-frame w-full h-full relative">
      <CompleteShelfLandingPage
        headingFont="iowan-old-style"
        bodyFont="inter"
        headingWeight="400"
        bodyWeight="400"
        primaryColor="#4CAF70"
        headingSize={60}
        bodySize={12}
        headingLetterSpacing={-0.055}
      />
    </div>
  );
}

export default function LibraryPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedBook, setSelectedBook] = useState(null);
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);

  // Sync with ?book= query param
  useEffect(() => {
    const bookId = searchParams.get('book');
    if (bookId) {
      const found = LIBRARY_BOOKS.find(b => b.id === bookId);
      if (found) {
        setSelectedBook(found);
        setActiveChapterIndex(0);
      }
    }
  }, [searchParams]);

  // Listen to postMessage navigation & book inspection from ThreeUI iframe
  useEffect(() => {
    const handleMessage = (event) => {
      if (!event.data) return;
      
      if (event.data.type === 'LENSBITE_OPEN_BOOK') {
        const book = LIBRARY_BOOKS.find(b => b.id === event.data.bookId) || LIBRARY_BOOKS[event.data.bookIndex];
        if (book) {
          setSelectedBook(book);
          setActiveChapterIndex(0);
          setSearchParams({ book: book.id });
        }
      } else if (event.data.type === 'LENSBITE_NAVIGATE' && event.data.destination) {
        navigate(event.data.destination);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [navigate, setSearchParams]);

  const openBookModal = (book) => {
    setSelectedBook(book);
    setActiveChapterIndex(0);
    setSearchParams({ book: book.id });
  };

  const closeBookModal = () => {
    setSelectedBook(null);
    setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-[#0C1F15] text-white selection:bg-brand-mint selection:text-brand-forest">
      
      {/* 1. EDITORIAL HEADER SECTION */}
      <section className="pt-28 pb-8 px-6 sm:px-8 max-w-7xl mx-auto text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-primary/40 border border-brand-mint/30 text-brand-mint text-xs font-semibold uppercase tracking-wider">
          <BookOpen className="w-3.5 h-3.5 text-brand-fresh" />
          <span>LensBite Nutrition Library</span>
        </div>

        <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.12]">
          Every Meal Has a Story. <br />
          <span className="text-brand-mint font-normal italic font-serif">
            Every Volume Holds Wisdom.
          </span>
        </h1>

        <p className="text-base sm:text-lg text-brand-mint/80 max-w-2xl mx-auto font-normal leading-relaxed pt-1">
          Explore the seven foundational volumes of Indian nutritional science and mindful nourishment.
          Select any volume on the 3D shelf to pull it forward, examine its authored chapters, or inspect its verified field manual.
        </p>
      </section>

      {/* 2. THREEUI 3D BOOKSHELF VIEWPORT */}
      <section className="px-4 sm:px-8 max-w-[1400px] mx-auto pb-16">
        <div className="w-full h-[78vh] min-h-[620px] max-h-[880px] rounded-3xl overflow-hidden border border-brand-mint/20 shadow-2xl shadow-black/80 bg-[#080808] relative">
          <Scene />
        </div>
        <div className="mt-3 flex items-center justify-center gap-4 text-xs text-brand-mint/60 font-medium">
          <span>Drag shelf or wheel to browse</span>
          <span>·</span>
          <span>Click any book to pull forward</span>
          <span>·</span>
          <span>Click "Read Field Manual" for full educational guide</span>
        </div>
      </section>

      {/* 3. SEVEN VOLUMES DIRECT ACCESS CATALOG */}
      <section className="py-20 bg-[#091710] border-t border-brand-mint/10">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-fresh bg-brand-primary/30 px-3 py-1 rounded-full border border-brand-fresh/20">
                The Complete Field Collection
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight mt-3">
                Seven Disciplines of Indian Nutrition
              </h2>
            </div>
            <p className="text-sm text-brand-mint/70 max-w-md leading-relaxed">
              Authored strictly from peer-reviewed nutritional science and traditional Indian culinary wisdom. Click any volume to open its complete educational monograph.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {LIBRARY_BOOKS.map((book) => {
              return (
                <div
                  key={book.id}
                  onClick={() => openBookModal(book)}
                  className="flex flex-col justify-between p-6 rounded-2xl bg-brand-primary/15 border border-brand-mint/15 hover:border-brand-fresh/45 hover:bg-brand-primary/25 transition-all duration-300 hover:-translate-y-1 group cursor-pointer"
                >
                  <div>
                    {/* Header: Roman Numeral & Accent Pill */}
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-mono tracking-widest text-brand-fresh font-bold">
                        VOL. {book.volume}
                      </span>
                      <span
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider"
                        style={{ backgroundColor: `${book.accentColor}25`, color: book.accentColor }}
                      >
                        Field Guide
                      </span>
                    </div>

                    {/* Book Thumbnail Preview */}
                    <div className="w-full h-44 rounded-xl overflow-hidden mb-4 border border-white/10 relative group-hover:border-brand-fresh/30 transition-colors bg-[#0D1812]">
                      <img
                        src={book.coverImage}
                        alt={book.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <div className="absolute bottom-2 left-3 right-3">
                        <span className="text-[11px] font-serif text-white/90 line-clamp-1">
                          {book.subtitle}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-white tracking-tight leading-snug mb-1.5 group-hover:text-brand-mint transition-colors">
                      {book.title.replace('\n', ' ')}
                    </h3>

                    <p className="text-xs text-brand-mint/75 line-clamp-2 leading-relaxed">
                      {book.description}
                    </p>
                  </div>

                  <div className="pt-5 mt-5 border-t border-brand-mint/10 flex items-center justify-between">
                    <span className="text-[11px] text-brand-mint/60">
                      {book.chapters.length} Chapters
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-fresh group-hover:translate-x-0.5 transition-transform">
                      <span>Read Field Manual</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. EXPANSIVE EDUCATIONAL MODAL / FIELD MANUAL READER */}
      {selectedBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-4xl bg-[#0E2419] border border-brand-mint/30 rounded-3xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden text-white">
            
            {/* Modal Top Bar */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-brand-mint/15 bg-[#091910]">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-mono tracking-widest text-brand-fresh font-bold uppercase">
                  Volume {selectedBook.volume}
                </span>
                <span className="text-white/40">/</span>
                <span className="text-xs font-medium text-brand-mint">
                  {selectedBook.subtitle}
                </span>
              </div>
              <button
                onClick={closeBookModal}
                className="p-1.5 rounded-xl text-brand-mint/70 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Close field manual"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content Scroll Area */}
            <div className="overflow-y-auto p-6 sm:p-8 space-y-8">
              
              {/* Hero Banner with Cover Image and Monograph Intro */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-4 flex justify-center">
                  <div className="w-56 rounded-2xl overflow-hidden shadow-2xl border-2 border-brand-mint/20 relative group">
                    <img
                      src={selectedBook.coverImage}
                      alt={selectedBook.title}
                      className="w-full h-auto object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
                  </div>
                </div>

                <div className="md:col-span-8 space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-fresh/20 text-brand-fresh text-xs font-semibold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Verified Nutritional Monograph</span>
                  </div>

                  <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                    {selectedBook.title.replace('\n', ' ')}
                  </h2>

                  <p className="text-sm sm:text-base text-brand-mint/85 leading-relaxed font-normal">
                    {selectedBook.description}
                  </p>

                  <div className="p-4 rounded-xl bg-black/30 border border-brand-mint/20 text-xs sm:text-sm text-brand-mint/90 leading-relaxed italic">
                    <strong className="text-brand-fresh not-italic block mb-1">Key Nutritional Insight:</strong>
                    "{selectedBook.keyInsight}"
                  </div>
                </div>
              </div>

              {/* Chapters & Field Guide Syllabus */}
              <div className="space-y-4 pt-4 border-t border-brand-mint/15">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                    <Bookmark className="w-4 h-4 text-brand-fresh" />
                    <span>Authored Chapters</span>
                  </h3>
                  <span className="text-xs text-brand-mint/60">
                    4 Core Sections
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedBook.chapters.map((chap, idx) => {
                    const isActive = activeChapterIndex === idx;
                    return (
                      <div
                        key={chap.title}
                        onClick={() => setActiveChapterIndex(idx)}
                        className={`p-4 rounded-xl border transition-all cursor-pointer ${
                          isActive
                            ? 'bg-brand-primary/40 border-brand-fresh text-white shadow-lg'
                            : 'bg-black/20 border-brand-mint/15 hover:border-brand-mint/35 text-brand-mint/80'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-mono font-bold tracking-wider text-brand-fresh">
                            CHAPTER 0{idx + 1}
                          </span>
                          <CheckCircle2 className={`w-4 h-4 ${isActive ? 'text-brand-fresh' : 'text-white/20'}`} />
                        </div>
                        <h4 className="text-sm font-bold text-white mb-2">
                          {chap.title}
                        </h4>
                        <ul className="text-xs space-y-1 text-brand-mint/75">
                          {chap.items.map((item) => (
                            <li key={item} className="flex items-center gap-1.5">
                              <span className="w-1 h-1 rounded-full bg-brand-fresh" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-brand-mint/15 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-brand-mint/60 max-w-sm">
                  This educational volume is integrated directly into the LensBite computational engine.
                </p>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      closeBookModal();
                      navigate('/dashboard');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-brand-fresh text-brand-forest font-bold text-xs hover:bg-white transition-colors flex items-center gap-1.5 shadow-lg"
                  >
                    <span>Launch Nutritional Suite</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={closeBookModal}
                    className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium text-xs transition-colors"
                  >
                    Close Monograph
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
