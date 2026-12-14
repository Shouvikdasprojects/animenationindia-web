export const revalidate = 1800; // 30 minute edge cache
import nextDynamic from 'next/dynamic';
import Link from 'next/link';
import Hero from '@/components/Hero';
import SectionSlider from '@/components/SectionSlider';
import NewEpisodesList from '@/components/NewEpisodesList';
import HomeTrendingBanner from '@/components/HomeTrendingBanner';
import AniwavesEditorialSection from '@/components/AniwavesEditorialSection';
import ErrorBoundary from '@/components/ErrorBoundary';
import { SliderSkeleton } from '@/components/SkeletonLoaders';
import {
  getTodayReleasesAniList,
  getTopAiringAnimeAniList,
  getTrendingAnimeAniList,
  getPopularAnimePageAniList,
  getTopAnimeAniList,
  getUpcomingAnimeAniList,
  type AiringSchedule,
} from '@/lib/api';
import { dataEngine } from '@/lib/data-engine';
import type { Metadata } from 'next';

const HomeTrailersClient = nextDynamic(() => import('@/components/HomeTrailersClient'), {
  loading: () => <SliderSkeleton title="Loading Official Trailers..." />,
});

const HomeUpcomingSlidersClient = nextDynamic(() => import('@/components/HomeUpcomingSlidersClient'), {
  loading: () => <SliderSkeleton title="Loading Upcoming Seasonal Anime..." />,
});

const HomePopularSlidersClient = nextDynamic(() => import('@/components/HomePopularSlidersClient'), {
  loading: () => <SliderSkeleton title="Loading All-Time Popular Anime..." />,
});

const ThemeZonesClient = nextDynamic(() => import('@/components/ThemeZonesClient'), {
  loading: () => <SliderSkeleton title="Loading Theme Zones..." />,
});

const TopCharactersClient = nextDynamic(() => import('@/components/TopCharactersClient'), {
  loading: () => <SliderSkeleton title="Loading Top Characters..." />,
});

const HomeNewsClient = nextDynamic(() => import('@/components/HomeNewsClient'), {
  loading: () => null,
});

export const metadata: Metadata = {
  title: 'Anime Hub — Watch Guides, Schedules & Studios | Anime Nation India',
  description:
    'Discover trending anime, latest episodes, simulcasts, chronological watch orders, studios, and official streaming links on Anime Nation India.',
};

