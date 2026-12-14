// lib/mal-api.ts
// Powered exclusively by AniNexus Intelligence Engine (zero direct external API calls)

import { dataEngine, normalizeAnimeToMedia, normalizeMangaToMedia } from './data-engine';

export async function fetchOfficialMAL(_endpoint: string, _timeoutMs = 5000): Promise<any | null> {
  return null;
}

export async function getOfficialMALAnimeDetails(id: number | string): Promise<any | null> {
  if (!id) return null;
  const res = await dataEngine.getAnimeDetails(String(id));
  if (!res) return null;
  return normalizeAnimeToMedia(res);
}

export async function getOfficialMALRecommendations(id: number | string): Promise<any[]> {
  if (!id) return [];
  const res = await dataEngine.getSeriesRecommendations(String(id));
  const list = Array.isArray(res?.recommendations) ? res.recommendations : Array.isArray(res) ? res : [];
  return list.map((r: any) => ({
    id: r.targetSlug || r.slug,
    slug: r.targetSlug || r.slug,
    title: { english: r.targetTitle || r.title || r.targetSlug, romaji: r.targetTitle || r.targetSlug },
    coverImage: { large: r.targetPoster || r.poster || '/ani-logo.png' },
    averageScore: typeof r.targetScore === 'number' ? Math.round(r.targetScore * 10) : null,
    format: r.targetFormat || 'TV',
  }));
}

export async function getOfficialMALRankings(rankingType = 'all', limit = 24, offset = 0): Promise<any[]> {
  const page = Math.floor(offset / Math.max(1, limit)) + 1;
  const typeMap: Record<string, 'popular' | 'trending' | 'rated' | 'movies' | 'airing'> = {
    all: 'rated',
    bypopularity: 'popular',
    airing: 'airing',
    movie: 'movies',
    upcoming: 'trending',
  };
  const res = await dataEngine.getTopAnime(typeMap[rankingType] || 'popular', limit, page);
  const list = Array.isArray(res?.franchises) ? res.franchises : Array.isArray(res) ? res : [];
  return list.map(normalizeAnimeToMedia).filter(Boolean);
}

export async function searchOfficialMAL(query: string, limit = 10): Promise<any[]> {
  if (!query?.trim()) return [];
  const res = await dataEngine.searchAll(query.trim(), limit);
  const list = Array.isArray(res?.results) ? res.results : Array.isArray(res?.anime) ? res.anime : Array.isArray(res) ? res : [];
  return list.map(normalizeAnimeToMedia).filter(Boolean);
}

export async function getOfficialMALMangaDetails(id: number | string): Promise<any | null> {
  if (!id) return null;
  const res = await dataEngine.getMangaDetails(String(id));
  if (!res) return null;
  return normalizeMangaToMedia(res);
}
