const ANINEXUS_BASE =
  process.env.NEXT_PUBLIC_ANINEXUS_URL ||
  process.env.ANINEXUS_API_URL ||
  'https://ani-nexus.onrender.com';

const INTERNAL_KEY =
  process.env.ANINEXUS_INTERNAL_KEY || 'ani_internal_animenationindia_2026_x99';

export async function nexusFetch<T = any>(
  path: string,
  revalidateSeconds = 300
): Promise<T | null> {
  try {
    const url = `${ANINEXUS_BASE}${path.startsWith('/') ? path : `/${path}`}`;
    const res = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'x-aninexus-internal-key': INTERNAL_KEY,
      },
      next: { revalidate: revalidateSeconds },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data ?? json;
  } catch {
    return null;
  }
}

export async function nexusFetchRaw<T = any>(
  path: string,
  revalidateSeconds = 300
): Promise<T | null> {
  try {
    const url = `${ANINEXUS_BASE}${path.startsWith('/') ? path : `/${path}`}`;
    const res = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'x-aninexus-internal-key': INTERNAL_KEY,
      },
      next: { revalidate: revalidateSeconds },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export function normalizeAnimeToMedia(f: any): any {
  if (!f) return null;
  const tl0 = f.timeline?.[0] || {};
  const malId = f.malId || f.ids?.malId || tl0.ids?.malId || null;
  const aniId = f.aniId || f.ids?.aniId || tl0.ids?.aniId || null;
  const primaryId = malId || aniId || f.id || f.slug || '';
  const scoreRaw =
    f.scores?.weightedAverage ??
    tl0.scores?.combinedAverage ??
    f.scores?.mal?.score ??
    f.scores?.anilist?.score ??
    f.averageScore;
  const averageScore =
    typeof scoreRaw === 'number'
      ? scoreRaw > 10
        ? Math.round(scoreRaw)
        : Math.round(scoreRaw * 10)
      : null;

  const titlePrimary = f.titles?.primary || f.titles?.english || f.title?.primary || f.title?.english || f.title?.romaji || (typeof f.title === 'string' ? f.title : '') || f.slug || 'Anime';
  const titleRomaji = f.titles?.romaji || f.title?.romaji || titlePrimary;
  const fallbackSlug = titlePrimary
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80);

  const coverStr =
    (typeof f.coverImage === 'string' ? f.coverImage : f.coverImage?.extraLarge || f.coverImage?.large) ||
    f.images?.poster ||
    f.images?.cover ||
    '/ani-logo.png';
  const coverLarge =
    (typeof f.coverImage === 'string' ? f.coverImage : f.coverImage?.large || f.coverImage?.extraLarge) ||
    f.images?.poster ||
    f.images?.cover ||
    '/ani-logo.png';

  return {
    id: Number(primaryId) || 0,
    idMal: malId ? Number(malId) : null,
    slug: f.slug || (malId ? `${fallbackSlug}-${malId}` : fallbackSlug || 'anime'),
    title: {
      english: titlePrimary,
      romaji: titleRomaji,
      native: f.titles?.native || f.title?.native || '',
    },
    coverImage: {
      large: coverLarge,
      extraLarge: coverStr,
      color: f.images?.color || '#ff4dd2',
    },
    bannerImage: f.images?.backdrop || f.bannerImage || coverStr || null,
    logoImage: f.images?.logo || null,
    averageScore,
    format: f.format || tl0.format || 'TV',
    status: f.status || tl0.status || 'FINISHED',
    episodes: f.totalEpisodes || tl0.episodeCount || tl0.episodes || f.episodes || null,
    seasonYear: f.startYear || tl0.year || f.seasonYear || null,
    season: f.season || tl0.season || null,
    genres: Array.isArray(f.classification?.genres)
      ? f.classification.genres.map((g: any) => (typeof g === 'string' ? g : g.name)).filter(Boolean)
      : Array.isArray(f.genres)
        ? f.genres.map((g: any) => (typeof g === 'string' ? g : g.name)).filter(Boolean)
        : [],
    description: f.overview || f.synopsis || f.description || '',
    dubAvailability: f.dubAvailability || tl0.languages || null,
    hasHindiDub: Boolean(f.dubAvailability?.hasHindiDub || tl0.languages?.audioDubs?.includes?.('Hindi')),
    hasEnglishDub: Boolean(f.dubAvailability?.hasEnglishDub || tl0.languages?.audioDubs?.includes?.('English')),
  };
}

