// lib/api.ts
// Unified AniNexus API Engine Adapter — 100% powered by AniNexus REST API (zero direct external API calls)

import { DEFAULT_GENRES_LIST } from './genres-data';
import { dataEngine, normalizeAnimeToMedia, normalizeMangaToMedia } from './data-engine';
import {
  getOfficialMALAnimeDetails,
  getOfficialMALMangaDetails,
  getOfficialMALRecommendations,
  getOfficialMALRankings,
  searchOfficialMAL,
} from './mal-api';

export {
  getOfficialMALAnimeDetails,
  getOfficialMALMangaDetails,
  getOfficialMALRecommendations,
  getOfficialMALRankings,
  searchOfficialMAL,
};

export const GLOBAL_CACHE_TIME = 21600;

export interface AniListMedia {
  id: number;
  idMal: number | null;
  slug?: string;
  title: {
    english: string | null;
    romaji: string;
    native?: string | null;
  };
  coverImage: {
    extraLarge?: string;
    large: string;
  };
  bannerImage: string | null;
  description: string | null;
  episodes: number | null;
  format: string | null;
  status: string | null;
  averageScore: number | null;
  genres: string[] | null;
  seasonYear: number | null;
  startDate?: {
    year: number | null;
  } | null;
  broadcast?: {
    day_of_the_week?: string;
    start_time?: string;
  } | null;
  isAiringToday?: boolean;
  airingDay?: string | null;
  airingTime?: string | null;
  isDubbed?: boolean;
  trailer?: {
    id: string | null;
    site: string | null;
    thumbnail?: string | null;
  } | null;
}

export interface AiringSchedule {
  id: number;
  airingAt: number;
  episode: number;
  media: {
    id: number;
    idMal: number | null;
    slug?: string;
    title: {
      english: string | null;
      romaji: string;
    };
    coverImage: {
      extraLarge?: string;
      large: string;
    };
    bannerImage: string | null;
    description: string | null;
    averageScore: number | null;
    episodes: number | null;
    format: string | null;
    status: string | null;
    genres: string[] | null;
    seasonYear: number | null;
    studios?: {
      nodes: Array<{ name: string }>;
    } | null;
  };
}

export interface CharacterItem {
  id: number;
  slug?: string;
  name: { full: string };
  image: { large: string | null };
  favourites: number;
}

export interface StaffItem {
  id: number;
  slug?: string;
  name: { full: string };
  image: { large: string | null };
  favourites: number;
}

export interface AniListExtra {
  id?: number;
  idMal?: number | null;
  title?: { english: string | null; romaji: string; native?: string | null };
  coverImage?: { extraLarge?: string; large: string };
  bannerImage?: string | null;
  description?: string | null;
  averageScore?: number | null;
  [key: string]: any;
}

export function isSafeContent(item: any): boolean {
  if (!item) return false;
  if (item.isAdult === true) return false;
  const genres: string[] = Array.isArray(item.genres)
    ? item.genres.map((g: any) => String(typeof g === 'string' ? g : g?.name || '').toLowerCase())
    : [];
  const blocked = ['hentai', 'erotica', 'ecchi', 'rx'];
  return !genres.some((g) => blocked.includes(g));
}

export function formatToAniListMedia(item: any): AniListMedia {
  const norm = normalizeAnimeToMedia(item);
  const numId = Number(norm?.id) || 0;
  return {
    id: numId,
    idMal: numId || null,
    slug: norm?.slug,
    title: {
      english: norm?.title?.english || norm?.slug || 'Anime',
      romaji: norm?.title?.romaji || norm?.title?.english || 'Anime',
      native: norm?.title?.native || null,
    },
    coverImage: {
      extraLarge: norm?.coverImage?.extraLarge || '/ani-logo.png',
      large: norm?.coverImage?.large || '/ani-logo.png',
    },
    bannerImage: norm?.bannerImage || null,
    description: norm?.description || null,
    episodes: norm?.episodes || null,
    format: norm?.format || 'TV',
    status: norm?.status || 'FINISHED',
    averageScore: norm?.averageScore ?? null,
    genres: norm?.genres || [],
    seasonYear: norm?.seasonYear || null,
    startDate: norm?.seasonYear ? { year: norm.seasonYear } : null,
    isDubbed: Boolean(norm?.hasHindiDub || norm?.hasEnglishDub),
  };
}

function mapList(res: any): AniListMedia[] {
  const raw = Array.isArray(res?.franchises)
    ? res.franchises
    : Array.isArray(res?.results)
      ? res.results
      : Array.isArray(res?.media)
        ? res.media
        : Array.isArray(res)
          ? res
          : [];
  return raw.map(formatToAniListMedia).filter(isSafeContent);
}

