'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, RotateCcw, SlidersHorizontal, Film, LayoutGrid } from 'lucide-react';
import { ANIME_FORMATS } from '@/lib/anime-categories';
import { useAniNexusGenres } from '@/lib/useAniNexusGenres';

interface AnimeCategoryFiltersProps {
  activeCat: string;
  initialGenre?: string;
  initialFormat?: string;
  initialQuery?: string;
}

export default function AnimeCategoryFilters({
  activeCat,
  initialGenre = '',
  initialFormat = '',
  initialQuery = '',
}: AnimeCategoryFiltersProps) {
  const router = useRouter();
  const genreGroups = useAniNexusGenres();
  const [genre, setGenre] = useState(initialGenre);
  const [format, setFormat] = useState(initialFormat);
  const [query, setQuery] = useState(initialQuery);

  useEffect(() => { setGenre(initialGenre); }, [initialGenre]);
  useEffect(() => { setFormat(initialFormat); }, [initialFormat]);
  useEffect(() => { setQuery(initialQuery); }, [initialQuery]);

  const targetBase = `/anime/${activeCat}`;

  const applyFilters = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const params = new URLSearchParams();
    if (genre) params.set('genre', genre);
    if (format) params.set('format', format);
    if (query.trim()) params.set('q', query.trim());
    const qs = params.toString();
    router.push(qs ? `${targetBase}?${qs}` : targetBase);
  };

  const resetFilters = () => {
    setGenre('');
    setFormat('');
    setQuery('');
    router.push(targetBase);
  };

  return (
    <form
      onSubmit={applyFilters}
      className="rounded-2xl bg-[#19171b] border border-[#f3e9d6]/12 p-4 sm:p-5 flex flex-col lg:flex-row items-stretch lg:items-center gap-3 shadow-lg"
    >
      {/* Genre Select */}
      <div className="flex items-center gap-2 min-w-[180px]">
        <SlidersHorizontal size={15} className="text-[#d9a93f] shrink-0" />
        <select
          aria-label="Genre"
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
          className="w-full rounded-xl bg-[#211e23] border border-[#f3e9d6]/12 px-3 py-2.5 text-xs font-bold text-[#f3ede3] focus:outline-none focus:border-[#d9a93f] cursor-pointer"
        >
          <option value="">All Genres ({genreGroups.total})</option>
          <optgroup label={`Core Genres (${genreGroups.coreGenres.length})`}>
            {genreGroups.coreGenres.map((g) => (
              <option key={`g-${g}`} value={g}>{g}</option>
            ))}
          </optgroup>
          {genreGroups.themes.length > 0 && (
            <optgroup label={`Themes (${genreGroups.themes.length})`}>
              {genreGroups.themes.map((g) => (
                <option key={`t-${g}`} value={g}>{g}</option>
              ))}
            </optgroup>
          )}
          {genreGroups.demographics.length > 0 && (
            <optgroup label={`Demographics (${genreGroups.demographics.length})`}>
              {genreGroups.demographics.map((g) => (
                <option key={`d-${g}`} value={g}>{g}</option>
              ))}
            </optgroup>
          )}
        </select>
      </div>

      {/* Format Select */}
      <div className="flex items-center gap-2 min-w-[160px]">
        <Film size={15} className="text-[#d9a93f] shrink-0" />
        <select
          aria-label="Format"
          value={format}
          onChange={(e) => setFormat(e.target.value)}
          className="w-full rounded-xl bg-[#211e23] border border-[#f3e9d6]/12 px-3 py-2.5 text-xs font-bold text-[#f3ede3] focus:outline-none focus:border-[#d9a93f] cursor-pointer"
        >
          <option value="">All Formats</option>
          {ANIME_FORMATS.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
      </div>

      {/* Search */}
      <div className="relative flex-1">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a8a096] pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Find anime (e.g. Frieren, One Piece, Dandadan)..."
          className="w-full rounded-xl bg-[#211e23] border border-[#f3e9d6]/12 pl-10 pr-4 py-2.5 text-xs sm:text-sm font-medium text-[#f3ede3] placeholder-[#a8a096] focus:outline-none focus:border-[#d9a93f]"
        />
      </div>

      {/* Apply + Reset */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-[#e8402a] hover:bg-[#bf2f1c] text-white text-xs font-black uppercase tracking-wider transition-colors cursor-pointer"
        >
          Apply filters
        </button>
        {(genre || format || query) && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#211e23] hover:bg-[#2b272d] border border-[#f3e9d6]/12 text-xs font-bold text-[#d9d1c5] hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>
        )}
        <Link
          href="/genres"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#121114] hover:bg-[#232027] border border-[#d9a93f]/40 text-[#d9a93f] text-xs font-bold transition-colors whitespace-nowrap"
          title="Browse all 75+ official genres, themes & demographics"
        >
          <LayoutGrid size={13} />
          <span>All Genres</span>
        </Link>
      </div>
    </form>
  );
}
