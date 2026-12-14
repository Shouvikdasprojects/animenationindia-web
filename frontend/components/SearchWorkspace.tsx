'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  Search,
  X,
  SlidersHorizontal,
  Star,
  Tv,
  BookOpen,
  Users,
  Building2,
  Newspaper,
  Bookmark,
  Check,
  Sparkles,
  Loader2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { useWatchlist } from '@/context/WatchlistContext';

export interface SearchWorkspaceProps {
  initialQuery?: string;
  initialTab?: string;
  initialGenre?: string;
  initialFormat?: string;
  initialStatus?: string;
  initialYear?: string;
  initialSort?: string;
  initialPage?: number;
}

const TABS = [
  { id: 'anime', label: 'Anime', icon: Tv },
  { id: 'manga', label: 'Manga & Novels', icon: BookOpen },
  { id: 'characters', label: 'Characters', icon: Users },
  { id: 'studios', label: 'Studios', icon: Building2 },
  { id: 'news', label: 'News & Articles', icon: Newspaper },
] as const;

const FORMATS = ['', 'TV', 'MOVIE', 'OVA', 'ONA', 'SPECIAL'];
const STATUSES = [
  { label: 'All Status', value: '' },
  { label: 'Airing', value: 'RELEASING' },
  { label: 'Finished', value: 'FINISHED' },
  { label: 'Upcoming', value: 'NOT_YET_RELEASED' },
];
const GENRES = [
  'Action',
  'Adventure',
  'Comedy',
  'Drama',
  'Fantasy',
  'Horror',
  'Mystery',
  'Romance',
  'Sci-Fi',
  'Slice of Life',
  'Sports',
  'Supernatural',
  'Thriller',
  'Mecha',
  'Psychological',
  'Isekai',
];
const QUICK_TAGS = ['Frieren', 'One Piece', 'Solo Leveling', 'Demon Slayer', 'Attack on Titan', 'Jujutsu Kaisen', 'Naruto', 'Bleach'];
const CUR_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: CUR_YEAR - 1994 }, (_, i) => String(CUR_YEAR - i));

type TabId = (typeof TABS)[number]['id'];

function safeTitle(raw: any): string {
  if (typeof raw === 'string') return raw;
  if (raw && typeof raw === 'object') return String(raw.english || raw.romaji || raw.native || 'Untitled');
  return 'Untitled';
}