export async function fetchCuratedSectionFromAtlas(_sectionKey: string): Promise<AniListMedia[]> {
  return getTrendingAnimeAniList(16);
}

export async function fetchInBatches<T>(
  tasks: Array<() => Promise<T>>,
  batchSize = 3,
  delayMs = 0
): Promise<T[]> {
  const out: T[] = [];
  for (let i = 0; i < tasks.length; i += batchSize) {
    const chunk = tasks.slice(i, i + batchSize);
    out.push(...(await Promise.all(chunk.map((fn) => fn()))));
    if (delayMs > 0 && i + batchSize < tasks.length) {
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  return out;
}

export async function fetchAniList(_query: string, _variables: any = {}, _revalidate = GLOBAL_CACHE_TIME): Promise<any> {
  return null;
}

export async function fetchWithFallback<T>(primary: () => Promise<T>, fallback: () => Promise<T>): Promise<T> {
  try {
    return await primary();
  } catch {
    return await fallback();
  }
}

export async function fetchBFF<T>(_endpoint: string): Promise<T | null> {
  return null;
}

function dedupeMedia(list: AniListMedia[]): AniListMedia[] {
  const seen = new Set<string>();
  return list.filter((m) => {
    const rawTitle = (m.title?.english || m.title?.romaji || m.slug || String(m.id)).toLowerCase();
    const key = rawTitle.replace(/[^a-z0-9]/g, '');
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function getTopAnimeAniList(): Promise<AniListMedia[]> {
  return dedupeMedia(mapList(await dataEngine.getTopAnime('rated', 24, 1)));
}

export async function getTrendingAnimeAniList(limit = 10): Promise<AniListMedia[]> {
  const trending = dedupeMedia(mapList(await dataEngine.getTopAnime('trending', Math.max(limit, 16), 1)));
  if (trending.length > 0) return trending.slice(0, limit);
  return dedupeMedia(mapList(await dataEngine.getTopAnime('airing', limit, 1))).slice(0, limit);
}

export async function getPopularAnimePageAniList(page = 1): Promise<{ media: AniListMedia[]; pageInfo: { total: number; currentPage: number; lastPage: number; hasNextPage: boolean } }> {
  const res = await dataEngine.getTopAnime('popular', 24, page);
  const media = dedupeMedia(mapList(res));
  const total = Number(res?.total || media.length);
  return {
    media,
    pageInfo: {
      total,
      currentPage: page,
      lastPage: Math.max(1, Math.ceil(total / 24)),
      hasNextPage: media.length >= 24,
    },
  };
}

export async function getTopAiringAnimeAniList(): Promise<AniListMedia[]> {
  return dedupeMedia(mapList(await dataEngine.getTopAnime('airing', 24, 1)));
}

export async function getFavouritesAnimeAniList(limit = 24, page = 1): Promise<AniListMedia[]> {
  return dedupeMedia(mapList(await dataEngine.getTopAnime('favourites', limit, page)));
}

export async function getLatestReleasesAniList(): Promise<AniListMedia[]> {
  const latest = dedupeMedia(mapList(await dataEngine.getTopAnime('latest', 24, 1)));
  if (latest.length >= 8) return latest.slice(0, 24);
  const sched = await getScheduleAniList();
  const fromSched = dedupeMedia(sched.map((s) => s.media as AniListMedia));
  if (fromSched.length >= 8) return fromSched.slice(0, 24);
  return dedupeMedia(mapList(await dataEngine.getTopAnime('airing', 24, 1)));
}

export async function getCurrentSeasonAniList(): Promise<AniListMedia[]> {
  const seasonNow = dedupeMedia(mapList(await dataEngine.getSeasonNow(24)));
  if (seasonNow.length > 0) return seasonNow.slice(0, 24);
  const sched = await getScheduleAniList();
  const fromSched = dedupeMedia(sched.map((s) => s.media as AniListMedia));
  if (fromSched.length >= 8) return fromSched.slice(0, 24);
  return dedupeMedia(mapList(await dataEngine.getTopAnime('airing', 24, 1)));
}

export async function getUpcomingAnimeAniList(): Promise<AniListMedia[]> {
  const liveUpcoming = dedupeMedia(mapList(await dataEngine.getTopAnime('upcoming', 24, 1)));
  if (liveUpcoming.length > 0) return liveUpcoming.slice(0, 24);
  const nexusUpcoming = dedupeMedia(mapList(await dataEngine.getSeasonUpcoming(24)));
  if (nexusUpcoming.length > 0) return nexusUpcoming.slice(0, 24);
  return [];
}

export async function getPopularDubbedAniList(): Promise<AniListMedia[]> {
  return mapList(await dataEngine.filterMedia('dub=hindi&limit=24'));
}

export async function getTopMoviesAniList(): Promise<AniListMedia[]> {
  return mapList(await dataEngine.getTopAnime('movies', 24, 1));
}

export async function getTopTVSeriesAniList(): Promise<AniListMedia[]> {
  return mapList(await dataEngine.filterMedia('format=TV&limit=24'));
}

export async function getYearAwardsAniList(year: number): Promise<any[]> {
  const res = (await dataEngine.getAwardsByYear(year)) || (await dataEngine.getLatestAwards());
  const cats = Array.isArray(res?.categories) ? res.categories : [];
  return cats
    .filter((c: any) => c?.winner)
    .map((c: any, idx: number) => ({
      ...formatToAniListMedia({
        slug: c.winner.franchiseSlug || c.winner.slug,
        titles: c.winner.title,
        images: { poster: c.winner.imageUrl },
        startYear: year,
      }),
      id: idx + 1,
      category: c.name || c.category || 'Official Winner',
      imageUrl: c.winner.imageUrl,
    }));
}

export async function getScheduleAniList(_start?: number, _end?: number, _page = 1): Promise<AiringSchedule[]> {
  const res = await dataEngine.getSchedule();
  const days = res?.calendar || res?.schedule || res?.days || res || {};
  const list: AiringSchedule[] = [];
  const entries = Array.isArray(days) ? [['today', days]] : Object.entries(days);
  for (const [, items] of entries) {
    if (!Array.isArray(items)) continue;
    for (const item of items) {
      const animePayload = item?.anime || item;
      const media = formatToAniListMedia(animePayload);
      let airingSec = Math.floor(Date.now() / 1000);
      if (typeof item.airingAt === 'number' && Number.isFinite(item.airingAt)) {
        airingSec = item.airingAt > 1e12 ? Math.floor(item.airingAt / 1000) : item.airingAt;
      } else if (typeof item.airingAt === 'string') {
        const parsed = Date.parse(item.airingAt);
        if (!Number.isNaN(parsed)) airingSec = Math.floor(parsed / 1000);
      }
      list.push({
        id: Number(item.airingId) || media.id || Math.floor(Math.random() * 100000),
        airingAt: airingSec,
        episode: Number(item.episodeNumber || item.episode || 1),
        media: {
          id: media.id,
          idMal: media.idMal,
          slug: media.slug,
          title: { english: media.title.english, romaji: media.title.romaji },
          coverImage: media.coverImage,
          bannerImage: media.bannerImage,
          description: media.description,
          averageScore: media.averageScore,
          episodes: Number(item.totalEpisodes) || media.episodes,
          format: media.format,
          status: media.status,
          genres: media.genres,
          seasonYear: media.seasonYear,
        },
      });
    }
  }
  return list.sort((a, b) => a.airingAt - b.airingAt);
}

export async function getTodayReleasesAniList(page = 1) {
  const airingSchedules = (await getScheduleAniList(undefined, undefined, page)).slice(0, 24);
  return {
    airingSchedules,
    pageInfo: { total: airingSchedules.length, currentPage: page, lastPage: 1, hasNextPage: false },
  };
}
export async function getPastWeekReleasesAniList(page = 1) {
  return getTodayReleasesAniList(page);
}
export async function getPastMonthReleasesAniList(page = 1) {
  return getTodayReleasesAniList(page);
}

export async function getFilteredAnimeAniList(params: {
  genre?: string;
  year?: number | string;
  seasonYear?: number | string;
  season?: string;
  format?: string;
  status?: string;
  sort?: string;
  page?: number;
  perPage?: number;
  q?: string;
  isDubbed?: boolean;
  [key: string]: any;
}) {
  const qs = new URLSearchParams();
  if (params.q) qs.set('q', params.q);
  if (params.genre) qs.set('genre', params.genre);
  const yr = params.year || params.seasonYear;
  if (yr) qs.set('year', String(yr));
  if (params.season) qs.set('season', params.season);
  if (params.format) qs.set('format', params.format);
  if (params.status) qs.set('status', params.status);
  if (params.isDubbed) qs.set('dub', 'hindi');
  qs.set('page', String(params.page || 1));
  qs.set('limit', String(params.perPage || 24));
  const res = await dataEngine.filterMedia(qs.toString());
  const media = mapList(res);
  const total = Number(res?.total || media.length);
  const perPage = params.perPage || 24;
  return {
    media,
    pageInfo: {
      total,
      currentPage: params.page || 1,
      lastPage: Math.max(1, Math.ceil(total / perPage)),
      hasNextPage: media.length >= perPage,
    },
  };
}

export async function searchAnimeAniList(queryText: string, page = 1) {
  const res = await dataEngine.searchAll(queryText, 24);
  const media = mapList(res);
  return {
    media,
    pageInfo: { total: media.length, currentPage: page, hasNextPage: false },
  };
}

export async function getJikanGenres() {
  const res = await dataEngine.getGenres();
  const list = Array.isArray(res?.genres) ? res.genres : Array.isArray(res) ? res : [];
  if (list.length > 0) {
    return list.map((g: any, idx: number) => ({
      mal_id: idx + 1,
      name: g.name || g,
      slug: g.slug || String(g.name || g).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      count: g.count || 0,
    }));
  }
  return DEFAULT_GENRES_LIST;
}

export async function getJikanAnimeByGenre(genreId: string, page = 1) {
  return getFilteredAnimeAniList({ genre: genreId, page });
}

export async function getAnimeFullDetails(id: string): Promise<any | null> {
  const cleanId = String(id || '').replace(/-0$/, '').trim();
  if (!cleanId || cleanId === '0') return null;

  let res = await dataEngine.getSeries(cleanId);
  if (!res && /-\d+$/.test(cleanId)) {
    const stripped = cleanId.replace(/-\d+$/, '');
    const trailingId = cleanId.split('-').pop()!;
    res = (await dataEngine.getSeries(stripped)) || (await dataEngine.getAnimeDetails(trailingId));
  }
  if (!res) {
    const animeRes = await dataEngine.getAnimeDetails(cleanId);
    if (animeRes?.part && animeRes?.franchiseSlug) {
      const partNameSlug = String(animeRes.part.partName || '')
        .toLowerCase()
        .trim()
        .replace(/['’]/g, '')
        .replace(/[^\w\s-]/g, ' ')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
      res =
        (partNameSlug ? await dataEngine.getSeries(partNameSlug) : null) ||
        (await dataEngine.getSeries(animeRes.franchiseSlug));
    } else {
      res = animeRes;
    }
  }
  if (!res && /^\d+$/.test(cleanId)) {
    const malFallback = await getOfficialMALAnimeDetails(cleanId);
    if (malFallback) return malFallback;
  }
  if (!res) return null;

  const base = formatToAniListMedia(res);
  const rawStudios = Array.isArray(res.studios) && res.studios.length > 0
    ? res.studios
    : Array.isArray(res.timeline?.[0]?.studios)
    ? res.timeline[0].studios
    : res.studio
    ? [res.studio]
    : [];
  const formattedStudios = rawStudios.map((s: any, idx: number) =>
    typeof s === 'string'
      ? { mal_id: idx, name: s }
      : { mal_id: s.studioId || s.malId || s.id || idx, name: s.name || s.title || 'Studio' }
  );

  const rawTrailer = res.trailer || res.timeline?.[0]?.trailer || null;
  const trailerId = typeof rawTrailer?.id === 'string' ? rawTrailer.id.trim() : null;
  const primaryPart = res.timeline?.[0] || {};
  const rawScores = res.scores || primaryPart.scores || null;
  const malScoreVal =
    typeof rawScores?.mal?.score === 'number'
      ? rawScores.mal.score
      : typeof res.score === 'number'
      ? res.score
      : typeof primaryPart.score === 'number'
      ? primaryPart.score
      : null;
  const anilistScoreVal =
    typeof rawScores?.anilist?.score === 'number'
      ? rawScores.anilist.score
      : typeof res.averageScore === 'number'
      ? res.averageScore
      : typeof primaryPart.averageScore === 'number'
      ? primaryPart.averageScore
      : null;
  const combinedScoreVal =
    typeof rawScores?.combinedAverage === 'number'
      ? rawScores.combinedAverage
      : null;
  const malIdResolved =
    Number(res.ids?.malId || primaryPart.ids?.malId || res.malId || base.idMal) || null;
  const aniListIdResolved =
    Number(res.ids?.aniId || primaryPart.ids?.aniId || res.anilistId) || null;

  return {
    ...base,
    id: malIdResolved || base.id,
    mal_id: malIdResolved || base.idMal || base.id,
    idMal: malIdResolved || base.idMal,
    anilist_id: aniListIdResolved,
    idAniList: aniListIdResolved,
    slug: res.slug || base.slug || cleanId,
    studios: formattedStudios,
    source: res.source || primaryPart.source || (base as any).source || null,
    duration: primaryPart.duration || res.duration || null,
    season: primaryPart.season || res.season || null,
    score: malScoreVal,
    anilistScore: anilistScoreVal,
    combinedScore: combinedScoreVal,
    scores: rawScores,
    rank: rawScores?.mal?.rank ?? res.rank ?? null,
    members: rawScores?.mal?.members ?? res.members ?? null,
    popularity: rawScores?.mal?.popularity ?? rawScores?.anilist?.popularity ?? null,
    favorites: rawScores?.anilist?.favorites ?? null,
    title_japanese: res.title?.native || primaryPart.title?.native || base.title.native || '',
    title_romaji: res.title?.romaji || primaryPart.title?.romaji || base.title.romaji || '',
    trailer: trailerId
      ? {
          youtube_id: trailerId,
          embed_url: `https://www.youtube.com/embed/${trailerId}`,
        }
      : null,
    synopsis: base.description || '',
    title_english: base.title.english,
    year: base.seasonYear,
    aired: {
      prop: { from: { year: base.seasonYear } },
      string: primaryPart.aired?.string || res.aired?.string || null,
    },
    images: { jpg: { large_image_url: base.coverImage.extraLarge || base.coverImage.large } },
    raw: res,
  };
}

export async function getAnimeEpisodes(id: string | number): Promise<any[]> {
  const cleanId = String(id || '').replace(/-0$/, '').trim();
  if (!cleanId || cleanId === '0') return [];

  let res = await dataEngine.getSeriesEpisodes(cleanId);
  let list = Array.isArray(res?.episodes) ? res.episodes : Array.isArray(res) ? res : [];
  if (list.length === 0 && /-\d+$/.test(cleanId)) {
    res = await dataEngine.getSeriesEpisodes(cleanId.replace(/-\d+$/, ''));
    list = Array.isArray(res?.episodes) ? res.episodes : Array.isArray(res) ? res : [];
  }

  return list.map((ep: any, idx: number) => {
    const epNum = Number(ep.episodeNumber || ep.mal_id || ep.number || idx + 1);
    const titleStr =
      typeof ep.title === 'string'
        ? ep.title
        : ep.title?.english || ep.title?.romaji || ep.name || `Episode ${epNum}`;
    return {
      ...ep,
      mal_id: epNum,
      episodeNumber: epNum,
      title: titleStr,
      title_romanji: ep.title?.romaji || null,
      aired: ep.airDate || ep.aired || null,
      duration: ep.durationMinutes || ep.duration || 24,
      filler: Boolean(ep.isFiller || ep.filler),
      recap: Boolean(ep.isRecap || ep.recap),
      synopsis: ep.synopsis || ep.overview || '',
      images: { jpg: { image_url: ep.thumbnail || ep.stillUrl || null } },
    };
  });
}

export async function getAnimeCharacters(id: string | number, _extra?: any): Promise<any[]> {
  const res = await dataEngine.getSeriesCharacters(String(id));
  return Array.isArray(res?.characters) ? res.characters : Array.isArray(res) ? res : [];
}

export async function getAnimeRecommendations(id: string | number, _extra?: any): Promise<any[]> {
  const cleanId = String(id || '').replace(/-0$/, '').trim();
  if (cleanId && cleanId !== '0') {
    const res = await dataEngine.getSeriesRecommendations(cleanId);
    const list = Array.isArray(res?.recommendations) ? res.recommendations : Array.isArray(res) ? res : [];
    if (list.length > 0) return list;
  }
  return getOfficialMALRecommendations(id);
}

export async function getAnimeReviews(id: number | string): Promise<any[]> {
  const res = await dataEngine.getSeriesReviews(String(id));
  return Array.isArray(res?.reviews) ? res.reviews : Array.isArray(res) ? res : [];
}

export async function getAniListExtraInfo(id: number | string): Promise<any | null> {
  return getAnimeFullDetails(String(id));
}

export async function getTopCharactersAniList(page = 1): Promise<CharacterItem[]> {
  const res = await dataEngine.searchCharacters('a', page, 24);
  const raw = Array.isArray(res?.characters) ? res.characters : Array.isArray(res) ? res : [];
  return raw.map((c: any) => ({
    id: Number(c.characterId || c.malId || 0),
    slug: c.slug,
    name: { full: c.name?.full || c.name || c.slug || 'Character' },
    image: { large: c.image || '/ani-logo.png' },
    favourites: Number(c.favorites || c.favourites || 0),
  }));
}

export async function getTopStaffAniList(page = 1): Promise<StaffItem[]> {
  const res = await dataEngine.searchStaff('a', page, 24);
  const raw = Array.isArray(res?.staff) ? res.staff : Array.isArray(res) ? res : [];
  return raw.map((s: any) => ({
    id: Number(s.staffId || s.malId || 0),
    slug: s.slug,
    name: { full: s.name?.full || s.name || s.slug || 'Staff' },
    image: { large: s.image || '/ani-logo.png' },
    favourites: Number(s.favorites || s.favourites || 0),
  }));
}

export async function getTopCharactersJikan() {
  return getTopCharactersAniList(1);
}
export async function getTopPeopleJikan() {
  return getTopStaffAniList(1);
}

export async function fetchAniListCharacter(id: number | string): Promise<any | null> {
  return dataEngine.getCharacter(String(id));
}
export async function fetchAniListStaff(id: number | string): Promise<any | null> {
  return dataEngine.getStaff(String(id));
}
export async function getCharacterDetailsJikan(id: string | number) {
  let c = await dataEngine.getCharacter(String(id));
  if (!c) {
    const trailing = String(id).match(/-(\d+)$/);
    if (trailing?.[1]) c = await dataEngine.getCharacter(trailing[1]);
  }
  if (!c) return null;
  const mediaList = [
    ...(Array.isArray(c.animeAppearances) ? c.animeAppearances : []),
    ...(Array.isArray(c.mangaAppearances) ? c.mangaAppearances : []),
    ...(Array.isArray(c.mediaAppearances) ? c.mediaAppearances : []),
  ];
  const anime =
    Array.isArray(c.anime) && c.anime.length > 0
      ? c.anime
      : mediaList.map((m: any) => ({
          role: m.role || 'MAIN',
          anime: {
            id: m.mediaId || m.aniId || m.malId || m.id,
            mal_id: m.slug || m.mediaId || m.malId || m.aniId || m.id,
            slug: m.slug,
            title: m.title || 'Title',
            format: m.format || '',
            year: m.year || null,
            images: { jpg: { image_url: m.image || m.coverImage || '/placeholder-poster.png' } },
          },
        }));
  const voiceMap = new Map<string, any>();
  for (const va of Array.isArray(c.voiceActors) ? c.voiceActors : []) {
    const vaName = typeof va.name === 'string' ? va.name : va.name?.full || va.name?.native || 'Voice Actor';
    const key = String(va.actorId || va.staffId || va.id || vaName);
    if (!voiceMap.has(key)) {
      voiceMap.set(key, {
        language: va.language || 'Japanese',
        person: {
          id: va.actorId || va.staffId || va.id,
          mal_id: va.actorId || va.staffId || va.id,
          name: vaName,
          images: { jpg: { image_url: va.image || '/placeholder-poster.png' } },
        },
      });
    }
  }
  const voices = Array.isArray(c.voices) && c.voices.length > 0 ? c.voices : Array.from(voiceMap.values());
  return {
    ...c,
    about: c.about || c.description || c.details?.about || c.details?.bio || '',
    name_kanji: c.name_kanji || c.name?.native || '',
    nicknames: Array.isArray(c.nicknames) && c.nicknames.length > 0 ? c.nicknames : c.name?.alternative || [],
    anime,
    voices,
  };
}
export async function getPersonDetailsJikan(id: string | number) {
  let nexus = await dataEngine.getStaff(String(id));
  if (!nexus) {
    const trailing = String(id).match(/-(\d+)$/);
    if (trailing?.[1]) nexus = await dataEngine.getStaff(trailing[1]);
  }
  if (nexus) {
    const rawRoles = [
      ...(Array.isArray(nexus.roles) ? nexus.roles : []),
      ...(Array.isArray(nexus.primaryWorks) ? nexus.primaryWorks : []),
    ];
    let anime =
      Array.isArray(nexus.anime) && nexus.anime.length > 0
        ? nexus.anime
        : rawRoles.map((w: any) => ({
            position: w.role || 'Creator / Staff',
            anime: {
              id: w.mediaId || w.aniId || w.malId || w.id,
              mal_id: w.slug || w.mediaId || w.malId || w.aniId || w.id,
              slug: w.slug,
              title: w.animeTitle || w.title || 'Title',
              format: w.format || '',
              year: w.year || null,
              images: { jpg: { image_url: w.coverImage || w.image || '' } },
            },
          }));
    // Enrich missing role cover images from AniNexus in parallel (cached by nexusFetch)
    if (anime.length > 0) {
      const toEnrich = anime.slice(0, 14);
      const coverResults = await Promise.all(
        toEnrich.map(async (item: any) => {
          if (item.anime?.images?.jpg?.image_url) return item.anime.images.jpg.image_url;
          const slugOrId = item.anime?.slug || item.anime?.id;
          if (!slugOrId) return '';
          const fmt = String(item.anime?.format || '').toUpperCase();
          const isReading = ['NOVEL', 'LIGHT_NOVEL', 'LIGHT NOVEL', 'MANGA', 'MANHWA', 'MANHUA', 'ONE_SHOT'].includes(fmt);
          try {
            const detail = isReading
              ? await dataEngine.getMangaDetails(String(slugOrId))
              : await dataEngine.getAnimeDetails(String(slugOrId));
            return (
              detail?.images?.cover ||
              detail?.images?.poster ||
              detail?.coverImage?.large ||
              detail?.coverImage?.extraLarge ||
              detail?.anime?.images?.poster ||
              detail?.anime?.images?.cover ||
              detail?.anime?.coverImage?.large ||
              ''
            );
          } catch {
            return '';
          }
        })
      );
      anime = anime.map((item: any, idx: number) => {
        if (idx >= coverResults.length || !coverResults[idx]) return item;
        return {
          ...item,
          anime: {
            ...item.anime,
            images: { jpg: { image_url: coverResults[idx] } },
          },
        };
      });
    }
    const voices =
      Array.isArray(nexus.voices) && nexus.voices.length > 0
        ? nexus.voices
        : rawRoles
            .filter((r: any) => r.character)
            .map((r: any) => ({
              role: r.role || 'Main',
              character: {
                mal_id: r.character?.characterId || r.character?.id,
                name: r.character?.name?.full || r.character?.name || 'Character',
                images: { jpg: { image_url: r.character?.image || '/placeholder-poster.png' } },
              },
              anime: {
                mal_id: r.slug || r.mediaId,
                title: r.animeTitle || r.title || 'Anime',
              },
            }));
    return {
      ...nexus,
      about: nexus.about || nexus.description || nexus.details?.bio || nexus.details?.about || '',
      anime,
      voices,
    };
  }
  const numId = Number(id);
  if (!Number.isNaN(numId) && numId > 0) {
    try {
      const alRes = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          query: `query($id:Int){Staff(id:$id){id name{full native} image{large} description(asHtml:false) favourites primaryOccupations homeTown}}`,
          variables: { id: numId },
        }),
        next: { revalidate: 86400 },
        signal: AbortSignal.timeout(6000),
      });
      if (alRes.ok) {
        const alJson = await alRes.json();
        const st = alJson?.data?.Staff;
        if (st) {
          return {
            mal_id: st.id,
            name: st.name?.full || 'Staff Member',
            images: { jpg: { image_url: st.image?.large || '/ani-logo.png' } },
            about: st.description || '',
            favorites: st.favourites || 0,
            anime: [],
            voices: [],
          };
        }
      }
    } catch {}
  }
  return null;
}

// Manga Helpers
export async function fetchAniListMangaDetails(id: string | number): Promise<any | null> {
  const res = await dataEngine.getMangaDetails(String(id));
  return res ? normalizeMangaToMedia(res) : null;
}
export async function getMangaFullDetails(id: string): Promise<any | null> {
  const res = await dataEngine.getMangaDetails(id);
  if (!res) return null;
  const norm = normalizeMangaToMedia(res);
  return {
    ...norm,
    synopsis: norm?.description || '',
    images: { jpg: { large_image_url: norm?.coverImage?.extraLarge || norm?.coverImage?.large } },
    raw: res,
  };
}
export async function getMangaCharacters(id: string) {
  const res = await dataEngine.getMangaCharacters(id);
  return Array.isArray(res?.characters) ? res.characters : Array.isArray(res) ? res : [];
}
export async function getMangaRecommendations(id: string) {
  const res = await dataEngine.getMangaRecommendations(id);
  return Array.isArray(res?.recommendations) ? res.recommendations : Array.isArray(res) ? res : [];
}
export async function getAniListMangaExtraInfo(id: number | string) {
  return fetchAniListMangaDetails(id);
}
export async function getTrendingMangaSpotlight(): Promise<any[]> {
  const res = await dataEngine.getTopManga('trending', 16);
  const raw = Array.isArray(res?.manga) ? res.manga : Array.isArray(res) ? res : [];
  return raw.map(normalizeMangaToMedia).filter(Boolean);
}
export async function searchMangaJikan(
  q: string | number = '',
  arg2: string | number = '',
  arg3: string | number = 1,
  ..._rest: any[]
) {
  const queryStr = typeof q === 'number' ? '' : String(q || '').trim();
  let pageNum = 1;
  let typeStr = '';

  if (typeof q === 'number') {
    pageNum = q > 0 ? q : 1;
    typeStr = typeof arg2 === 'string' ? arg2 : '';
  } else if (typeof arg2 === 'number') {
    pageNum = arg2 > 0 ? arg2 : 1;
    typeStr = typeof arg3 === 'string' ? arg3 : '';
  } else {
    typeStr = String(arg2 || '');
    pageNum = Number(arg3) || 1;
  }

  const rawGenre = typeof _rest[0] === 'string' ? _rest[0].trim() : '';
  const genreStr = rawGenre ? rawGenre.toLowerCase().replace(/\s+/g, '-') : '';
  const sortStr = typeof _rest[1] === 'string' ? _rest[1].trim().toLowerCase() : '';
  const statusStr = typeof _rest[2] === 'string' ? _rest[2].trim() : '';
  const yearStr = typeof _rest[3] === 'string' ? _rest[3].trim() : '';

  const lowerType = typeStr.toLowerCase();
  const normalizedType =
    lowerType === 'novel' || lowerType === 'novels' || lowerType === 'webnovel' || lowerType === 'webnovels'
      ? 'LIGHT_NOVEL'
      : lowerType;
  const res = await dataEngine.getMangaList({
    q: queryStr,
    type: normalizedType,
    genre: genreStr,
    status: statusStr,
    sort: sortStr || undefined,
    page: pageNum,
    limit: 24,
  });
  const raw = Array.isArray(res)
    ? res
    : Array.isArray(res?.manga)
      ? res.manga
      : Array.isArray(res?.results)
        ? res.results
        : [];
  let media = raw.map(normalizeMangaToMedia).filter(Boolean);

  if (yearStr) {
    media = media.filter((m: any) => {
      const y = Number(m.releaseYear || m.startDate?.year || 0);
      if (!y) return false;
      if (yearStr === '2020s') return y >= 2020 && y <= 2023;
      if (yearStr === '2010s') return y >= 2010 && y <= 2019;
      if (yearStr === '2000s') return y >= 2000 && y <= 2009;
      return String(y) === yearStr;
    });
  }

  if (sortStr === 'rating' || sortStr === 'score' || sortStr === 'top-rated') {
    media = [...media].sort((a: any, b: any) => (Number(b.averageScore) || 0) - (Number(a.averageScore) || 0));
  } else if (sortStr === 'newest' || sortStr === 'latest') {
    media = [...media].sort((a: any, b: any) => (Number(b.releaseYear || b.startDate?.year) || 0) - (Number(a.releaseYear || a.startDate?.year) || 0));
  } else if (sortStr === 'trending') {
    media = [...media].sort((a: any, b: any) => (Number(b.trending) || Number(b.popularity) || 0) - (Number(a.trending) || Number(a.popularity) || 0));
  } else if (sortStr === 'favourites') {
    media = [...media].sort((a: any, b: any) => (Number(b.favourites) || Number(b.averageScore) || 0) - (Number(a.favourites) || Number(a.averageScore) || 0));
  } else if (sortStr === 'chapters') {
    media = [...media].sort((a: any, b: any) => (Number(b.chapters) || 0) - (Number(a.chapters) || 0));
  } else if (sortStr === 'title') {
    media = [...media].sort((a: any, b: any) =>
      String(a.title?.english || a.title?.romaji || '').localeCompare(String(b.title?.english || b.title?.romaji || ''))
    );
  }
  const total = Number(res?.total || media.length);
  return {
    results: media,
    media,
    total,
    pageInfo: {
      total,
      currentPage: pageNum,
      lastPage: Math.max(1, Math.ceil(total / 24)),
      hasNextPage: media.length >= 24,
    },
  };
}
export async function searchMangaBFF(
  q: string | number = '',
  type: string | number = '',
  page: string | number = 1,
  ...rest: any[]
) {
  return searchMangaJikan(q, type, page, ...rest);
}
export async function searchMangaAniList(
  q: string | number = '',
  type: string | number = '',
  page: string | number = 1,
  ...rest: any[]
) {
  return searchMangaJikan(q, type, page, ...rest);
}

// Genre Zone Helpers
export const getNotForKidsAnimeAniList = () => getFilteredAnimeAniList({ genre: 'seinen', perPage: 16 }).then((r) => r.media);
export const getKickstartJourneyAnimeAniList = () => getTrendingAnimeAniList(16);
export const getShounenZoneAnimeAniList = () => getFilteredAnimeAniList({ genre: 'shounen', perPage: 16 }).then((r) => r.media);
export const getSportsZoneAnimeAniList = () => getFilteredAnimeAniList({ genre: 'sports', perPage: 16 }).then((r) => r.media);
export const getSimilarToSAOAnimeAniList = () => getFilteredAnimeAniList({ genre: 'isekai', perPage: 16 }).then((r) => r.media);
export const getFantasyZoneAnimeAniList = () => getFilteredAnimeAniList({ genre: 'fantasy', perPage: 16 }).then((r) => r.media);
export const getSupernaturalWorldAnimeAniList = () => getFilteredAnimeAniList({ genre: 'supernatural', perPage: 16 }).then((r) => r.media);
export const getSeasonalRomanceAnimeAniList = (_year?: number, _season?: string) => getFilteredAnimeAniList({ genre: 'romance', perPage: 16 }).then((r) => r.media);
export const getSciFiAnimeAniList = () => getFilteredAnimeAniList({ genre: 'sci-fi', perPage: 16 }).then((r) => r.media);
export const getEvergreenAnimeAniList = () => getTopAnimeAniList();
export const getSimilarToMHAAnimeAniList = () => getFilteredAnimeAniList({ genre: 'action', perPage: 16 }).then((r) => r.media);
export const getHiddenGemsAnimeAniList = () => getFilteredAnimeAniList({ genre: 'mystery', perPage: 16 }).then((r) => r.media);
