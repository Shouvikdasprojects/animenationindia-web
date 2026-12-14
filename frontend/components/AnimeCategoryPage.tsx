import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getTopAiringAnimeAniList,
  getTrendingAnimeAniList,
  getPopularAnimePageAniList,
  getTopAnimeAniList,
  getFavouritesAnimeAniList,
  getLatestReleasesAniList,
  getUpcomingAnimeAniList,
  getFilteredAnimeAniList,
  searchAnimeAniList,
} from '@/lib/api';
import { ANIME_CATEGORY_TABS, isAnimeCategorySlug } from '@/lib/anime-categories';
import AnimeCategoryFilters from '@/components/AnimeCategoryFilters';
import AniwavesReadingCard from '@/components/AniwavesReadingCard';
import Pagination from '@/components/Pagination';
import { ChevronRight } from 'lucide-react';

interface AnimeCategoryPageProps {
  category: string;
  searchParams: {
    genre?: string;
    format?: string;
    q?: string;
    page?: string;
  };
}

function getAnimeTitle(item: any): string {
  if (!item) return 'Anime';
  if (typeof item.title === 'string') return item.title;
  return item.title?.english || item.title?.romaji || item.titles?.primary || 'Anime';
}

function getAnimePoster(item: any): string {
  return (
    item?.coverImage?.extraLarge ||
    item?.coverImage?.large ||
    item?.images?.poster ||
    item?.images?.cover ||
    '/ani-logo.png'
  );
}

function getAnimeScore(item: any): string | null {
  const s = item?.averageScore;
  if (typeof s === 'number' && s > 0) {
    return (s > 10 ? s / 10 : s).toFixed(1);
  }
  return null;
}

