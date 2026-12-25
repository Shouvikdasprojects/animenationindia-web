 
// app/series/anime/[id]/page.tsx
export const revalidate = 86400; // 24-hour Edge CDN caching to prevent Cloudflare Worker CPU limits
import { cache } from 'react';
import { notFound } from 'next/navigation';
import { 
  getAnimeFullDetails, 
  getAnimeCharacters, 
  getAniListExtraInfo, 
  getAnimeRecommendations,
  getAnimeEpisodes,
  getAnimeReviews
} from '@/lib/api';
import { fetchAnimeThemes } from '@/lib/animethemes-api';
import { dataEngine } from '@/lib/data-engine';
import { getTMDBAnimeData } from '@/lib/tmdb-api';
import { sanitizeDescription } from '@/lib/sanitize';
import AnimeDetailsContainer from '@/components/AnimeDetailsContainer';
import type { Metadata } from 'next';

interface Params {
  id: string;
}

// React cache() wrappers to deduplicate fetches between generateMetadata and AnimeDetails page component
const getCachedAnimeDetails = cache(async (id: string) => {
  return getAnimeFullDetails(id);
});

const getCachedAniListExtraInfo = cache(async (numId: number) => {
  return getAniListExtraInfo(numId);
});

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { id } = await params;
  const numId = Number(id);
  const isAnilistDirect = id.startsWith('al-') || (!isNaN(numId) && numId > 65000);
  const anilistId = isAnilistDirect ? (id.startsWith('al-') ? Number(id.replace('al-', '')) : numId) : null;

  try {
    const jikanAnime = await getCachedAnimeDetails(id);
    let extraInfo = null;
    if (!jikanAnime) {
      if (anilistId) {
        extraInfo = await getCachedAniListExtraInfo(anilistId);
      } else if (!isNaN(numId) && numId > 0) {
        extraInfo = await getCachedAniListExtraInfo(numId);
      }
    }

    if (!jikanAnime && !extraInfo) {
      return {
        title: 'Anime Not Found - Anime Nation India',
        description: 'The requested anime series could not be found.',
      };
    }

    const title = jikanAnime?.title_english || jikanAnime?.title || extraInfo?.title?.english || extraInfo?.title?.romaji || 'Anime Details';
    const rawDesc = jikanAnime?.synopsis || extraInfo?.description || 'View full anime details, episodes, and trailers on Anime Nation India.';
    const cleanDesc = sanitizeDescription(rawDesc).replace(/\s+/g, ' ').slice(0, 160);
    const cover = jikanAnime?.images?.jpg?.large_image_url || extraInfo?.coverImage?.extraLarge || extraInfo?.coverImage?.large || '/placeholder-poster.png';

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.animenationindia.online';
    const pageUrl = `${siteUrl}/series/anime/${id}`;
    const banner = extraInfo?.bannerImage || jikanAnime?.images?.webp?.large_image_url || cover;

    return {
      title: `${title} - Watch & Details | Anime Nation India`,
      description: cleanDesc,
      alternates: {
        canonical: pageUrl,
      },
      openGraph: {
        title: `${title} - Watch & Full Details | Anime Nation India`,
        description: cleanDesc,
        url: pageUrl,
        siteName: 'Anime Nation India',
        locale: 'en_US',
        type: 'video.other',
        images: [
          {
            url: banner,
            width: 1200,
            height: 630,
            alt: `${title} - Anime Nation India`,
          },
          {
            url: cover,
            width: 800,
            height: 1200,
            alt: `${title} Poster`,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        site: '@AnimeNationIndia',
        creator: '@AnimeNationIndia',
        title: `${title} - Watch & Details | Anime Nation India`,
        description: cleanDesc,
        images: [banner],
      },
    };
  } catch {
    return {
      title: 'Anime Details - Anime Nation India',
      description: 'Explore full anime details, episodes, reviews, and release schedules on Anime Nation India.',
    };
  }
}

export default async function AnimeDetails({ params }: { params: Promise<Params> }) {
  const { id } = await params;
  const numId = Number(id);
  const isAnilistDirect = id.startsWith('al-') || (!isNaN(numId) && numId > 65000);
  const anilistId = isAnilistDirect ? (id.startsWith('al-') ? Number(id.replace('al-', '')) : numId) : null;
  const malQueryId = !isNaN(numId) && numId > 0 && numId <= 65000 ? numId : null;

  // 1. Fetch anime full details first
  const jikanAnime = await getCachedAnimeDetails(id);

  // Determine effective MAL ID and AniList ID
  const effectiveMalId = (jikanAnime?.mal_id && typeof jikanAnime.mal_id === 'number' && jikanAnime.mal_id <= 65000)
    ? jikanAnime.mal_id
    : malQueryId;

  const effectiveAniListId =
    Number(jikanAnime?.anilist_id || jikanAnime?.idAniList || anilistId) || null;
  const seriesSlug = jikanAnime?.slug || id;

  // 2. Fetch extra info, episodes, characters, recommendations, themes & reviews in parallel
  const [
    extraInfoRes, 
    episodesRes,
    charactersRes, 
    recommendationsRes, 
    themesRes,
    reviewsRes,
    bfsTimelineRes
  ] = await Promise.allSettled([
    effectiveAniListId ? getCachedAniListExtraInfo(effectiveAniListId) : Promise.resolve(null),
    getAnimeEpisodes(seriesSlug),
    getAnimeCharacters(seriesSlug, effectiveAniListId || undefined),
    getAnimeRecommendations(seriesSlug, effectiveAniListId || undefined),
    seriesSlug || effectiveMalId
      ? fetchAnimeThemes(seriesSlug || effectiveMalId!, {
          title: jikanAnime?.title_english || jikanAnime?.title || '',
          image: jikanAnime?.images?.jpg?.large_image_url || '',
        })
      : Promise.resolve([]),
    getAnimeReviews(seriesSlug),
    seriesSlug ? dataEngine.getSeriesTimeline(seriesSlug) : Promise.resolve(null),
  ]);

  const extraInfo = extraInfoRes.status === 'fulfilled' ? extraInfoRes.value : null;
  const episodesData = episodesRes.status === 'fulfilled' ? episodesRes.value : [];
  const episodes = Array.isArray(episodesData) ? episodesData : ((episodesData as any)?.data || []);
  const characters = charactersRes.status === 'fulfilled' ? charactersRes.value : [];
  const recommendations = recommendationsRes.status === 'fulfilled' ? recommendationsRes.value : [];
  const themes = themesRes.status === 'fulfilled' ? themesRes.value : [];
  const reviews = reviewsRes.status === 'fulfilled' ? reviewsRes.value : [];
  const bfsTimelineData: any = bfsTimelineRes.status === 'fulfilled' ? bfsTimelineRes.value : null;
  const bfsTimelineList: any[] = Array.isArray(bfsTimelineData?.timeline) ? bfsTimelineData.timeline : [];

  // Primary data resolution: Prefer Jikan, fallback to AniList extraInfo
  let anime = jikanAnime;

  if (!anime && extraInfo) {
    const fallbackId = extraInfo.idMal || (anilistId ? `al-${anilistId}` : id);
    anime = {
      mal_id: fallbackId,
      title: extraInfo.title?.romaji || 'Unknown Title',
      title_english: extraInfo.title?.english || extraInfo.title?.romaji || 'Unknown Title',
      title_japanese: extraInfo.title?.native || '',
      synopsis: extraInfo.description || 'No synopsis available for this title.',
      images: {
        webp: { large_image_url: extraInfo.coverImage?.extraLarge || extraInfo.coverImage?.large || '' },
        jpg: { large_image_url: extraInfo.coverImage?.large || '' }
      },
      genres: extraInfo.genres ? extraInfo.genres.map((g: string, idx: number) => ({ mal_id: idx, name: g })) : [],
      score: typeof extraInfo.averageScore === 'number' && !isNaN(extraInfo.averageScore) ? extraInfo.averageScore / 10 : null,
      type: extraInfo.format || 'TV',
      season: extraInfo.seasonYear ? String(extraInfo.seasonYear) : '',
      year: extraInfo.seasonYear || null,
      trailer: extraInfo.trailer?.id && extraInfo.trailer?.site === 'youtube'
        ? { youtube_id: extraInfo.trailer.id, embed_url: `https://www.youtube.com/embed/${extraInfo.trailer.id}` }
        : null
    };
  }

  // Call notFound ONLY when neither Jikan nor AniList provides anime data
  if (!anime) {
    notFound();
  }

  // Prefer AniNexus recursive BFS anime-only chronological timeline first
  let sortedRelations: any[] =
    bfsTimelineList.length > 0
      ? bfsTimelineList.map((part: any, idx: number) => {
          const releaseParts = typeof part.releaseDate === 'string' ? part.releaseDate.split('-').map(Number) : [];
          return {
            relationType: part.isCurrent ? 'CURRENT' : part.relationType || (idx === 0 ? 'START' : 'SEQUEL'),
            node: {
              id: part.ids?.malId || part.ids?.aniId || idx + 1,
              idMal: part.ids?.malId || null,
              slug: part.slug || null,
              title: {
                english: part.partName || part.title?.english || part.title?.romaji || `Part ${idx + 1}`,
                romaji: part.title?.romaji || part.partName || `Part ${idx + 1}`,
              },
              type: 'ANIME',
              format: part.format || 'TV',
              episodes: part.episodeCount ?? null,
              coverImage: {
                large: part.images?.poster || jikanAnime?.images?.jpg?.large_image_url || '/ani-logo.png',
              },
              startDate: releaseParts.length === 3
                ? { year: releaseParts[0], month: releaseParts[1], day: releaseParts[2] }
                : part.year
                ? { year: Number(part.year), month: 1, day: 1 }
                : null,
            },
          };
        })
      : extraInfo?.relations?.edges 
      ? [...extraInfo.relations.edges]
          .filter((edge: any) => edge && edge.node)
          .sort((a: any, b: any) => {
            const getScore = (node: any) => {
              if (!node || !node.startDate) return 0;
              return (node.startDate.year || 0) * 10000 + (node.startDate.month || 0) * 100 + (node.startDate.day || 0);
            };
            return getScore(b.node) - getScore(a.node);
          })
      : [];

  // Fallback: If AniList relations are empty (e.g. AniList 403), map Jikan relations
  if (sortedRelations.length === 0 && jikanAnime?.relations && Array.isArray(jikanAnime.relations)) {
    const jikanEdges: any[] = [];
    jikanAnime.relations.forEach((relGroup: any) => {
      const relType = (relGroup.relation || 'RELATED').toUpperCase().replace(/\s+/g, '_');
      if (Array.isArray(relGroup.entry)) {
        relGroup.entry.forEach((entry: any) => {
          const isManga = entry.type === 'manga';
          jikanEdges.push({
            relationType: relType,
            node: {
              id: entry.mal_id,
              idMal: entry.mal_id,
              title: { english: entry.name, romaji: entry.name },
              type: isManga ? 'MANGA' : 'ANIME',
              format: isManga ? 'MANGA' : 'TV',
              coverImage: {
                large: '/placeholder-poster.png',
              },
              startDate: null
            }
          });
        });
      }
    });
    sortedRelations = jikanEdges;
  }

  // Fallback 1B: Map AniNexus top-level relations (real franchise slugs, relationTypes & posters)
  if (sortedRelations.length === 0 && Array.isArray(jikanAnime?.raw?.relations) && jikanAnime.raw.relations.length > 0) {
    sortedRelations = jikanAnime.raw.relations.map((rel: any, idx: number) => {
      const isManga = String(rel.type || '').toUpperCase() === 'MANGA' || String(rel.format || '').toUpperCase() === 'MANGA' || String(rel.format || '').toUpperCase() === 'NOVEL';
      return {
        relationType: String(rel.relationType || 'RELATED').toUpperCase().replace(/\s+/g, '_'),
        node: {
          id: rel.idMal || rel.id || idx + 1,
          idMal: rel.idMal || null,
          slug: rel.slug || null,
          title: {
            english: rel.title || 'Related Entry',
            romaji: rel.title || 'Related Entry',
          },
          type: isManga ? 'MANGA' : 'ANIME',
          format: rel.format || (isManga ? 'MANGA' : 'TV'),
          coverImage: {
            large: rel.image || '/placeholder-poster.png',
          },
          startDate: rel.year ? { year: Number(rel.year), month: 1, day: 1 } : null,
        },
      };
    });
  }

  // Fallback 2: Map AniNexus timeline (seasons, movies, OVAs) into relations for Watch Order
  if (sortedRelations.length === 0 && Array.isArray(jikanAnime?.raw?.timeline)) {
    const fallbackPoster = jikanAnime?.images?.jpg?.large_image_url || jikanAnime?.images?.webp?.large_image_url || '/ani-logo.png';
    const tlList = [...jikanAnime.raw.timeline].sort((a: any, b: any) => (Number(a.year) || 9999) - (Number(b.year) || 9999));
    const aniIds = tlList
      .map((tl: any) => Number(tl.ids?.aniId))
      .filter((n: number) => !Number.isNaN(n) && n > 0);
    const posterMap = new Map<number, string>();
    if (aniIds.length > 0) {
      try {
        const alRes = await fetch('https://graphql.anilist.co', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            query: `query($ids:[Int]){Page(perPage:50){media(id_in:$ids,type:ANIME){id coverImage{extraLarge large}}}}`,
            variables: { ids: aniIds.slice(0, 50) },
          }),
          next: { revalidate: 86400 },
          signal: AbortSignal.timeout(4000),
        });
        if (alRes.ok) {
          const alJson = await alRes.json();
          for (const m of alJson?.data?.Page?.media || []) {
            const img = m?.coverImage?.extraLarge || m?.coverImage?.large;
            if (m?.id && img) posterMap.set(Number(m.id), img);
          }
        }
      } catch {}
    }

    sortedRelations = tlList.map((tl: any, idx: number) => ({
      relationType: tl.isCanon === false ? 'SIDE_STORY' : idx === 0 ? 'START' : 'SEQUEL',
      node: {
        id: tl.ids?.malId || tl.ids?.aniId || idx + 1,
        idMal: tl.ids?.malId || null,
        slug: tl.slug || null,
        title: {
          english: tl.partName || tl.title || `Part ${idx + 1}`,
          romaji: tl.partName || tl.title || `Part ${idx + 1}`,
        },
        type: 'ANIME',
        format: tl.format || 'TV',
        episodes: tl.episodeCount || null,
        coverImage: {
          large: tl.images?.poster || posterMap.get(Number(tl.ids?.aniId)) || fallbackPoster,
        },
        startDate: tl.year ? { year: Number(tl.year), month: 1, day: 1 } : null,
      },
    }));
  }

  // Fetch TMDB data (Audio languages, Worldwide translations, Transparent ClearArt Logo, Watch Providers)
  const searchTitle = anime.title_english || anime.title || extraInfo?.title?.english || extraInfo?.title?.romaji || '';
  const animeYear = anime.year || extraInfo?.seasonYear;
  const tmdbData = await getTMDBAnimeData(searchTitle, animeYear);

  return (
    <AnimeDetailsContainer
      anime={anime}
      extraInfo={extraInfo}
      characters={characters}
      episodes={episodes}
      recommendations={recommendations}
      relations={sortedRelations}
      themes={themes}
      tmdbData={tmdbData}
      reviews={reviews}
    />
  );
}
