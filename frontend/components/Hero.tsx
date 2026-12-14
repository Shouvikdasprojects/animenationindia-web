'use client';

import Link from 'next/link';
import { useState, useEffect, useMemo, type CSSProperties } from 'react';
import { Play, Info, Film } from 'lucide-react';
import WatchlistDropdown from './WatchlistDropdown';
import TrailerModal from './TrailerModal';
import { sanitizeHTML } from '../lib/sanitize';
import { toEnglishTitle } from '../lib/titleCleaner';

interface HeroAnime {
  id: number;
  idMal: number | null;
  slug?: string;
  title: {
    english: string | null;
    romaji: string;
    native?: string | null;
  };
  coverImage?: {
    extraLarge?: string;
    large: string;
  };
  bannerImage: string | null;
  description: string | null;
  status: string | null;
  format: string | null;
  averageScore: number | null;
  seasonYear?: number | null;
  genres?: string[] | null;
  episodes?: number | null;
  trailer?: {
    id: string | null;
    site: string | null;
  } | null;
}

const SLIDE_DURATION_MS = 7000;

const EMBERS = [
  { left: '8%', size: 4, dur: '6.5s', delay: '0s', drift: '22px' },
  { left: '16%', size: 3, dur: '8.2s', delay: '1.4s', drift: '-14px' },
  { left: '26%', size: 5, dur: '7.1s', delay: '0.6s', drift: '18px' },
  { left: '37%', size: 3, dur: '9.0s', delay: '2.2s', drift: '-20px' },
  { left: '49%', size: 4, dur: '6.8s', delay: '0.3s', drift: '24px' },
  { left: '58%', size: 3, dur: '7.6s', delay: '3.1s', drift: '-16px' },
  { left: '67%', size: 5, dur: '8.5s', delay: '1.8s', drift: '12px' },
  { left: '76%', size: 4, dur: '6.2s', delay: '0.9s', drift: '-22px' },
  { left: '85%', size: 3, dur: '7.9s', delay: '2.6s', drift: '15px' },
  { left: '92%', size: 4, dur: '8.8s', delay: '1.1s', drift: '-18px' },
];