export default async function AnimeCategoryPage({ category, searchParams }: AnimeCategoryPageProps) {
  const cat = category.toLowerCase();
  if (!isAnimeCategorySlug(cat)) notFound();

  const genre = searchParams.genre || '';
  const format = searchParams.format || '';
  const q = (searchParams.q || '').trim();
  const page = Math.max(1, parseInt(searchParams.page || '1', 10) || 1);

  let items: any[] = [];
  let totalPages = 1;

  if (q) {
    const res = await searchAnimeAniList(q).catch(() => []);
    items = Array.isArray(res) ? res : [];
  } else if (genre || format) {
    const res = await getFilteredAnimeAniList({
      genre: genre ? genre.toLowerCase().replace(/\s+/g, '-') : undefined,
      format: format || undefined,
      page,
      perPage: 24,
      sort: cat === 'top-rated' ? 'SCORE_DESC' : cat === 'latest' ? 'START_DATE_DESC' : 'POPULARITY_DESC',
    }).catch(() => ({ media: [], pageInfo: { lastPage: 1 } }));
    items = Array.isArray(res?.media) ? res.media : [];
    totalPages = Number((res as any)?.pageInfo?.lastPage || 1);
  } else if (cat === 'latest') {
    items = await getLatestReleasesAniList().catch(() => []);
  } else if (cat === 'airing') {
    items = await getTopAiringAnimeAniList().catch(() => []);
  } else if (cat === 'upcoming') {
    const res: any = await getUpcomingAnimeAniList().catch(() => null);
    items = Array.isArray(res) ? res : Array.isArray(res?.media) ? res.media : [];
    if (items.length === 0) {
      const fb = await getFilteredAnimeAniList({ status: 'NOT_YET_RELEASED', page, perPage: 24 }).catch(() => null);
      items = Array.isArray(fb?.media) ? fb.media : [];
    }
  } else if (cat === 'trending') {
    items = await getTrendingAnimeAniList(24).catch(() => []);
  } else if (cat === 'favourites') {
    items = await getFavouritesAnimeAniList(24, page).catch(() => []);
    if (items.length === 0) {
      const fb: any = await getTopAnimeAniList().catch(() => []);
      items = Array.isArray(fb) ? fb : Array.isArray(fb?.media) ? fb.media : [];
    }
  } else if (cat === 'top-rated') {
    const res: any = await getTopAnimeAniList().catch(() => null);
    items = Array.isArray(res) ? res : Array.isArray(res?.media) ? res.media : [];
    if (items.length === 0) {
      const fb = await getFilteredAnimeAniList({ sort: 'SCORE_DESC', page, perPage: 24 }).catch(() => null);
      items = Array.isArray(fb?.media) ? fb.media : [];
      totalPages = Number((fb as any)?.pageInfo?.lastPage || 1);
    }
  } else if (cat === 'completed') {
    const res = await getFilteredAnimeAniList({
      status: 'FINISHED',
      page,
      perPage: 24,
    }).catch(() => ({ media: [], pageInfo: { lastPage: 1 } }));
    items = Array.isArray(res?.media) ? res.media : [];
    totalPages = Number((res as any)?.pageInfo?.lastPage || 1);
  } else {
    const res = await getPopularAnimePageAniList(page).catch(() => ({ media: [], pageInfo: { lastPage: 1 } }));
    items = Array.isArray((res as any)?.media) ? (res as any).media : [];
    totalPages = Number((res as any)?.pageInfo?.lastPage || 1);
  }

  // Deduplicate by normalized title so entries like duplicate Re:ZERO / Steins;Gate slugs never repeat
  const seenTitles = new Set<string>();
  items = items.filter((item: any) => {
    const key = getAnimeTitle(item).toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!key) return true;
    if (seenTitles.has(key)) return false;
    seenTitles.add(key);
    return true;
  });

  // Live AniNexus endpoints already return exact AniList/MAL ordering for all tabs

  const tabMeta = ANIME_CATEGORY_TABS.find((t) => t.key === cat);
  const heading = q
    ? `Results for "${q}"`
    : genre
    ? `${genre} Anime`
    : `${tabMeta?.label || 'Anime'} Anime`;

  return (
    <div className="min-h-screen bg-[#121114] text-[#f3ede3] pt-24 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        {/* Flush-Left Aniwaves Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-medium text-[#a8a096] mb-3">
          <Link href="/home" className="hover:text-[#f3ede3] transition-colors">Home</Link>
          <ChevronRight size={12} />
          <Link href="/anime" className="hover:text-[#f3ede3] transition-colors">Anime</Link>
          <ChevronRight size={12} />
          <span className="text-[#f3ede3]">{tabMeta?.label || cat}</span>
        </nav>

        <div className="mb-6">
          <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#d9a93f]">
            THE FULL ANIME CATALOGUE
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-black text-[#f3ede3] mt-1">
            {heading}
          </h1>
        </div>

        {/* 8 Aniwaves Category Tabs + Quick Anime Nation India Links */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <Link
            href="/anime"
            className="px-3.5 py-1.5 rounded-full bg-[#19171b] border border-[#f3e9d6]/15 text-xs font-bold text-[#a8a096] hover:text-white"
          >
            Overview
          </Link>
          {ANIME_CATEGORY_TABS.map((t) => (
            <Link
              key={t.key}
              href={`/anime/${t.key}`}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                t.key === cat
                  ? 'bg-[#e8402a] text-white'
                  : 'bg-[#19171b] border border-[#f3e9d6]/12 text-[#d9d1c5] hover:border-[#d9a93f]/50'
              }`}
            >
              {t.label}
            </Link>
          ))}
          <Link href="/new/last-24-hours" className="px-3.5 py-1.5 rounded-full bg-[#19171b] border border-[#f3e9d6]/12 text-xs font-bold text-[#ff4dd2] hover:border-[#ff4dd2]/50">
            Last 24h
          </Link>
          <Link href="/new/past-month" className="px-3.5 py-1.5 rounded-full bg-[#19171b] border border-[#f3e9d6]/12 text-xs font-bold text-[#ff4dd2] hover:border-[#ff4dd2]/50">
            Past Month
          </Link>
          <Link href="/simulcast" className="px-3.5 py-1.5 rounded-full bg-[#19171b] border border-[#f3e9d6]/12 text-xs font-bold text-[#d9d1c5] hover:border-[#d9a93f]/50">
            Simulcast
          </Link>
          <Link href="/dubbed" className="px-3.5 py-1.5 rounded-full bg-[#19171b] border border-[#f3e9d6]/12 text-xs font-bold text-[#d9d1c5] hover:border-[#d9a93f]/50">
            Hindi Dub
          </Link>
        </div>

        {/* Compact Aniwaves Filter Bar */}
        <div className="mb-8">
          <AnimeCategoryFilters
            activeCat={cat}
            initialGenre={genre}
            initialFormat={format}
            initialQuery={q}
          />
        </div>

        {items.length > 0 ? (
          <>
            <p className="text-xs font-bold text-[#a8a096] mb-5">
              {items.length} titles on this page · Page {page}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-8">
              {items.map((item: any, idx: number) => (
                <AniwavesReadingCard
                  key={`${item.slug || item.id}-${idx}`}
                  priority={idx < 12}
                  item={{
                    id: item.id || item.idMal,
                    slug: item.slug,
                    title: getAnimeTitle(item),
                    poster: getAnimePoster(item),
                    score: getAnimeScore(item),
                    format: item.format || 'TV',
                    status: item.status || 'FINISHED',
                    year: item.seasonYear || item.startDate?.year || null,
                    genres: Array.isArray(item.genres) ? item.genres : [],
                    description: item.description
                      ? String(item.description).replace(/<[^>]*>/g, '')
                      : `Explore details, watch order & official streaming links for ${getAnimeTitle(item)}.`,
                    href: `/series/anime/${item.slug || item.idMal || item.id}`,
                  }}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-10">
                <Pagination
                  currentPage={page}
                  lastPage={totalPages}
                  basePath={`/anime/${cat}`}
                  queryParams={{
                    ...(genre ? { genre } : {}),
                    ...(format ? { format } : {}),
                    ...(q ? { q } : {}),
                  }}
                />
              </div>
            )}
          </>
        ) : (
          <div className="rounded-2xl bg-[#19171b] border border-[#f3e9d6]/12 p-12 text-center">
            <p className="text-base font-bold text-[#f3ede3] mb-1">No matching anime found</p>
            <p className="text-xs text-[#a8a096]">Try clearing the genre, format, or search filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}