export default function SearchWorkspace({
  initialQuery = '',
  initialTab = 'anime',
  initialGenre = '',
  initialFormat = '',
  initialStatus = '',
  initialYear = '',
  initialSort = 'POPULARITY_DESC',
  initialPage = 1,
}: SearchWorkspaceProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isInWatchlist, addToWatchlist, removeFromWatchlist } = useWatchlist();

  const validTab = TABS.some((t) => t.id === initialTab) ? (initialTab as TabId) : 'anime';
  const [tab, setTab] = useState<TabId>(validTab);
  const [q, setQ] = useState(initialQuery);
  const [genre, setGenre] = useState(initialGenre);
  const [format, setFormat] = useState(initialFormat);
  const [status, setStatus] = useState(initialStatus);
  const [year, setYear] = useState(initialYear);
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(Math.max(1, Number.isFinite(initialPage) ? initialPage : 1));
  const [filtersOpen, setFiltersOpen] = useState(true);

  const [animeItems, setAnimeItems] = useState<any[]>([]);
  const [mangaItems, setMangaItems] = useState<any[]>([]);
  const [unified, setUnified] = useState<{ characters: any[]; studios: any[]; news: any[] }>({
    characters: [],
    studios: [],
    news: [],
  });
  const [hasNextPage, setHasNextPage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recentQueries, setRecentQueries] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('ani_recent_searches') || '[]');
      if (Array.isArray(saved)) setRecentQueries(saved.slice(0, 6));
    } catch {}
  }, []);

  const saveRecent = useCallback((term: string) => {
    const clean = term.trim();
    if (clean.length < 2) return;
    setRecentQueries((prev) => {
      const next = [clean, ...prev.filter((x) => x.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
      try {
        localStorage.setItem('ani_recent_searches', JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  // Sync URL query params cleanly
  useEffect(() => {
    const p = new URLSearchParams();
    if (q.trim()) p.set('q', q.trim());
    if (tab !== 'anime') p.set('tab', tab);
    if (genre) p.set('genres', genre);
    if (format) p.set('format', format);
    if (status) p.set('status', status);
    if (year) p.set('year', year);
    if (sort && sort !== 'POPULARITY_DESC') p.set('sort', sort);
    if (page > 1) p.set('page', String(page));
    const qs = p.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [q, tab, genre, format, status, year, sort, page, pathname, router]);

  // Fetch search results with AbortController
  useEffect(() => {
    const ctrl = new AbortController();
    setLoading(true);
    setError(null);

    const timer = setTimeout(async () => {
      try {
        if (tab === 'anime') {
          const p = new URLSearchParams();
          if (q.trim()) p.set('q', q.trim());
          if (genre) p.set('genre', genre);
          if (format) p.set('format', format);
          if (status) p.set('status', status);
          if (year) p.set('year', year);
          p.set('page', String(page));
          const res = await fetch(`/api/anime/search?${p.toString()}`, { signal: ctrl.signal });
          if (!res.ok) throw new Error('Failed to load anime catalog');
          const json = await res.json();
          const rawList: any[] = Array.isArray(json.media) ? json.media : Array.isArray(json.items) ? json.items : [];
          const seen = new Set<string>();
          const deduped = rawList.filter((m) => {
            const key = String(m.slug || safeTitle(m.title)).toLowerCase();
            if (!key || seen.has(key)) return false;
            seen.add(key);
            return true;
          });
          setAnimeItems(deduped);
          setHasNextPage(Boolean(json.pageInfo?.hasNextPage));
        } else if (tab === 'manga') {
          const p = new URLSearchParams();
          if (q.trim()) p.set('q', q.trim());
          p.set('page', String(page));
          const res = await fetch(`/api/manga/search?${p.toString()}`, { signal: ctrl.signal });
          if (!res.ok) throw new Error('Failed to load manga catalog');
          const json = await res.json();
          setMangaItems(Array.isArray(json.media) ? json.media : Array.isArray(json.items) ? json.items : []);
          setHasNextPage(Boolean(json.pageInfo?.hasNextPage));
        } else {
          const queryTerm = q.trim() || 'a';
          const res = await fetch(`/api/search/unified?q=${encodeURIComponent(queryTerm)}`, {
            signal: ctrl.signal,
          });
          if (!res.ok) throw new Error('Failed to search encyclopedia');
          const json = await res.json();
          setUnified({
            characters: Array.isArray(json.characters) ? json.characters : [],
            studios: Array.isArray(json.studios) ? json.studios : [],
            news: Array.isArray(json.news) ? json.news : [],
          });
          setHasNextPage(false);
        }
        if (q.trim()) saveRecent(q.trim());
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          setError(err?.message || 'Search request failed');
        }
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, 240);

    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [tab, q, genre, format, status, year, sort, page, saveRecent]);

  const resetAll = () => {
    setQ('');
    setGenre('');
    setFormat('');
    setStatus('');
    setYear('');
    setSort('POPULARITY_DESC');
    setPage(1);
  };

  const hasActiveFilters = Boolean(q || genre || format || status || year);

  return (
    <main className="min-h-screen bg-[#050716] text-white pt-28 sm:pt-32 lg:pt-36 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Header & Search Bar (padded cleanly away from BackButton on mobile) */}
        <div className="pl-11 sm:pl-12 lg:pl-0 space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ff4dd2]/15 border border-[#ff4dd2]/30 text-[#ff4dd2] text-[11px] font-bold uppercase tracking-wider">
            <Sparkles size={12} /> Unified Search Intelligence
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Search <span className="text-[#ff4dd2]">Anime, Manga &amp; Encyclopedia</span>
          </h1>
        </div>

        {/* Search Input + Filter Toggle */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#ff4dd2]" />
            <input
              ref={inputRef}
              type="text"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder={`Search ${tab === 'anime' ? '14,500+ anime titles' : tab === 'manga' ? '106,000+ manga, manhwa & novels' : `${tab}...`}`}
              className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-[#121326] border border-white/15 focus:border-[#ff4dd2] focus:outline-none text-sm text-white placeholder:text-gray-500 shadow-lg"
            />
            {q && (
              <button
                type="button"
                onClick={() => {
                  setQ('');
                  setPage(1);
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-gray-400 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {tab === 'anime' && (
            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className={`px-4 py-3.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                filtersOpen
                  ? 'bg-[#ff4dd2]/15 border-[#ff4dd2]/40 text-[#ff4dd2]'
                  : 'bg-[#121326] border-white/15 text-gray-300 hover:text-white'
              }`}
            >
              <SlidersHorizontal size={15} />
              Filters {hasActiveFilters ? '• Active' : ''}
            </button>
          )}
        </div>

        {/* Mode Switcher Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setPage(1);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap border transition cursor-pointer ${
                  active
                    ? 'bg-[#ff4dd2] text-[#050716] border-[#ff4dd2] shadow-[0_0_15px_rgba(255,77,210,0.35)]'
                    : 'bg-[#121326] text-gray-300 border-white/10 hover:border-white/25 hover:text-white'
                }`}
              >
                <Icon size={14} />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Quick & Recent Tags */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-gray-500 font-bold">Popular:</span>
          {QUICK_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => {
                setQ(tag);
                setPage(1);
              }}
              className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-[#ff4dd2]/20 border border-white/10 hover:border-[#ff4dd2]/40 text-gray-300 hover:text-white transition cursor-pointer"
            >
              {tag}
            </button>
          ))}
          {recentQueries.length > 0 && (
            <>
              <span className="text-gray-600 ml-2 font-bold">Recent:</span>
              {recentQueries.map((rq) => (
                <button
                  key={rq}
                  type="button"
                  onClick={() => {
                    setQ(rq);
                    setPage(1);
                  }}
                  className="px-2.5 py-1 rounded-full bg-[#121326] border border-white/10 text-gray-400 hover:text-[#ff4dd2] transition cursor-pointer"
                >
                  {rq}
                </button>
              ))}
            </>
          )}
        </div>

        {/* Anime Filter Bar */}
        {tab === 'anime' && filtersOpen && (
          <div className="p-4 rounded-2xl bg-[#121326]/90 border border-white/10 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <select
                value={genre}
                onChange={(e) => {
                  setGenre(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by genre"
                className="px-3 py-2.5 rounded-xl bg-[#050716] border border-white/15 text-xs text-white focus:border-[#ff4dd2] focus:outline-none"
              >
                <option value="">All Genres</option>
                {GENRES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>

              <select
                value={format}
                onChange={(e) => {
                  setFormat(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by format"
                className="px-3 py-2.5 rounded-xl bg-[#050716] border border-white/15 text-xs text-white focus:border-[#ff4dd2] focus:outline-none"
              >
                <option value="">All Formats</option>
                {FORMATS.filter(Boolean).map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>

              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by status"
                className="px-3 py-2.5 rounded-xl bg-[#050716] border border-white/15 text-xs text-white focus:border-[#ff4dd2] focus:outline-none"
              >
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>

              <select
                value={year}
                onChange={(e) => {
                  setYear(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by year"
                className="px-3 py-2.5 rounded-xl bg-[#050716] border border-white/15 text-xs text-white focus:border-[#ff4dd2] focus:outline-none"
              >
                <option value="">All Years</option>
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            {hasActiveFilters && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ff4dd2] hover:underline cursor-pointer"
                >
                  <RotateCcw size={13} /> Reset Filters
                </button>
              </div>
            )}
          </div>
        )}

        {/* Results Area */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-gray-400">
            <Loader2 size={28} className="animate-spin text-[#ff4dd2]" />
            <p className="text-xs font-semibold">Searching catalog…</p>
          </div>
        ) : error ? (
          <div className="p-10 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-center space-y-2">
            <p className="text-sm font-bold text-rose-300">{error}</p>
            <button
              type="button"
              onClick={resetAll}
              className="px-4 py-2 rounded-xl bg-white/10 text-xs font-bold text-white cursor-pointer"
            >
              Reset &amp; Retry
            </button>
          </div>
        ) : tab === 'anime' ? (
          animeItems.length === 0 ? (
            <div className="p-12 rounded-2xl bg-[#121326]/70 border border-white/10 text-center text-gray-400 text-sm">
              No matching anime found. Try adjusting your search or filters.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {animeItems.map((item, idx) => {
                const title = safeTitle(item.title);
                const slug = item.slug || item.idMal || item.id;
                const poster = item.coverImage?.large || item.coverImage?.extraLarge || '/ani-logo.png';
                const fmt = String(item.format || 'TV').toUpperCase();
                const inList = isInWatchlist(slug);

                return (
                  <div
                    key={`${slug}-${idx}`}
                    className="group relative rounded-2xl overflow-hidden bg-[#121326] border border-white/10 hover:border-[#ff4dd2]/50 transition flex flex-col"
                  >
                    <Link href={`/series/anime/${slug}`} className="relative aspect-[2/3] overflow-hidden bg-black block">
                      <img
                        src={poster}
                        alt={title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/80 border border-white/15 text-[10px] font-bold text-white">
                        {fmt}
                      </span>
                      {typeof item.averageScore === 'number' && item.averageScore > 0 && (
                        <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-black/80 text-amber-300 text-[10px] font-bold flex items-center gap-1">
                          <Star size={10} className="fill-amber-300" />
                          {(item.averageScore > 10 ? item.averageScore / 10 : item.averageScore).toFixed(1)}
                        </span>
                      )}
                    </Link>

                    <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                      <Link
                        href={`/series/anime/${slug}`}
                        className="text-xs font-bold text-white line-clamp-2 group-hover:text-[#ff4dd2] transition-colors"
                      >
                        {title}
                      </Link>
                      <div className="flex items-center justify-between text-[10px] text-gray-400">
                        <span>
                          {item.seasonYear || ''}
                          {fmt !== 'MOVIE' && item.episodes ? ` • ${item.episodes} ep` : ''}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            inList
                              ? removeFromWatchlist(slug, 'anime')
                              : addToWatchlist({
                                  animeId: slug,
                                  title,
                                  image: poster,
                                  mediaType: 'anime',
                                })
                          }
                          aria-label={inList ? 'Remove from watchlist' : 'Add to watchlist'}
                          className={`p-1 rounded-lg border transition cursor-pointer ${
                            inList
                              ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                              : 'bg-white/5 border-white/10 text-gray-400 hover:text-[#ff4dd2]'
                          }`}
                        >
                          {inList ? <Check size={12} /> : <Bookmark size={12} />}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : tab === 'manga' ? (
          mangaItems.length === 0 ? (
            <div className="p-12 rounded-2xl bg-[#121326]/70 border border-white/10 text-center text-gray-400 text-sm">
              No matching manga or novels found.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {mangaItems.map((m, idx) => {
                const title = safeTitle(m.title);
                const slug = m.slug || m.id;
                const poster = m.coverImage?.large || m.coverImage?.extraLarge || '/ani-logo.png';
                return (
                  <Link
                    key={`${slug}-${idx}`}
                    href={`/${(m.countryOfOrigin === 'KR' || m.format === 'MANHWA') ? 'manhwa' : (m.countryOfOrigin === 'CN' || m.format === 'MANHUA') ? 'manhua' : (m.format === 'NOVEL' || m.format === 'LIGHT NOVEL') ? 'novels' : 'manga'}/${slug}`}
                    className="group rounded-2xl overflow-hidden bg-[#121326] border border-white/10 hover:border-[#ff4dd2]/50 transition flex flex-col"
                  >
                    <div className="relative aspect-[2/3] overflow-hidden bg-black">
                      <img src={poster} alt={title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/80 border border-white/15 text-[10px] font-bold text-[#ff4dd2]">
                        {m.format || 'MANGA'}
                      </span>
                    </div>
                    <div className="p-3">
                      <p className="text-xs font-bold text-white line-clamp-2 group-hover:text-[#ff4dd2]">{title}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )
        ) : tab === 'characters' ? (
          unified.characters.length === 0 ? (
            <div className="p-12 rounded-2xl bg-[#121326]/70 border border-white/10 text-center text-gray-400 text-sm">
              Type at least 2 characters to search anime characters.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
              {unified.characters.map((c, idx) => {
                const name = safeTitle(c.name?.full || c.name);
                const slug = c.slug || c.characterId || c.id;
                const img = c.image || c.images?.jpg?.image_url || '/ani-logo.png';
                return (
                  <Link
                    key={`${slug}-${idx}`}
                    href={`/characters/${slug}`}
                    className="group rounded-2xl overflow-hidden bg-[#121326] border border-white/10 hover:border-[#ff4dd2]/50 transition"
                  >
                    <div className="aspect-[3/4] bg-black overflow-hidden">
                      <img src={img} alt={name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    </div>
                    <div className="p-2.5">
                      <p className="text-xs font-bold text-white line-clamp-1 group-hover:text-[#ff4dd2]">{name}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )
        ) : tab === 'studios' ? (
          unified.studios.length === 0 ? (
            <div className="p-12 rounded-2xl bg-[#121326]/70 border border-white/10 text-center text-gray-400 text-sm">
              No matching studios found. Try searching e.g. MAPPA, Ufotable, Bones.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {unified.studios.map((s, idx) => (
                <Link
                  key={`${s.slug || idx}`}
                  href={`/studios/${s.slug}`}
                  className="p-4 rounded-2xl bg-[#121326] border border-white/10 hover:border-[#ff4dd2]/50 transition flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-bold text-white">{s.name}</p>
                    <p className="text-xs text-gray-400">{s.animeCount || 0} works</p>
                  </div>
                  <Building2 size={18} className="text-[#ff4dd2]" />
                </Link>
              ))}
            </div>
          )
        ) : unified.news.length === 0 ? (
          <div className="p-12 rounded-2xl bg-[#121326]/70 border border-white/10 text-center text-gray-400 text-sm">
            No matching news or articles found.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {unified.news.map((n, idx) => (
              <Link
                key={`${n.slug || idx}`}
                href={`/news/${n.slug}`}
                className="p-4 rounded-2xl bg-[#121326] border border-white/10 hover:border-[#ff4dd2]/50 transition space-y-2"
              >
                <span className="text-[10px] font-bold uppercase text-[#ff4dd2]">{n.category || 'News'}</span>
                <p className="text-sm font-bold text-white line-clamp-2">{safeTitle(n.title)}</p>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {(tab === 'anime' || tab === 'manga') && !loading && (page > 1 || hasNextPage) && (
          <div className="flex items-center justify-center gap-3 pt-4">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-4 py-2 rounded-xl bg-[#121326] border border-white/10 disabled:opacity-40 text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft size={14} /> Previous
            </button>
            <span className="text-xs font-bold text-gray-400">Page {page}</span>
            <button
              type="button"
              disabled={!hasNextPage}
              onClick={() => setPage((p) => p + 1)}
              className="px-4 py-2 rounded-xl bg-[#ff4dd2] text-[#050716] disabled:opacity-40 text-xs font-black flex items-center gap-1 cursor-pointer"
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