export function normalizeMangaToMedia(m: any): any {
  if (!m) return null;
  const primaryId = m.ids?.malId || m.ids?.aniId || m.id || m.slug;
  const scoreRaw = m.scores?.weightedAverage ?? m.scores?.mal?.score ?? m.scores?.anilist?.score ?? m.averageScore;
  const averageScore =
    typeof scoreRaw === 'number'
      ? scoreRaw > 10
        ? Math.round(scoreRaw)
        : Math.round(scoreRaw * 10)
      : null;

  const titlePrimary = m.titles?.primary || m.titles?.english || m.title?.english || m.slug || 'Manga';
  return {
    id: primaryId,
    slug: m.slug || String(primaryId),
    title: {
      english: titlePrimary,
      romaji: m.titles?.romaji || m.title?.romaji || titlePrimary,
      native: m.titles?.native || '',
    },
    coverImage: {
      large: m.images?.cover || m.images?.poster || m.coverImage?.large || '/ani-logo.png',
      extraLarge: m.images?.cover || m.images?.poster || m.coverImage?.extraLarge || m.images?.cover || '/ani-logo.png',
    },
    bannerImage: m.images?.banner || m.images?.backdrop || m.bannerImage || null,
    averageScore,
    type: m.type || 'MANGA',
    format: m.type || m.format || 'MANGA',
    chapters: m.chapters || null,
    volumes: m.volumes || null,
    status: m.status || 'FINISHED',
    releaseYear: m.releaseYear || m.startYear || null,
    genres: Array.isArray(m.genres) ? m.genres.map((g: any) => (typeof g === 'string' ? g : g.name)).filter(Boolean) : [],
    description: m.synopsis || m.overview || m.description || '',
    isAdult: Boolean(m.isAdult),
  };
}

