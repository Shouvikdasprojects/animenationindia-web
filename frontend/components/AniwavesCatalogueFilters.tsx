'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Search, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useAniNexusGenres } from '@/lib/useAniNexusGenres';

interface AniwavesCatalogueFiltersProps {
  basePath: string;
  activeCat?: string;
  initialGenre?: string;
  initialQuery?: string;
  placeholder?: string;
}

export default function AniwavesCatalogueFilters({
  basePath,
  activeCat,
  initialGenre = '',
  initialQuery = '',
  placeholder = 'Search this catalogue...',
}: AniwavesCatalogueFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const genreGroups = useAniNexusGenres();
  const [genre, setGenre] = useState(initialGenre);
  const [query, setQuery] = useState(initialQuery);

  useEffect(() => {
    setGenre(initialGenre);
  }, [initialGenre]);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const targetBase = activeCat ? `${basePath}/${activeCat}` : pathname || `${basePath}/popular`;

  const applyFilters = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const params = new URLSearchParams();
    if (genre) params.set('genre', genre);
    if (query.trim()) params.set('q', query.trim());
    const qs = params.toString();
    router.push(qs ? `${targetBase}?${qs}` : targetBase);
  };

  const resetFilters = () => {
    setGenre('');
    setQuery('');
    router.push(targetBase);
  };

  return (
    <form
      onSubmit={applyFilters}
      className="rounded-2xl bg-[#19171b] border border-[#f3e9d6]/12 p-4 sm:p-5 flex flex-col md:flex-row items-stretch md:items-center gap-3 shadow-lg"
    >
      {/* Genre Select (15 Aniwaves Genres) */}
      <div className="flex items-center gap-2 min-w-[200px]">
        <SlidersHorizontal size={15} className="text-[#d9a93f] shrink-0" />
        <label htmlFor="aniwaves-genre-select" className="sr-only">
          Genre
        </label>
        <select
          id="aniwaves-genre-select"
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
          className="w-full rounded-xl bg-[#211e23] border border-[#f3e9d6]/12 px-3.5 py-2.5 text-xs font-bold text-[#f3ede3] focus:outline-none focus:border-[#d9a93f] cursor-pointer"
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

      {/* Catalogue Search Input */}
      <div className="relative flex-1">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a8a096] pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl bg-[#211e23] border border-[#f3e9d6]/12 pl-10 pr-4 py-2.5 text-xs sm:text-sm font-medium text-[#f3ede3] placeholder-[#a8a096] focus:outline-none focus:border-[#ff4dd2]"
        />
      </div>

      {/* Apply + Reset Buttons */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-[#e8402a] hover:bg-[#bf2f1c] text-white text-xs font-black uppercase tracking-wider transition-colors cursor-pointer"
        >
          Apply filters
        </button>
        {(genre || query) && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#211e23] hover:bg-[#2b272d] border border-[#f3e9d6]/12 text-xs font-bold text-[#d9d1c5] hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>
        )}
      </div>
    </form>
  );
}
