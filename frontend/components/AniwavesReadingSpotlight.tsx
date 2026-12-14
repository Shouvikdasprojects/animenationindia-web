'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { BookOpen, Info, ArrowRight } from 'lucide-react';

interface SpotlightItem {
  id: string | number;
  slug: string;
  title: string;
  poster: string;
  banner: string;
  score: string | null;
  format: string;
  status: string;
  year: number | string | null;
  chapters: number | null;
  genres: string[];
  description: string;
  href: string;
}

interface AniwavesReadingSpotlightProps {
  items: SpotlightItem[];
  mediumLabel: string;
}

export default function AniwavesReadingSpotlight({
  items,
  mediumLabel,
}: AniwavesReadingSpotlightProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const slides = items.slice(0, 5);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % slides.length);
    }, 8500);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (slides.length === 0) return null;
  const current = slides[activeIdx] || slides[0];

  return (
    <section
      aria-label="Featured titles"
      className="relative w-full min-h-[540px] lg:min-h-[600px] overflow-hidden border-b border-[#f3e9d6]/12 bg-[#121114] flex flex-col justify-between"
    >
      {/* Background Banner with Ken Burns & Torn-Edge Tint */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <img
          key={current.slug}
          src={current.banner || current.poster}
          alt={current.title}
          className="landing-bg-settle w-full h-full object-cover object-center opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#121114] via-[#121114]/88 to-[#121114]/50" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#121114] via-transparent to-[#121114]/60" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(55% 65% at 15% 45%, rgba(255, 77, 210, 0.14), transparent 70%)',
          }}
        />
      </div>

      {/* Foreground 2-Column Split */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 pt-10 pb-6 grid grid-cols-1 lg:grid-cols-[1fr_270px] gap-8 items-center flex-1">
        {/* Left Content */}
        <div className="flex flex-col gap-4 max-w-2xl">
          <div className="flex items-center gap-2.5 text-[11px] font-black uppercase tracking-[0.2em] text-[#d9a93f]">
            <span>
              {String(activeIdx + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
            </span>
            <span className="text-white/30">|</span>
            <span>FEATURED {mediumLabel.toUpperCase()}</span>
          </div>

          <h2 className="font-editorial text-3xl sm:text-5xl font-black tracking-tight text-[#f3ede3] leading-[1.08] line-clamp-2">
            {current.title}
          </h2>

          {/* Meta Row with Hanko Stamp */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold">
            {current.score && <span className="hanko-stamp">{current.score}</span>}
            <span className="px-2.5 py-1 rounded bg-[#211e23] border border-[#f3e9d6]/15 text-[#f3ede3] uppercase text-[11px]">
              {current.format}
            </span>
            <span className="px-2.5 py-1 rounded bg-[#e8402a] text-white uppercase text-[11px] font-black">
              {current.status}
            </span>
            {current.year && <span className="text-[#d9d1c5]">{current.year}</span>}
            {current.chapters && (
              <span className="text-[#a8a096]">· {current.chapters} Chapters</span>
            )}
            {current.genres.length > 0 && (
              <span className="text-[#a8a096] hidden sm:inline">
                · {current.genres.slice(0, 3).join(' ／ ')}
              </span>
            )}
          </div>

          <p className="text-sm text-[#d9d1c5]/85 line-clamp-3 leading-relaxed">
            {current.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={current.href}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#e8402a] hover:bg-[#bf2f1c] text-white text-xs font-black uppercase tracking-wider shadow-[0_10px_28px_rgba(232,64,42,0.38)] transition-all"
            >
              <BookOpen size={15} />
              <span>View Details</span>
            </Link>
            <Link
              href={current.href}
              className="glass-btn-pink inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold text-[#f3ede3]"
            >
              <Info size={14} className="text-[#ff4dd2]" />
              <span>Where to Read</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>

        {/* Right 2:3 Spotlight Poster */}
        <Link
          href={current.href}
          className="hidden lg:block group relative aspect-[2/3] w-full rounded-2xl overflow-hidden border border-[#f3e9d6]/20 shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
        >
          <img
            src={current.poster}
            alt={current.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {current.score && (
            <span className="hanko-stamp absolute bottom-3 right-3">{current.score}</span>
          )}
        </Link>
      </div>

      {/* Bottom 5-Tab Switcher (Aniwaves Hero Progress Tabs) */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 pb-5">
        <div role="tablist" aria-label="Choose featured title" className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {slides.map((s, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={s.slug || idx}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveIdx(idx)}
                className={`relative text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer overflow-hidden ${
                  isActive
                    ? 'bg-[#211e23]/95 border-[#ff4dd2]/50 text-white'
                    : 'bg-[#19171b]/75 border-[#f3e9d6]/10 text-[#a8a096] hover:text-white hover:bg-[#211e23]/70'
                }`}
              >
                {isActive && (
                  <span
                    className="absolute top-0 left-0 right-0 h-[2px] bg-[#e8402a] origin-left"
                    style={{ animation: 'hero-progress 8.5s linear forwards' }}
                  />
                )}
                <div className="flex items-center gap-2 text-xs font-bold truncate">
                  <span className={isActive ? 'text-[#d9a93f]' : 'text-[#a8a096]/60'}>
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="truncate">{s.title}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
