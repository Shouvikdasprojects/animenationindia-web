import Link from 'next/link';
import { searchMangaJikan } from '@/lib/api';
import { dataEngine } from '@/lib/data-engine';
import Pagination from '@/components/Pagination';
import AniwavesCatalogueFilters from '@/components/AniwavesCatalogueFilters';
import AniwavesReadingSpotlight from '@/components/AniwavesReadingSpotlight';
import AniwavesReadingCard, { type AniwavesCardItem } from '@/components/AniwavesReadingCard';
import ErrorState from '@/components/ErrorState';
import { Layers, RotateCcw, ChevronRight, ArrowRight } from 'lucide-react';

export interface ReadCategoryConfig {
  key: 'manga' | 'manhwa' | 'manhua' | 'novel' | 'webnovel';
  basePath: string;
  title: string;
  subtitle: string;
  flag: string;
  badge: string;
  badgeColor: string;
  description: string;
  placeholder: string;
  trending: string[];
}

interface ReadCategoryPageProps {
  config: ReadCategoryConfig;
  searchParams: {
    q?: string;
    genre?: string;
    sort?: string;
    cat?: string;
    status?: string;
    year?: string;
    page?: string;
  };
}

function getDetailHref(item: any, key: ReadCategoryConfig['key']): string {
  const segment = key === 'novel' ? 'novels' : key === 'webnovel' ? 'webnovels' : key;
  return `/${segment}/${item.slug || item.idMal || item.id}`;
}

function getTitle(item: any): string {
  if (!item) return 'Title';
  if (typeof item.title === 'string') return item.title;
  return item.title?.english || item.title?.romaji || item.titles?.primary || 'Title';
}

function getPoster(item: any): string {
  return (
    item?.coverImage?.extraLarge ||
    item?.coverImage?.large ||
    item?.images?.cover ||
    item?.images?.poster ||
    '/ani-logo.png'
  );
}

function getScore(item: any): string | null {
  const s = item?.averageScore;
  if (typeof s === 'number' && s > 0) {
    return (s > 10 ? s / 10 : s).toFixed(1);
  }
  return null;
}

const ANIWAVES_12_GENRES = [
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
];