export default function Hero({ animeList }: { animeList: HeroAnime[] }) {
  const slides = useMemo(() => (Array.isArray(animeList) ? animeList.slice(0, 5) : []), [animeList]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [activeTrailer, setActiveTrailer] = useState<{ id: string; title: string } | null>(null);

  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [slides.length, paused]);

  if (slides.length === 0) return null;

  const current = slides[activeIndex] || slides[0];
  const rawTitle = current.title?.english || current.title?.romaji || 'Featured Anime';
  const title = toEnglishTitle(rawTitle) || rawTitle;
  const slugOrId = current.slug || current.idMal || current.id;
  const poster = current.coverImage?.extraLarge || current.coverImage?.large || '/ani-logo.png';
  const artwork = current.bannerImage || poster;

  const scoreVal =
    typeof current.averageScore === 'number' && current.averageScore > 0
      ? (current.averageScore > 10 ? current.averageScore / 10 : current.averageScore).toFixed(1)
      : null;
  const format = String(current.format || 'TV').toUpperCase();
  const isAiring = String(current.status || '').toUpperCase().includes('RELEAS') || String(current.status || '').toUpperCase().includes('AIRING');
  const year = current.seasonYear || null;
  const genresText = Array.isArray(current.genres) ? current.genres.slice(0, 3).join(' · ') : '';
  const synopsis = current.description
    ? sanitizeHTML(current.description).replace(/<[^>]*>?/gm, '').trim()
    : 'Explore episodes, ratings, voice cast, and full franchise chronology on Anime Nation India.';
  const trailerId = current.trailer?.id ? String(current.trailer.id).trim() : null;

  return (
    <section
      className="relative w-full bg-[#121114] text-[#f3ede3] pt-20 sm:pt-24 pb-6 overflow-hidden border-b border-[#f3e9d6]/10"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Ambient Floating Golden/Red Embers */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
        {EMBERS.map((e, i) => (
          <span
            key={i}
            className="hero-ember"
            style={
              {
                left: e.left,
                width: `${e.size}px`,
                height: `${e.size}px`,
                '--ember-dur': e.dur,
                '--ember-delay': e.delay,
                '--ember-drift': e.drift,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {/* Main Editorial Hero Split */}
      <div className="container mx-auto max-w-[1440px] px-4 sm:px-8 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-8 lg:gap-10 items-center min-h-[420px] sm:min-h-[460px]">
          {/* Left Column: Sharp Editorial Copy */}
          <div className="flex flex-col gap-4 order-2 lg:order-1">
            {/* Counter Eyebrow */}
            <div className="flex items-center gap-3">
              <span className="font-editorial text-3xl sm:text-4xl font-black text-[#d9a93f] leading-none tabular-nums">
                {String(activeIndex + 1).padStart(2, '0')}
              </span>
              <span className="text-xs font-bold text-[#8d857b]">
                / {String(slides.length).padStart(2, '0')}
              </span>
              <span className="w-px h-4 bg-[#f3e9d6]/20" />
              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#d9a93f]">
                FEATURED ANIME
              </span>
            </div>

            {/* Huge Crisp Title */}
            <h1 className="font-editorial text-3xl sm:text-5xl lg:text-[54px] font-black text-[#f3ede3] leading-[1.04] tracking-tight line-clamp-2">
              {title}
            </h1>

            {/* Hanko Score Stamp + Badges */}
            <div className="flex flex-wrap items-center gap-2.5">
              {scoreVal && (
                <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-[3px] bg-[#e8402a] text-white text-sm font-black -rotate-3 shadow-[0_6px_18px_-6px_rgba(232,64,42,0.85)]">
                  {scoreVal}
                </span>
              )}
              <span className="px-2 py-0.5 rounded-[3px] bg-[#19171b] border border-[#f3e9d6]/16 text-[11px] font-black uppercase tracking-wider text-[#f3ede3]">
                {format}
              </span>
              {isAiring && (
                <span className="px-2 py-0.5 rounded-[3px] bg-[#e8402a] text-white text-[11px] font-black uppercase tracking-wider">
                  AIRING
                </span>
              )}
              {year && (
                <span className="text-xs font-bold text-[#c6beb3]">{year}</span>
              )}
              {genresText && (
                <>
                  <span className="text-[#6f6860]">/</span>
                  <span className="text-xs font-medium text-[#a8a096]">{genresText}</span>
                </>
              )}
            </div>

            {/* Synopsis */}
            <p className="text-sm sm:text-[15px] leading-relaxed text-[#c6beb3] max-w-[560px] line-clamp-3">
              {synopsis}
            </p>

            {/* Sharp Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <Link
                href={`/watch/${slugOrId}?ep=1`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#e8402a] hover:bg-[#d23a24] text-white text-xs font-black uppercase tracking-[0.12em] transition-all active:scale-95 shadow-[0_10px_28px_-10px_rgba(232,64,42,0.85)]"
              >
                <Play size={14} className="fill-white" />
                Watch now
              </Link>

              <Link
                href={`/series/anime/${slugOrId}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] bg-[#19171b] hover:bg-[#232027] border border-[#f3e9d6]/18 text-[#f3ede3] text-xs font-bold transition-all active:scale-95"
              >
                <Info size={14} />
                Details
              </Link>

              {trailerId && (
                <button
                  type="button"
                  onClick={() => setActiveTrailer({ id: trailerId, title })}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] bg-[#19171b] hover:bg-[#232027] border border-[#f3e9d6]/18 text-[#d9a93f] text-xs font-bold transition-all active:scale-95 cursor-pointer"
                >
                  <Film size={14} />
                  Trailer
                </button>
              )}

              <WatchlistDropdown
                animeId={current.idMal || current.id}
                title={title}
                image={poster}
                type="Anime"
              />
            </div>
          </div>

          {/* Right Column: Sharp Artwork Frame + Vertical Red Ribbon */}
          <div className="relative order-1 lg:order-2 h-[240px] sm:h-[340px] lg:h-[420px] rounded-[8px] overflow-hidden border border-[#f3e9d6]/12 bg-[#19171b] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.95)]">
            <img
              key={String(slugOrId)}
              src={artwork}
              alt={title}
              className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#121114]/65 via-transparent to-transparent" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#121114]/60 via-transparent to-transparent" />

            {/* Vertical Red Ribbon */}
            <div className="hidden sm:flex pointer-events-none absolute top-4 right-4 bottom-4 w-8 bg-[#e8402a]/92 rounded-[2px] shadow-xl items-center justify-center overflow-hidden">
              <span
                className="text-[11px] font-black uppercase tracking-[0.22em] text-white whitespace-nowrap"
                style={{ writingMode: 'vertical-rl' }}
              >
                {title.slice(0, 26)}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom 5 Numbered Slide Tabs with Animated Red Progress Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-8 pt-4 border-t border-[#f3e9d6]/10">
          {slides.map((s, idx) => {
            const isActive = idx === activeIndex;
            const sTitle = toEnglishTitle(s.title?.english || s.title?.romaji || 'Anime') || 'Anime';
            return (
              <button
                key={`${s.slug || s.id}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="group relative flex flex-col items-start text-left pb-2.5 cursor-pointer"
              >
                {/* Animated Top Progress Line */}
                <span className="w-full h-[2px] bg-[#f3e9d6]/12 mb-2.5 overflow-hidden block">
                  {isActive && (
                    <span
                      key={`prog-${activeIndex}-${paused}`}
                      className="block w-full h-full bg-[#e8402a] origin-left"
                      style={{
                        animation: paused
                          ? 'none'
                          : `hero-progress ${SLIDE_DURATION_MS}ms linear forwards`,
                      }}
                    />
                  )}
                </span>
                <div className="flex items-baseline gap-2 w-full min-w-0">
                  <span
                    className={`text-[11px] font-black tabular-nums shrink-0 ${
                      isActive ? 'text-[#d9a93f]' : 'text-[#6f6860] group-hover:text-[#c6beb3]'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`text-xs font-bold truncate transition-colors ${
                      isActive ? 'text-[#f3ede3]' : 'text-[#8d857b] group-hover:text-[#f3ede3]'
                    }`}
                  >
                    {sTitle}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Trailer Modal */}
      {activeTrailer && (
        <TrailerModal
          isOpen={true}
          onClose={() => setActiveTrailer(null)}
          youtubeId={activeTrailer.id}
          title={activeTrailer.title}
        />
      )}
    </section>
  );
}
