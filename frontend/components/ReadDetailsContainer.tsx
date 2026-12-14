 
import { notFound } from 'next/navigation';
import {
  getMangaFullDetails,
  getMangaCharacters,
  getAniListMangaExtraInfo,
  getMangaRecommendations,
} from '../lib/api';
import Link from 'next/link';
import { ChevronRight, Trophy } from 'lucide-react';
import MangaHeroV2 from './MangaHeroV2';
import OfficialReadingSources from './OfficialReadingSources';
import MangaCharactersCast from './MangaCharactersCast';
import MangaFranchiseUniverse from './MangaFranchiseUniverse';
import AniwavesReadingCard from './AniwavesReadingCard';
import { searchMangaJikan } from '../lib/api';

export interface ReadDetailsContainerProps {
  id: string;
  categoryHint?: 'manhwa' | 'manga' | 'manhua' | 'novel' | 'webnovel';
}

export default async function ReadDetailsContainer({
  id,
  categoryHint,
}: ReadDetailsContainerProps) {
  const numId = Number(id);
  const isNumeric = !isNaN(numId) && numId > 0;

  // 1. Parallel Data Fetching across AniNexus & AniList
  const [manga, characters, extraInfo, recommendations, popularSideRes] = await Promise.all([
    getMangaFullDetails(id).catch(() => null),
    getMangaCharacters(id).catch(() => []),
    isNumeric ? getAniListMangaExtraInfo(numId).catch(() => null) : Promise.resolve(null),
    getMangaRecommendations(id).catch(() => []),
    searchMangaJikan('', 1, categoryHint || 'manga').catch(() => ({ media: [] })),
  ]);

  if (!manga && !extraInfo) {
    notFound();
  }

  // Determine origin and medium
  const rawCountry = (extraInfo?.countryOfOrigin || manga?.countryOfOrigin || '').toUpperCase();
  const rawFormat = (extraInfo?.format || manga?.format || manga?.type || '').toUpperCase();

  let detectedCategory: 'manhwa' | 'manga' | 'manhua' | 'novel' | 'webnovel' = categoryHint || 'manga';
  if (categoryHint === 'webnovel') {
    detectedCategory = 'webnovel';
  } else if (rawCountry === 'KR' || rawFormat === 'MANHWA' || rawFormat.includes('MANHWA')) {
    detectedCategory = 'manhwa';
  } else if (rawCountry === 'CN' || rawFormat === 'MANHUA' || rawFormat.includes('MANHUA')) {
    detectedCategory = 'manhua';
  } else if (rawFormat === 'NOVEL' || rawFormat === 'LIGHT NOVEL' || rawFormat.includes('NOVEL')) {
    detectedCategory = 'novel';
  } else if (categoryHint) {
    detectedCategory = categoryHint;
  }

  const effectiveManga = manga || {
    mal_id: extraInfo?.idMal || id,
    title: extraInfo?.title?.romaji || 'Unknown Title',
    title_english: extraInfo?.title?.english || extraInfo?.title?.romaji || 'Unknown Title',
    title_japanese: extraInfo?.title?.native || '',
    synopsis: extraInfo?.description || '',
    images: {
      webp: { large_image_url: extraInfo?.coverImage?.extraLarge || extraInfo?.coverImage?.large || '' },
      jpg: { large_image_url: extraInfo?.coverImage?.large || '' },
    },
    type: extraInfo?.format || (detectedCategory === 'manhwa' ? 'MANHWA' : detectedCategory === 'manhua' ? 'MANHUA' : detectedCategory === 'novel' ? 'NOVEL' : 'MANGA'),
    countryOfOrigin: extraInfo?.countryOfOrigin || (detectedCategory === 'manhwa' ? 'KR' : detectedCategory === 'manhua' ? 'CN' : 'JP'),
    status: extraInfo?.status || 'Publishing',
    chapters: (extraInfo as any)?.chapters || null,
    volumes: (extraInfo as any)?.volumes || null,
    score: extraInfo?.averageScore ? extraInfo.averageScore / 10 : null,
  };

  const rawEng =
    effectiveManga.title_english ||
    extraInfo?.title?.english ||
    (typeof effectiveManga.title === 'object'
      ? effectiveManga.title?.english || effectiveManga.title?.romaji
      : effectiveManga.title) ||
    'Manga Title';
  const englishTitle = typeof rawEng === 'string' ? rawEng : 'Manga Title';

  const mangaId = effectiveManga.mal_id || id;
  const totalChapters = effectiveManga.chapters || (extraInfo as any)?.chapters || null;

  // 2. Relations (Anime Adaptations, Prequels, Sequels)
  const relationsList = (effectiveManga.relations || []).length > 0
    ? effectiveManga.relations
    : (extraInfo?.relations?.edges || []).map((e: any) => ({
        relationType: e.relationType,
        entry: [
          {
            id: e.node.idMal || e.node.id,
            mal_id: e.node.idMal || e.node.id,
            name: e.node.title?.english || e.node.title?.romaji || 'Related Title',
            type: e.node.type || 'anime',
            format: e.node.format,
            coverImage: { large: e.node.coverImage?.large || e.node.coverImage?.extraLarge },
          },
        ],
      }));

  // 3. Recommendations
  const safeRecommendations = (recommendations || []).map((rec: any, idx: number) => {
    const titleEng =
      rec.targetTitle ||
      rec.entry?.title ||
      (typeof rec.title === 'object' ? rec.title?.english || rec.title?.romaji : rec.title) ||
      'Title';
    const cover =
      rec.targetPoster ||
      rec.images?.poster ||
      rec.entry?.images?.webp?.large_image_url ||
      rec.entry?.images?.jpg?.large_image_url ||
      rec.coverImage?.extraLarge ||
      rec.coverImage?.large ||
      '/placeholder-poster.png';

    const rawRecFmt = String(rec.targetFormat || rec.format || 'MANGA').toUpperCase();
    let recFormat = rawRecFmt;
    if (rec.countryOfOrigin === 'KR' || rawRecFmt === 'MANHWA') recFormat = 'MANHWA';
    else if (rec.countryOfOrigin === 'CN' || rawRecFmt === 'MANHUA') recFormat = 'MANHUA';
    else if (rawRecFmt === 'NOVEL' || rawRecFmt === 'LIGHT_NOVEL') recFormat = 'LIGHT NOVEL';

    const slug = rec.targetSlug || rec.slug || null;
    const numericId = rec.entry?.mal_id || (typeof rec.id === 'number' ? rec.id : idx + 1);

    return {
      id: numericId,
      idMal: numericId,
      slug,
      title: { english: titleEng, romaji: titleEng },
      coverImage: { large: cover, extraLarge: cover },
      format: recFormat,
      type: recFormat,
      countryOfOrigin:
        rec.countryOfOrigin ||
        (recFormat === 'MANHWA'
          ? 'KR'
          : recFormat === 'MANHUA'
          ? 'CN'
          : recFormat === 'MANGA'
          ? 'JP'
          : detectedCategory === 'manhwa'
          ? 'KR'
          : detectedCategory === 'manhua'
          ? 'CN'
          : 'JP'),
      averageScore: typeof rec.targetScore === 'number' ? rec.targetScore : null,
    };
  });

  const mediumBasePath =
    detectedCategory === 'manhwa'
      ? '/manhwa'
      : detectedCategory === 'manhua'
      ? '/manhua'
      : detectedCategory === 'webnovel'
      ? '/webnovels'
      : detectedCategory === 'novel'
      ? '/novels'
      : '/manga';
  const mediumLabel =
    detectedCategory === 'manhwa'
      ? 'Manhwa'
      : detectedCategory === 'manhua'
      ? 'Manhua'
      : detectedCategory === 'webnovel'
      ? 'Web Novels'
      : detectedCategory === 'novel'
      ? 'Light Novels'
      : 'Manga';

  const bannerImage =
    extraInfo?.bannerImage ||
    effectiveManga.bannerImage ||
    effectiveManga.images?.webp?.large_image_url ||
    effectiveManga.images?.jpg?.large_image_url ||
    '';

  const getRecHref = (rec: any) => {
    const fmt = String(rec.format || rec.type || '').toUpperCase();
    const country = String(rec.countryOfOrigin || '').toUpperCase();
    const slugOrId = rec.slug || rec.idMal || rec.id;
    if (country === 'KR' || fmt === 'MANHWA') return `/manhwa/${slugOrId}`;
    if (country === 'CN' || fmt === 'MANHUA') return `/manhua/${slugOrId}`;
    if (fmt === 'NOVEL' || fmt === 'LIGHT NOVEL') return `/novels/${slugOrId}`;
    return `/manga/${slugOrId}`;
  };

  return (
    <div className="relative min-h-screen bg-[#121114] text-[#f3ede3] selection:bg-[#e8402a] selection:text-white pt-24 pb-24 overflow-x-hidden">
      {/* Aniwaves Full-Width Top Backdrop behind Header + Breadcrumb + Hero */}
      {bannerImage && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[600px] overflow-hidden z-0">
          <img
            src={bannerImage}
            alt=""
            className="w-full h-full object-cover object-center opacity-28 blur-[2px] scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#121114]/55 via-[#121114]/82 to-[#121114]" />
        </div>
      )}

      {/* 1. Flush-Left Aniwaves Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 pt-2 pb-5 flex items-center gap-2 text-xs font-medium text-[#a8a096]"
      >
        <Link href="/home" className="hover:text-[#f3ede3] transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link href={mediumBasePath} className="hover:text-[#f3ede3] transition-colors lowercase">
          {mediumLabel}
        </Link>
        <span>/</span>
        <span className="text-[#f3ede3] truncate max-w-[280px]">{englishTitle}</span>
      </nav>

      {/* 2. Aniwaves 2-Column Editorial Layout from the Top */}
      <main className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-9 items-start">
        {/* Left Main Column */}
        <div className="order-2 lg:order-1 flex flex-col gap-10 min-w-0">
          <MangaHeroV2 manga={effectiveManga} extraInfo={extraInfo} />

          {/* CH.01 Chapters / Official Reading Sources */}
          <OfficialReadingSources
            title={englishTitle}
            category={detectedCategory === 'webnovel' ? 'novel' : detectedCategory}
          />

          {/* Characters & Creators */}
          <MangaCharactersCast
            characters={characters}
            authors={effectiveManga.authors || effectiveManga.raw?.creators || effectiveManga.creators || []}
          />

          {/* Franchise Universe & Anime Adaptations */}
          <MangaFranchiseUniverse relations={relationsList} />

          {/* CH.02 Recommended for you (Aniwaves 4-col editorial grid) */}
          {safeRecommendations.length > 0 && (
            <section className="pt-2">
              <div className="flex items-end justify-between gap-4 mb-5">
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-center pr-3 border-r-2 border-[#e8402a] leading-none">
                    <span className="text-[10px] font-black tracking-[0.14em] text-[#d9a93f]">CH.02</span>
                  </div>
                  <div>
                    <h2 className="font-editorial text-xl sm:text-2xl font-black text-[#f3ede3] leading-tight">
                      Recommended for you
                    </h2>
                  </div>
                </div>
                <Link
                  href={`${mediumBasePath}/popular`}
                  className="text-xs font-bold text-[#d9a93f] hover:underline inline-flex items-center gap-1"
                >
                  View all <ChevronRight size={14} />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-4 gap-y-7">
                {safeRecommendations.slice(0, 12).map((rec: any, idx: number) => {
                  const recTitle = rec.title?.english || rec.title?.romaji || 'Title';
                  const recScore =
                    typeof rec.averageScore === 'number' && rec.averageScore > 0
                      ? (rec.averageScore > 10 ? rec.averageScore / 10 : rec.averageScore).toFixed(1)
                      : null;
                  return (
                    <AniwavesReadingCard
                      key={`${rec.slug || rec.id}-${idx}`}
                      item={{
                        id: rec.id,
                        slug: rec.slug,
                        title: recTitle,
                        poster: rec.coverImage?.extraLarge || rec.coverImage?.large || '/ani-logo.png',
                        score: recScore,
                        format: rec.format || 'MANGA',
                        status: rec.status || 'FINISHED',
                        year: rec.releaseYear || null,
                        genres: Array.isArray(rec.genres) ? rec.genres : [],
                        description: `Explore details & official reading sources for ${recTitle}.`,
                        href: getRecHref(rec),
                      }}
                    />
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Right Sidebar: Information Card + CH.03 Popular Top 5 */}
        <aside className="order-1 lg:order-2 flex flex-col gap-7">
          <div className="rounded-[8px] bg-[#19171b] border border-[#f3e9d6]/12 p-5">
            <h3 className="text-sm font-black text-[#f3ede3] mb-3.5 pb-2.5 border-b border-[#f3e9d6]/10">
              {mediumLabel} information
            </h3>
            <dl className="flex flex-col gap-2 text-xs text-[#a8a096]">
              {(effectiveManga.title_japanese || effectiveManga.title?.native || extraInfo?.title?.native) && (
                <div>
                  <dt className="inline">Japanese: </dt>
                  <dd className="inline text-[#f3ede3] font-semibold">
                    {effectiveManga.title_japanese || effectiveManga.title?.native || extraInfo?.title?.native}
                  </dd>
                </div>
              )}
              {(effectiveManga.title?.romaji || extraInfo?.title?.romaji) && (
                <div>
                  <dt className="inline">Romaji: </dt>
                  <dd className="inline text-[#f3ede3] font-semibold">
                    {effectiveManga.title?.romaji || extraInfo?.title?.romaji}
                  </dd>
                </div>
              )}
              <div>
                <dt className="inline">Status: </dt>
                <dd className="inline text-[#f3ede3] font-semibold">{effectiveManga.status || 'Publishing'}</dd>
              </div>
              <div>
                <dt className="inline">Format: </dt>
                <dd className="inline text-[#f3ede3] font-semibold">{rawFormat || mediumLabel.toUpperCase()}</dd>
              </div>
              {(effectiveManga.startDate?.year || effectiveManga.releaseYear || effectiveManga.year) && (
                <div>
                  <dt className="inline">Aired: </dt>
                  <dd className="inline text-[#f3ede3] font-semibold">
                    {effectiveManga.startDate?.year || effectiveManga.releaseYear || effectiveManga.year}
                  </dd>
                </div>
              )}
              {effectiveManga.endDate?.year && (
                <div>
                  <dt className="inline">Finished: </dt>
                  <dd className="inline text-[#f3ede3] font-semibold">{effectiveManga.endDate.year}</dd>
                </div>
              )}
              {totalChapters && (
                <div>
                  <dt className="inline">Chapters: </dt>
                  <dd className="inline text-[#f3ede3] font-semibold">{totalChapters}</dd>
                </div>
              )}
              {(effectiveManga.averageScore || effectiveManga.score) && (
                <div>
                  <dt className="inline">Score: </dt>
                  <dd className="inline text-[#f3ede3] font-semibold">
                    {(() => {
                      const raw = Number(effectiveManga.averageScore || effectiveManga.score);
                      return `${(raw > 10 ? raw / 10 : raw).toFixed(1)} / 10 · AniList`;
                    })()}
                  </dd>
                </div>
              )}
              {Array.isArray(effectiveManga.genres) && effectiveManga.genres.length > 0 && (
                <div className="pt-2 mt-1 border-t border-[#f3e9d6]/10">
                  <dt className="text-[#a8a096] mb-2">Genres:</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {effectiveManga.genres.slice(0, 6).map((g: any, idx: number) => {
                      const name = typeof g === 'string' ? g : g.name;
                      return (
                        <Link
                          key={`${name}-${idx}`}
                          href={`${mediumBasePath}/popular?genre=${encodeURIComponent(name)}`}
                          className="px-2.5 py-1 rounded-[4px] bg-[#211e23] hover:bg-[#2b272d] text-[11px] font-semibold text-[#d9d1c5] hover:text-[#f3ede3] border border-[#f3e9d6]/12 transition-colors"
                        >
                          {name}
                        </Link>
                      );
                    })}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          {Array.isArray(popularSideRes?.media) && popularSideRes.media.length > 0 && (
            <div className="flex flex-col gap-3">
              <div className="flex items-end justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="pr-2.5 border-r-2 border-[#e8402a] leading-none">
                    <span className="text-[10px] font-black tracking-[0.14em] text-[#d9a93f]">CH.03</span>
                  </div>
                  <h3 className="font-editorial text-lg font-black text-[#f3ede3] leading-tight">
                    Popular {mediumLabel.toLowerCase()}
                  </h3>
                </div>
                <Link href={`${mediumBasePath}/popular`} className="text-[11px] font-bold text-[#d9a93f] hover:underline shrink-0">
                  View all &gt;
                </Link>
              </div>

              <div className="flex flex-col gap-2.5">
                {popularSideRes.media.slice(0, 5).map((item: any, idx: number) => {
                  const t = typeof item.title === 'string' ? item.title : item.title?.english || item.title?.romaji || 'Title';
                  const p = item.bannerImage || item.coverImage?.extraLarge || item.coverImage?.large || item.images?.cover || '/ani-logo.png';
                  const thumb = item.coverImage?.large || item.images?.cover || '/ani-logo.png';
                  const seg =
                    detectedCategory === 'novel'
                      ? 'novels'
                      : detectedCategory === 'webnovel'
                      ? 'webnovels'
                      : detectedCategory;
                  const metaText = `${item.format || mediumLabel.toUpperCase()} · ${
                    String(item.status || '').toUpperCase() === 'RELEASING'
                      ? 'Currently releasing'
                      : item.releaseYear || item.startDate?.year || 'Published'
                  }`;

                  if (idx === 0) {
                    return (
                      <Link
                        key={item.slug || idx}
                        href={`/${seg}/${item.slug || item.id}`}
                        className="relative h-[156px] rounded-[6px] overflow-hidden border border-[#f3e9d6]/12 hover:border-[#d9a93f]/60 group block"
                      >
                        <img src={p} alt={t} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
                        <div className="absolute bottom-3 left-3 right-3">
                          <p className="text-sm font-black text-[#f3ede3] group-hover:text-[#d9a93f] truncate">{t}</p>
                          <p className="text-[11px] text-[#d9d1c5]">{metaText}</p>
                        </div>
                      </Link>
                    );
                  }

                  return (
                    <Link
                      key={item.slug || idx}
                      href={`/${seg}/${item.slug || item.id}`}
                      className="flex items-center gap-3 p-2.5 rounded-[6px] bg-[#19171b] border border-[#f3e9d6]/10 hover:border-[#d9a93f]/50 transition-colors group"
                    >
                      <img src={thumb} alt={t} loading="lazy" className="w-[55px] h-[77px] rounded-[4px] object-cover shrink-0 bg-[#211e23]" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#f3ede3] group-hover:text-[#d9a93f] line-clamp-2 leading-snug">{t}</p>
                        <p className="text-[11px] text-[#a8a096] mt-1">{metaText}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </aside>
      </main>
    </div>
  );
}