export default async function ReadCategoryPage({ config, searchParams }: ReadCategoryPageProps) {
  const query = searchParams.q || '';
  const genre = searchParams.genre || '';
  const cat = searchParams.cat || '';
  const sort =
    searchParams.sort ||
    (cat === 'top-rated'
      ? 'rating'
      : cat === 'latest'
      ? 'newest'
      : cat === 'favourites'
      ? 'favourites'
      : cat === 'trending'
      ? 'trending'
      : 'popular');
  const status =
    searchParams.status ||
    (cat === 'releasing' || cat === 'airing'
      ? 'RELEASING'
      : cat === 'completed'
      ? 'FINISHED'
      : cat === 'upcoming'
      ? 'NOT_YET_RELEASED'
      : '');
  const year = searchParams.year || '';
  const currentPage = parseInt(searchParams.page || '1', 10);

  const isFilteredCatalogue = Boolean(query || genre || cat || status || year || currentPage > 1);

  let media: any[] = [];
  let releasingMedia: any[] = [];
  let upcomingMedia: any[] = [];
  let pageInfo = { hasNextPage: false, lastPage: 1, currentPage: 1, total: 0 };
  let isError = false;

  const [catalogRes, releasingRes, upcomingRes] = await Promise.all([
    searchMangaJikan(query, currentPage, config.key, genre, sort, status, year).catch(() => null),
    !isFilteredCatalogue
      ? searchMangaJikan('', 1, config.key, '', 'popular', 'RELEASING', '').catch(() => null)
      : Promise.resolve(null),
    !isFilteredCatalogue
      ? searchMangaJikan('', 1, config.key, '', 'popular', 'NOT_YET_RELEASED', '').catch(() => null)
      : Promise.resolve(null),
  ]);

  if (!catalogRes) {
    isError = true;
  } else {
    media = catalogRes?.media || [];
    upcomingMedia = upcomingRes?.media || [];
    pageInfo = catalogRes?.pageInfo || {
      hasNextPage: media.length >= 24,
      lastPage: 1,
      currentPage,
      total: media.length,
    };
  }

  releasingMedia = releasingRes?.media || media.filter((m) => String(m.status).toUpperCase() === 'RELEASING');

  const spotlightItems = media.slice(0, 5).map((item) => ({
    id: item.id,
    slug: item.slug,
    title: getTitle(item),
    poster: getPoster(item),
    banner: item.bannerImage || getPoster(item),
    score: getScore(item),
    format: item.format || config.key.toUpperCase(),
    status: item.status || 'Publishing',
    year: item.releaseYear || null,
    chapters: item.chapters || null,
    genres: Array.isArray(item.genres) ? item.genres : [],
    description: item.description
      ? String(item.description).replace(/<[^>]*>/g, '')
      : config.description,
    href: getDetailHref(item, config.key),
  }));

  const categoryPills = [
    { label: 'Latest', key: 'latest', href: `${config.basePath}/latest` },
    { label: 'Airing now', key: 'airing', href: `${config.basePath}/airing` },
    { label: 'Upcoming', key: 'upcoming', href: `${config.basePath}/upcoming` },
    { label: 'Popular', key: 'popular', href: `${config.basePath}/popular` },
    { label: 'Trending', key: 'trending', href: `${config.basePath}/trending` },
    { label: 'Top rated', key: 'top-rated', href: `${config.basePath}/top-rated` },
    { label: 'Completed', key: 'completed', href: `${config.basePath}/completed` },
    { label: 'Favourites', key: 'favourites', href: `${config.basePath}/favourites` },
  ];

  const crossPromo =
    config.key === 'manga'
      ? { title: 'Discover Korean Manhwa.', desc: 'Explore full-color vertical webtoons, Hunter gates & Murim epics.', href: '/manhwa', cta: 'Explore Manhwa' }
      : config.key === 'manhwa'
      ? { title: 'Explore Japanese Manga.', desc: 'Dive into classic Shonen Jump, Seinen & acclaimed tankobon series.', href: '/manga', cta: 'Explore Manga' }
      : config.key === 'manhua'
      ? { title: 'Explore Light Novels.', desc: 'Read about the original source novels behind major anime hits.', href: '/novels', cta: 'Explore Novels' }
      : { title: 'Explore Japanese Manga.', desc: 'Discover manga adaptations and iconic serialized series.', href: '/manga', cta: 'Explore Manga' };

  const activeCatalogueTitle = genre
    ? `${genre} ${config.title}`
    : cat === 'releasing' || cat === 'airing'
    ? `Currently Releasing ${config.title}`
    : cat === 'upcoming'
    ? `Upcoming ${config.title}`
    : cat === 'completed'
    ? `Completed ${config.title}`
    : cat === 'favourites'
    ? `Most Favourite ${config.title}`
    : cat === 'top-rated'
    ? `Top Rated ${config.title}`
    : cat === 'latest'
    ? `Latest ${config.title}`
    : cat === 'trending'
    ? `Trending ${config.title}`
    : query
    ? `Results for "${query}"`
    : `Popular ${config.title}`;

  return (
    <div className="min-h-screen bg-[#121114] text-[#f3ede3] selection:bg-[#ff4dd2] selection:text-white pt-[72px] pb-24">
      {/* 1. Landing Mode vs Filtered Catalogue Mode (Exact Aniwaves Flow) */}
      {!isFilteredCatalogue ? (
        <>
          {/* 5-Tab Hero Spotlight */}
          <AniwavesReadingSpotlight items={spotlightItems} mediumLabel={config.title} />

          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-10 flex flex-col gap-14">
            {/* 2. Collection Heading & 6 Category Pills */}
            <section>
              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#d9a93f]">
                BROWSE · DISCOVER · GET OBSESSED
              </span>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mt-1 mb-5">
                <h1 className="font-editorial text-3xl sm:text-4xl font-black tracking-tight text-[#f3ede3]">
                  The {config.key === 'novel' ? 'light novel' : config.key === 'webnovel' ? 'web novel' : config.key} collection
                </h1>
                <Link
                  href={`${config.basePath}/genres`}
                  className="text-xs font-bold text-[#ff4dd2] hover:underline inline-flex items-center gap-1"
                >
                  All Genres <ChevronRight size={14} />
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {categoryPills.map((p) => (
                  <Link
                    key={p.key}
                    href={p.href}
                    className="px-4 py-2 rounded-full bg-[#19171b] hover:bg-[#e8402a] border border-[#f3e9d6]/12 hover:border-[#e8402a] text-xs font-bold text-[#d9d1c5] hover:text-white transition-all"
                  >
                    {p.label}
                  </Link>
                ))}
              </div>
            </section>

            {/* 3. Trending Grid (12 cards, Aniwaves 2:3 editorial hover) */}
            {media.length > 0 && (
              <section>
                <div className="flex items-end justify-between gap-4 mb-5">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#d9a93f]">
                      WHAT EVERYONE IS READING
                    </span>
                    <h2 className="text-2xl font-black text-[#f3ede3] mt-0.5">
                      Trending {config.key === 'novel' ? 'novels' : config.key === 'webnovel' ? 'web novels' : config.key}
                    </h2>
                  </div>
                  <Link
                    href={`${config.basePath}/trending`}
                    className="text-xs font-bold uppercase tracking-wider text-[#ff4dd2] hover:underline inline-flex items-center gap-1"
                  >
                    View all <ChevronRight size={14} />
                  </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-8 grid-flow-dense">
                  {media.slice(0, 12).map((item, idx) => {
                    const cardItem: AniwavesCardItem = {
                      id: item.id,
                      slug: item.slug,
                      title: getTitle(item),
                      poster: getPoster(item),
                      score: getScore(item),
                      format: item.format || config.key.toUpperCase(),
                      status: item.status || 'Publishing',
                      year: item.releaseYear || null,
                      genres: Array.isArray(item.genres) ? item.genres : [],
                      description: item.description
                        ? String(item.description).replace(/<[^>]*>/g, '')
                        : `Explore details & official reading sources for ${getTitle(item)}.`,
                      href: getDetailHref(item, config.key),
                    };
                    return (
                      <AniwavesReadingCard
                        key={`${item.slug || item.id}-${idx}`}
                        item={cardItem}
                        featured={idx === 0}
                        priority={idx < 6}
                      />
                    );
                  })}
                </div>
              </section>
            )}

            {/* 4. Three Numbered Ranked Lists (Latest / Popular / Top Rated) */}
            {media.length >= 5 && (
              <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { title: `Latest ${config.key === 'novel' ? 'novels' : config.key === 'webnovel' ? 'web novels' : config.key}`, items: [...media].sort((a, b) => (Number(b.releaseYear) || 0) - (Number(a.releaseYear) || 0)).slice(0, 5), href: `${config.basePath}/latest` },
                  { title: `Popular ${config.key === 'novel' ? 'novels' : config.key === 'webnovel' ? 'web novels' : config.key}`, items: media.slice(0, 5), href: `${config.basePath}/popular` },
                  { title: `Upcoming ${config.key === 'novel' ? 'novels' : config.key === 'webnovel' ? 'web novels' : config.key}`, items: (upcomingMedia.length > 0 ? upcomingMedia : [...media].sort((a, b) => (Number(b.averageScore) || 0) - (Number(a.averageScore) || 0))).slice(0, 5), href: `${config.basePath}/${upcomingMedia.length > 0 ? 'upcoming' : 'top-rated'}` },
                ].map((col, cIdx) => (
                  <div
                    key={cIdx}
                    className="rounded-2xl bg-[#19171b] border border-[#f3e9d6]/10 p-5 flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between border-b border-[#f3e9d6]/10 pb-3">
                      <h3 className="text-base font-black text-[#f3ede3]">{col.title}</h3>
                      <Link href={col.href} className="text-[11px] font-bold text-[#ff4dd2] hover:underline">
                        + View all
                      </Link>
                    </div>
                    <div className="flex flex-col gap-2.5">
                      {col.items.map((item, idx) => (
                        <Link
                          key={item.slug || idx}
                          href={getDetailHref(item, config.key)}
                          className="flex items-center gap-3 py-1.5 hover:bg-[#211e23] rounded-xl px-2 transition-colors group"
                        >
                          <span className="w-6 font-black text-sm text-[#d9a93f] tabular-nums">
                            0{idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-[#f3ede3] group-hover:text-[#ff4dd2] truncate">
                              {getTitle(item)}
                            </p>
                            <p className="text-[11px] text-[#a8a096]">
                              {item.format || config.key.toUpperCase()} · {item.status || 'Publishing'}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </section>
            )}

            {/* 5. Currently Releasing Grid */}
            {releasingMedia.length > 0 && (
              <section>
                <div className="flex items-end justify-between gap-4 mb-5">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#d9a93f]">
                      FOLLOW THE STORY
                    </span>
                    <h2 className="text-2xl font-black text-[#f3ede3] mt-0.5">
                      Currently releasing
                    </h2>
                  </div>
                  <Link
                    href={`${config.basePath}/airing`}
                    className="text-xs font-bold uppercase tracking-wider text-[#ff4dd2] hover:underline inline-flex items-center gap-1"
                  >
                    View all <ChevronRight size={14} />
                  </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-8">
                  {releasingMedia.slice(0, 12).map((item, idx) => (
                    <AniwavesReadingCard
                      key={`rel-${item.slug || item.id}-${idx}`}
                      item={{
                        id: item.id,
                        slug: item.slug,
                        title: getTitle(item),
                        poster: getPoster(item),
                        score: getScore(item),
                        format: item.format || config.key.toUpperCase(),
                        status: item.status || 'RELEASING',
                        year: item.releaseYear || null,
                        genres: Array.isArray(item.genres) ? item.genres : [],
                        description: item.description
                          ? String(item.description).replace(/<[^>]*>/g, '')
                          : `Explore details & official reading sources for ${getTitle(item)}.`,
                        href: getDetailHref(item, config.key),
                      }}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* 6. Cross-Catalogue Promo Banner */}
            <section className="glass-btn-pink rounded-3xl p-7 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#d9a93f]">
                  MORE STORIES, MORE WORLDS
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
                  {crossPromo.title}
                </h2>
                <p className="text-sm text-[#d9d1c5]/85 mt-1.5 max-w-xl">
                  {crossPromo.desc}
                </p>
              </div>
              <Link
                href={crossPromo.href}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#e8402a] hover:bg-[#bf2f1c] text-white text-xs font-black uppercase tracking-wider shrink-0 transition-all"
              >
                <span>{crossPromo.cta}</span>
                <ArrowRight size={15} />
              </Link>
            </section>

            {/* 7. 12-Tile Numbered Genre Grid */}
            <section>
              <div className="flex items-end justify-between gap-4 mb-5">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#d9a93f]">
                    EVERY MOOD
                  </span>
                  <h2 className="text-2xl font-black text-[#f3ede3] mt-0.5">Find your genre</h2>
                </div>
                <Link
                  href={`${config.basePath}/genres`}
                  className="text-xs font-bold uppercase tracking-wider text-[#ff4dd2] hover:underline inline-flex items-center gap-1"
                >
                  View all <ChevronRight size={14} />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {ANIWAVES_12_GENRES.map((g, idx) => (
                  <Link
                    key={g}
                    href={`${config.basePath}/popular?genre=${encodeURIComponent(g)}`}
                    className="rounded-2xl bg-[#19171b] hover:bg-[#211e23] border border-[#f3e9d6]/10 hover:border-[#ff4dd2]/50 p-4 transition-all hover:-translate-y-1 group"
                  >
                    <span className="text-[11px] font-black text-[#d9a93f] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <p className="text-sm font-bold text-[#f3ede3] group-hover:text-[#ff4dd2] mt-1 transition-colors">
                      {g}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </>
      ) : (
        /* Filtered Catalogue Mode (Exact aniwaves.me/manhwa/popular/ flow) */
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8">
          <div className="flex items-center gap-2 text-xs font-bold text-[#a8a096] mb-3">
            <Link href="/home" className="hover:text-[#ff4dd2]">Home</Link>
            <ChevronRight size={12} />
            <Link href={config.basePath} className="hover:text-[#ff4dd2]">{config.title}</Link>
            <ChevronRight size={12} />
            <span className="text-[#f3ede3]">{activeCatalogueTitle}</span>
          </div>

          <div className="mb-6">
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#d9a93f]">
              THE FULL {config.key.toUpperCase()} CATALOGUE
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-[#f3ede3] mt-1">
              {activeCatalogueTitle}
            </h1>
          </div>

          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <Link
              href={config.basePath}
              className="px-3.5 py-1.5 rounded-full bg-[#19171b] border border-[#f3e9d6]/15 text-xs font-bold text-[#a8a096] hover:text-white"
            >
              Overview
            </Link>
            {categoryPills.map((p) => {
              const isActive = cat === p.key;
              return (
                <Link
                  key={p.key}
                  href={p.href}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-[#e8402a] text-white'
                      : 'bg-[#19171b] border border-[#f3e9d6]/12 text-[#d9d1c5] hover:border-[#ff4dd2]/40'
                  }`}
                >
                  {p.label}
                </Link>
              );
            })}
          </div>

          <div className="mb-8">
            <AniwavesCatalogueFilters
              basePath={config.basePath}
              activeCat={cat || 'popular'}
              initialGenre={genre}
              initialQuery={query}
              placeholder={config.placeholder}
            />
          </div>

          {isError ? (
            <ErrorState message={`Failed to load ${config.title}.`} />
          ) : media.length > 0 ? (
            <>
              <div className="flex items-center justify-between mb-5 text-xs text-[#a8a096] font-bold">
                <span>
                  {media.length} titles on this page · Page {pageInfo.currentPage || currentPage}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-8">
                {media.map((item, idx) => (
                  <AniwavesReadingCard
                    key={`${item.slug || item.id}-${idx}`}
                    priority={idx < 12}
                    item={{
                      id: item.id,
                      slug: item.slug,
                      title: getTitle(item),
                      poster: getPoster(item),
                      score: getScore(item),
                      format: item.format || config.key.toUpperCase(),
                      status: item.status || 'Publishing',
                      year: item.releaseYear || null,
                      genres: Array.isArray(item.genres) ? item.genres : [],
                      description: item.description
                        ? String(item.description).replace(/<[^>]*>/g, '')
                        : `Explore details & official reading sources for ${getTitle(item)}.`,
                      href: getDetailHref(item, config.key),
                    }}
                  />
                ))}
              </div>

              <div className="mt-10">
                <Pagination
                  currentPage={pageInfo.currentPage || currentPage}
                  lastPage={pageInfo.lastPage || 1}
                  basePath={config.basePath}
                  queryParams={{
                    ...(cat ? { cat } : {}),
                    ...(query ? { q: query } : {}),
                    ...(genre ? { genre } : {}),
                    ...(status ? { status } : {}),
                    ...(year ? { year } : {}),
                  }}
                />
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center glass-btn-pink rounded-3xl p-8 max-w-xl mx-auto">
              <Layers size={28} className="text-[#ff4dd2] mb-3" />
              <h3 className="text-lg font-black text-white mb-1">No matching titles found</h3>
              <Link
                href={config.basePath}
                className="mt-4 px-6 py-2.5 bg-[#e8402a] text-white font-black text-xs uppercase tracking-wider rounded-full"
              >
                <RotateCcw size={13} className="inline mr-1" /> Reset Filters
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