export const dataEngine = {
  // Anime & Franchises
  getTopAnime: (
    type: 'popular' | 'trending' | 'rated' | 'movies' | 'airing' | 'upcoming' | 'latest' | 'updated' | 'favourites' = 'trending',
    limit = 24,
    page = 1,
    source: 'combined' | 'mal' | 'anilist' = 'combined'
  ) =>
    nexusFetch(`/api/v1/top?type=${type}&limit=${limit}&page=${page}&source=${source}`, 300),
  getSeasonNow: (limit = 24) => nexusFetch(`/api/v1/seasons/now?limit=${limit}`, 300),
  getSeasonUpcoming: (limit = 24) => nexusFetch(`/api/v1/seasons/upcoming?limit=${limit}`, 300),
  getSeasonByYear: (year: number, season: string, limit = 24) =>
    nexusFetch(`/api/v1/seasons/${year}/${season}?limit=${limit}`, 600),
  getSeries: (slug: string) => nexusFetch(`/api/v1/series/${encodeURIComponent(slug)}`, 300),
  getSeriesTimeline: (slug: string) => nexusFetch(`/api/v1/series/${encodeURIComponent(slug)}/timeline`, 600),
  getSeriesThemes: (slug: string) => nexusFetch(`/api/v1/series/${encodeURIComponent(slug)}/themes`, 3600),
  getCommunityAwardsByYear: (year: number) => nexusFetch(`/api/v1/awards/${year}/community`, 3600),
  getMangaEnrichment: (idOrSlug: string) =>
    nexusFetch(`/api/v1/manga/${encodeURIComponent(idOrSlug)}/enrichment`, 3600),
  searchMangaExternal: (q: string, limit = 10) =>
    nexusFetch(`/api/v1/manga/external/search?q=${encodeURIComponent(q)}&limit=${limit}`, 600),
  getSeriesEpisodes: (slug: string) => nexusFetch(`/api/v1/series/${encodeURIComponent(slug)}/episodes`, 300),
  getSeriesCharacters: (slug: string) => nexusFetch(`/api/v1/series/${encodeURIComponent(slug)}/characters`, 600),
  getSeriesStaff: (slug: string) => nexusFetch(`/api/v1/series/${encodeURIComponent(slug)}/staff`, 600),
  getSeriesReviews: (slug: string) => nexusFetch(`/api/v1/series/${encodeURIComponent(slug)}/reviews`, 600),
  getSeriesRecommendations: (slug: string) =>
    nexusFetch(`/api/v1/series/${encodeURIComponent(slug)}/recommendations`, 600),
  getSeriesAdaptations: (slug: string) =>
    nexusFetch(`/api/v1/series/${encodeURIComponent(slug)}/adaptations`, 600),
  getAnimeDetails: (slugOrId: string) => nexusFetch(`/api/v1/anime/${encodeURIComponent(slugOrId)}`, 300),
  getAnimeLanguages: (slugOrId: string) =>
    nexusFetch(`/api/v1/anime/${encodeURIComponent(slugOrId)}/languages`, 600),

  // Manga, Manhwa, Manhua & Light Novels
  getMangaList: (params: { q?: string; type?: string; status?: string; genre?: string; sort?: string; page?: number; limit?: number; isAdult?: boolean } = {}) => {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.type) qs.set('type', params.type);
    if (params.status) qs.set('status', params.status);
    if (params.genre) qs.set('genre', params.genre);
    if (params.sort) qs.set('sort', params.sort);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    if (params.isAdult) qs.set('isAdult', 'true');
    return nexusFetch(`/api/v1/manga?${qs.toString()}`, 300);
  },
  getMangaTypes: () => nexusFetch(`/api/v1/manga/types`, 1800),
  getTopManga: (type: 'popular' | 'trending' | 'rated' = 'popular', limit = 24) =>
    nexusFetch(`/api/v1/manga/top?type=${type}&limit=${limit}`, 300),
  getMangaByType: (type: 'manga' | 'manhwa' | 'manhua' | 'novels', page = 1, limit = 24) =>
    nexusFetch(`/api/v1/manga/${type}?page=${page}&limit=${limit}`, 300),
  getMangaDetails: (idOrSlug: string) => nexusFetch(`/api/v1/manga/${encodeURIComponent(idOrSlug)}`, 300),
  getMangaChapters: (idOrSlug: string, limit = 50, language = 'en') =>
    nexusFetch(`/api/v1/manga/${encodeURIComponent(idOrSlug)}/chapters?limit=${limit}&language=${language}`, 300),
  getMangaCharacters: (idOrSlug: string) =>
    nexusFetch(`/api/v1/manga/${encodeURIComponent(idOrSlug)}/characters`, 600),
  getMangaReviews: (idOrSlug: string) =>
    nexusFetch(`/api/v1/manga/${encodeURIComponent(idOrSlug)}/reviews`, 600),
  getMangaRecommendations: (idOrSlug: string) =>
    nexusFetch(`/api/v1/manga/${encodeURIComponent(idOrSlug)}/recommendations`, 600),
  getMangaAdaptations: (idOrSlug: string) =>
    nexusFetch(`/api/v1/manga/${encodeURIComponent(idOrSlug)}/adaptations`, 600),

  // Unified Search, Suggest, Filter, Genres, Studios
  searchAll: (q: string, limit = 20) =>
    nexusFetch(`/api/v1/search?q=${encodeURIComponent(q)}&limit=${limit}`, 120),
  searchSuggest: (q: string, limit = 10) =>
    nexusFetch(`/api/v1/search/suggest?q=${encodeURIComponent(q)}&limit=${limit}`, 120),
  filterMedia: (queryString: string) => nexusFetch(`/api/v1/filter?${queryString}`, 300),
  getGenres: () => nexusFetch(`/api/v1/genres`, 3600),
  getStudios: (page = 1, limit = 50) => nexusFetch(`/api/v1/studios?page=${page}&limit=${limit}`, 900),
  getStudioDetails: (slug: string, page = 1, limit = 24) =>
    nexusFetch(`/api/v1/studios/${encodeURIComponent(slug)}?page=${page}&limit=${limit}`, 900),

  // Characters & Staff
  searchCharacters: (q: string, page = 1, limit = 24) =>
    nexusFetch(`/api/v1/characters/search?q=${encodeURIComponent(q)}&page=${page}&limit=${limit}`, 300),
  getCharacter: (idOrSlug: string) => nexusFetch(`/api/v1/characters/${encodeURIComponent(idOrSlug)}`, 600),
  searchStaff: (q: string, page = 1, limit = 24) =>
    nexusFetch(`/api/v1/staff/search?q=${encodeURIComponent(q)}&page=${page}&limit=${limit}`, 300),
  getStaff: (idOrSlug: string) => nexusFetch(`/api/v1/staff/${encodeURIComponent(idOrSlug)}`, 600),

  // News, Articles, Schedule, Trailers, Awards, Health
  getNews: (limit = 30) => nexusFetch(`/api/v1/news?limit=${limit}`, 180),
  getArticles: (limit = 30) => nexusFetch(`/api/v1/articles?limit=${limit}`, 180),
  getSchedule: () => nexusFetch(`/api/v1/schedule`, 300),
  getTrailers: (limit = 20) => nexusFetch(`/api/v1/trailers?limit=${limit}`, 300),
  getLatestAwards: () => nexusFetch(`/api/v1/awards/latest`, 3600),
  getAwardsByYear: (year: number) => nexusFetch(`/api/v1/awards/${year}`, 3600),
  getHealthDetailed: () => nexusFetchRaw(`/health/detailed`, 60),
};