const dedupe = (arr: any[]) => {
  if (!Array.isArray(arr)) return [];
  const seen = new Set();
  return arr.filter((item) => {
    const id = item?.slug || item?.id || item?.idMal || item?.media?.id;
    if (!id) return true;
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
};

export default async function AnimeHubPage() {
  const currentYear = new Date().getFullYear();
  const getCurrentSeason = () => {
    const month = new Date().getMonth();
    if (month >= 2 && month <= 4) return 'SPRING';
    if (month >= 5 && month <= 7) return 'SUMMER';
    if (month >= 8 && month <= 10) return 'FALL';
    return 'WINTER';
  };
  const currentSeason = getCurrentSeason();

  const [
    todayDataResult,
    heroAnimeListResult,
    trendingResult,
    popularResult,
    topRatedResult,
    upcomingResult,
    genresResult,
  ] = await Promise.all([
    getTodayReleasesAniList(1).catch(() => null),
    getTopAiringAnimeAniList().catch(() => []),
    getTrendingAnimeAniList(16).catch(() => []),
    getPopularAnimePageAniList(1).catch(() => ({ media: [] })),
    getTopAnimeAniList().catch(() => []),
    getUpcomingAnimeAniList().catch(() => []),
    dataEngine.getGenres().catch(() => []),
  ]);

  const safeHeroAnimeList = dedupe(Array.isArray(heroAnimeListResult) ? heroAnimeListResult : []);
  const safeTrendingIndia = dedupe(Array.isArray(trendingResult) ? trendingResult : []);
  const safePopular = dedupe(Array.isArray(popularResult) ? popularResult : (popularResult as any)?.media || []);
  const safeTopRated = dedupe(Array.isArray(topRatedResult) ? topRatedResult : (topRatedResult as any)?.media || []);
  const safeUpcoming = dedupe(Array.isArray(upcomingResult) ? upcomingResult : (upcomingResult as any)?.media || []);

  const rawGenres = Array.isArray(genresResult?.genres)
    ? genresResult.genres
    : Array.isArray(genresResult)
    ? genresResult
    : [];
  const safeGenres = rawGenres
    .map((g: any) => ({
      name: g.name || g,
      slug: g.slug || String(g.name || g).toLowerCase().replace(/\s+/g, '-'),
    }))
    .filter((g: { name: string }) => !['hentai', 'ecchi', 'erotica', 'rx'].includes(g.name.toLowerCase()));

  let todayReleases = dedupe(
    (todayDataResult?.airingSchedules || []).map((schedule: AiringSchedule) => {
      const m = schedule.media || ({} as any);
      const titleStr =
        typeof m.title === 'string'
          ? m.title
          : m.title?.english || m.title?.romaji || 'New Episode';
      return {
        ...m,
        title:
          typeof m.title === 'object' && m.title !== null
            ? {
                english: typeof m.title.english === 'string' ? m.title.english : titleStr,
                romaji: typeof m.title.romaji === 'string' ? m.title.romaji : titleStr,
              }
            : { english: titleStr, romaji: titleStr },
        airingEpisode: schedule.episode,
        airingAt: schedule.airingAt,
      };
    })
  );

  if (todayReleases.length === 0 && safeHeroAnimeList.length > 0) {
    const baseNow = Math.floor(Date.now() / 1000);
    todayReleases = safeHeroAnimeList.map((anime: any, idx: number) => {
      const titleStr =
        typeof anime.title === 'string'
          ? anime.title
          : anime.title?.english || anime.title?.romaji || 'New Episode';
      return {
        ...anime,
        title:
          typeof anime.title === 'object' && anime.title !== null
            ? {
                english: typeof anime.title.english === 'string' ? anime.title.english : titleStr,
                romaji: typeof anime.title.romaji === 'string' ? anime.title.romaji : titleStr,
              }
            : { english: titleStr, romaji: titleStr },
        airingEpisode: anime.episodes || idx + 1,
        airingAt: baseNow - idx * 3600,
      };
    });
  }

  return (
    <div className="pb-16 bg-[#121114] text-[#f3ede3] min-h-screen">
      {/* 1. Hero Spotlight Carousel */}
      <Hero animeList={safeHeroAnimeList} />

      <main className="container mx-auto px-4 lg:px-12 w-full max-w-[1600px] mt-10">
        {/* Editorial Intro & Quick Anime Sub-Navigation */}
        <section className="mb-10 pb-8 border-b border-[#f3e9d6]/10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#d9a93f]">
              BROWSE · DISCOVER · GET OBSESSED
            </span>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-[#f3ede3] mt-1">
              The Anime Hub
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { label: 'Latest', href: '/anime/latest' },
              { label: 'Airing now', href: '/anime/airing' },
              { label: 'Upcoming', href: '/anime/upcoming' },
              { label: 'Popular', href: '/anime/popular' },
              { label: 'Trending', href: '/anime/trending' },
              { label: 'Top rated', href: '/anime/top-rated' },
              { label: 'Completed', href: '/anime/completed' },
              { label: 'Favourites', href: '/anime/favourites' },
              { label: 'Last 24 Hours', href: '/new/last-24-hours' },
              { label: 'Past Month', href: '/new/past-month' },
              { label: 'Simulcast', href: '/simulcast' },
              { label: 'Hindi Dub', href: '/dubbed' },
              { label: 'Genres', href: '/genres' },
              { label: 'Studios', href: '/studios' },
              { label: 'Schedule', href: '/schedule' },
              { label: 'Trailers', href: '/trailers' },
              { label: 'Awards', href: '/awards' },
            ].map((pill) => (
              <Link
                key={pill.href}
                href={pill.href}
                className="px-3.5 py-1.5 rounded-full bg-[#19171b] hover:bg-[#e8402a] border border-[#f3e9d6]/12 hover:border-[#e8402a] text-xs font-bold text-[#d9d1c5] hover:text-white transition-all"
              >
                {pill.label}
              </Link>
            ))}
          </div>
        </section>

        <div className="flex flex-col gap-14">
          {/* Official Anime Trailers */}
          <HomeTrailersClient heroAnimeList={safeHeroAnimeList} />

          {/* Trending Anime in India */}
          {safeTrendingIndia.length > 0 && (
            <SectionSlider
              title="Trending Anime in India"
              data={safeTrendingIndia as any}
              type="anime"
              viewAllLink="/anime/trending"
            />
          )}

          {/* Just Updated */}
          {todayReleases.length > 0 && (
            <SectionSlider
              title="Just Updated"
              data={todayReleases as any}
              type="anime"
              viewAllLink="/new/last-24-hours"
            />
          )}

          {/* New Episodes */}
          {todayReleases.length > 0 && <NewEpisodesList episodes={todayReleases as any} />}

          {/* Aniwaves Editorial 2-Column Hub (2x2 Featured Episodes + Top Upcoming + Top 10 + Genres Sidebar) */}
          <AniwavesEditorialSection
            latestEpisodes={todayReleases}
            trending={safeTrendingIndia}
            popular={safePopular}
            topRated={safeTopRated}
            upcoming={safeUpcoming}
            genres={safeGenres}
          />

          {/* Upcoming Seasonal Anime & Curated */}
          <ErrorBoundary sectionName="Upcoming & Curated">
            <HomeUpcomingSlidersClient />
          </ErrorBoundary>

          {/* Aniwaves Regional / Dub Discovery Band */}
          <section className="rounded-2xl bg-[#19171b] border border-[#f3e9d6]/12 p-7 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#d9a93f]">
                BROWSE BY COLLECTION
              </span>
              <h2 className="font-editorial text-2xl sm:text-3xl font-black text-[#f3ede3] mt-1">
                Explore by Language, Season &amp; Awards
              </h2>
              <p className="text-sm text-[#a8a096] mt-1.5 max-w-xl">
                Jump directly into Hindi-dubbed series, live simulcasts, airing schedules, studios &amp; yearly awards.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/dubbed"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#e8402a] hover:bg-[#d23a24] text-white text-xs font-black uppercase tracking-wider transition-colors"
              >
                <span>Hindi Dub</span>
              </Link>
              <Link
                href="/simulcast"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#121114] hover:bg-[#232027] border border-[#f3e9d6]/16 text-[#f3ede3] text-xs font-bold uppercase tracking-wider transition-colors"
              >
                <span>Simulcast</span>
              </Link>
              <Link
                href="/awards"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#121114] hover:bg-[#232027] border border-[#d9a93f]/40 text-[#d9a93f] text-xs font-bold uppercase tracking-wider transition-colors"
              >
                <span>Awards</span>
              </Link>
            </div>
          </section>

          {/* Top Picks for You */}
          {safeHeroAnimeList.length > 0 && (
            <SectionSlider
              title="Top Picks for You"
              data={safeHeroAnimeList as any}
              type="anime"
              viewAllLink="/anime/popular"
            />
          )}

          {/* Dynamic Trending/Seasonal Banner */}
          {safeHeroAnimeList.length > 0 && <HomeTrendingBanner anime={safeHeroAnimeList[0]} />}

          {/* All-Time Popular Anime & Top Lists */}
          <ErrorBoundary sectionName="Popular & Top Lists">
            <HomePopularSlidersClient currentYear={currentYear} />
          </ErrorBoundary>

          {/* Theme Zones */}
          <ErrorBoundary sectionName="Theme Zones">
            <ThemeZonesClient currentYear={currentYear} currentSeason={currentSeason} />
          </ErrorBoundary>

          {/* Top Characters & Creators */}
          <ErrorBoundary sectionName="Top Characters & Creators">
            <TopCharactersClient />
          </ErrorBoundary>

          {/* News & Articles */}
          <ErrorBoundary sectionName="News & Articles">
            <HomeNewsClient />
          </ErrorBoundary>
        </div>
      </main>
    </div>
  );
}
