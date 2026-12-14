'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Check, BookOpen } from 'lucide-react';

export interface AniwavesCardItem {
  id: string | number;
  slug: string;
  title: string;
  poster: string;
  score: string | null;
  format: string;
  status: string;
  year: number | string | null;
  genres: string[];
  description: string;
  href: string;
}

interface AniwavesReadingCardProps {
  item: AniwavesCardItem;
  featured?: boolean;
  priority?: boolean;
}

export default function AniwavesReadingCard({
  item,
  featured = false,
  priority = false,
}: AniwavesReadingCardProps) {
  const [saved, setSaved] = useState(false);
  const storageKey = `ani_read_list_${item.slug || item.id}`;

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem('ani_reading_watchlist') || '[]');
      setSaved(Array.isArray(raw) && raw.some((x: any) => x.slug === item.slug));
    } catch {}
  }, [item.slug, storageKey]);

  const toggleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const raw = JSON.parse(localStorage.getItem('ani_reading_watchlist') || '[]');
      const list = Array.isArray(raw) ? raw : [];
      const exists = list.some((x: any) => x.slug === item.slug);
      const next = exists
        ? list.filter((x: any) => x.slug !== item.slug)
        : [
            {
              slug: item.slug,
              id: item.id,
              title: item.title,
              poster: item.poster,
              format: item.format,
              href: item.href,
            },
            ...list,
          ];
      localStorage.setItem('ani_reading_watchlist', JSON.stringify(next));
      setSaved(!exists);
    } catch {}
  };

  const isReleasing = String(item.status || '').toUpperCase() === 'RELEASING';
  const genresText = item.genres.slice(0, 2).join(', ');

  return (
    <div
      className={`aniwaves-card group relative flex flex-col ${
        featured ? 'col-span-2 row-span-2' : ''
      }`}
    >
      <Link href={item.href} className="flex flex-col gap-2.5 flex-1">
        {/* 2:3 Poster Frame */}
        <div
          className="relative aspect-[2/3] w-full rounded-[6px] overflow-hidden bg-[#211e23] border border-white/[0.08] group-hover:border-[#d9a93f]/60 group-hover:shadow-[0_0_0_1px_rgba(217,169,63,0.45),0_18px_40px_-18px_rgba(0,0,0,0.92)] transition-all duration-300"
        >
          <img
            src={item.poster}
            alt={item.title}
            loading={priority ? 'eager' : 'lazy'}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Top-Left Format + Airing/Releasing Badges */}
          <div className="absolute top-2 left-2 z-10 flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded-[2px] bg-[#121114]/85 backdrop-blur-md text-[#f3ede3] text-[10px] font-bold uppercase tracking-wider">
              {item.format}
            </span>
            {isReleasing && (
              <span className="px-2 py-0.5 rounded-[2px] bg-[#d23a24] text-white text-[10px] font-extrabold uppercase tracking-wider">
                RELEASING
              </span>
            )}
          </div>

          {/* Bottom-Right Hanko Score Stamp */}
          {item.score && (
            <span
              className={`hanko-stamp absolute bottom-2 right-2 z-10 group-hover:opacity-0 transition-opacity duration-200 ${
                featured ? '!w-[52px] !h-[52px] !text-[17px]' : ''
              }`}
            >
              {item.score}
            </span>
          )}

          {/* Clip-Path Synopsis Reveal Overlay */}
          <div className="card-reveal absolute inset-0 z-20 bg-[#121114]/92 backdrop-blur-md p-3.5 sm:p-4 flex flex-col justify-between">
            <div className="w-10 h-10 rounded-full bg-[#e8402a] text-white flex items-center justify-center shadow-lg">
              <BookOpen size={17} />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#d9a93f]">
                <span>{item.genres.slice(0, 3).join(' · ') || item.format}</span>
                {item.year && <span>{item.year}</span>}
              </div>
              <p
                className={`text-[#f3ede3]/90 leading-relaxed ${
                  featured ? 'text-sm line-clamp-5' : 'text-[11px] line-clamp-3'
                }`}
              >
                {item.description}
              </p>
            </div>
          </div>
        </div>

        {/* Title (Editorial Serif) + Genres/Year Row */}
        <div className="flex flex-col gap-1">
          <h3
            className={`font-editorial font-extrabold text-[#f3ede3] group-hover:text-[#ff4dd2] transition-colors line-clamp-2 leading-snug ${
              featured ? 'text-xl sm:text-[24px]' : 'text-[15px]'
            }`}
          >
            {item.title}
          </h3>
          <p className="text-[12px] text-[#a8a096] flex items-center justify-between gap-2">
            <span className="truncate">{genresText || item.status}</span>
            {item.year && <span className="shrink-0 ml-auto">{item.year}</span>}
          </p>
        </div>
      </Link>

      {/* Top-Right "+ My List" Circular Icon Button (34x34px) */}
      <button
        type="button"
        onClick={toggleSave}
        aria-pressed={saved}
        title={saved ? 'Remove from My List' : `Add ${item.title} to My List`}
        className={`absolute top-2 right-2 z-30 w-[34px] h-[34px] rounded-full flex items-center justify-center border transition-all duration-200 cursor-pointer ${
          saved
            ? 'opacity-100 bg-[#e8402a] border-[#e8402a] text-white shadow-lg'
            : 'opacity-0 group-hover:opacity-100 focus:opacity-100 bg-[#121114]/80 hover:bg-[#ff4dd2] border-white/25 text-white hover:text-black backdrop-blur-md'
        }`}
      >
        {saved ? <Check size={15} strokeWidth={3} /> : <Plus size={16} strokeWidth={2.5} />}
      </button>
    </div>
  );
}
