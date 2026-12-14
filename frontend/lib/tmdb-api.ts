// lib/tmdb-api.ts
// Hybrid TMDB + AniNexus Metadata Enrichment (Edge / Cloudflare Workers compatible)

import { dataEngine } from './data-engine';
import { ANI_BACKEND_URL } from './config';

const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMG_ORIGINAL = 'https://image.tmdb.org/t/p/original';
const TMDB_IMG_STILL = 'https://image.tmdb.org/t/p/w780';
const TMDB_IMG_LOGO_W92 = 'https://image.tmdb.org/t/p/w92';

export interface TMDBProvider {
  name: string;
  logoUrl: string;
}

export interface TMDBEpisode {
  episodeNumber: number;
  name: string;
  overview: string;
  stillUrl: string | null;
  airDate: string;
  runtime: number | null;
}

export interface TMDBAnimeData {
  tmdbId: number;
  originalLanguage: string;
  spokenLanguages: Array<{ name: string; iso: string }>;
  subtitleLanguages: Array<{ name: string; iso: string }>;
  logoUrl: string | null;
  backdropUrl: string | null;
  trailerYoutubeId: string | null;
  providers: {
    in: TMDBProvider[];
    us: TMDBProvider[];
  };
  watchProvidersIndia: TMDBProvider[];
  watchProvidersGlobal: TMDBProvider[];
  episodes: TMDBEpisode[];
}

async function tmdbFetch<T>(path: string, params: Record<string, string> = {}): Promise<T | null> {
  const apiKey = process.env.TMDB_API_KEY?.trim();
  if (!apiKey) return null;

  const qs = new URLSearchParams({ api_key: apiKey, ...params });
  try {
    const res = await fetch(`${TMDB_BASE}${path}?${qs.toString()}`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function mapProviders(list: Array<{ provider_name?: string; logo_path?: string }> | undefined): TMDBProvider[] {
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const out: TMDBProvider[] = [];
  for (const p of list) {
    if (!p?.provider_name || !p?.logo_path || seen.has(p.provider_name)) continue;
    seen.add(p.provider_name);
    out.push({
      name: p.provider_name,
      logoUrl: `${TMDB_IMG_LOGO_W92}${p.logo_path}`,
    });
  }
  return out.slice(0, 8);
}

export async function getTMDBSeasonEpisodes(slugOrId: number | string, seasonNumber = 1): Promise<TMDBEpisode[]> {
  const numericId = Number(slugOrId);
  if (!Number.isNaN(numericId) && numericId > 0) {
    const tmdbSeason = await tmdbFetch<{
      episodes?: Array<{
        episode_number?: number;
        name?: string;
        overview?: string;
        still_path?: string | null;
        air_date?: string;
        runtime?: number | null;
      }>;
    }>(`/tv/${numericId}/season/${seasonNumber}`, { language: 'en-US' });

    if (Array.isArray(tmdbSeason?.episodes) && tmdbSeason.episodes.length > 0) {
      return tmdbSeason.episodes.map((e, idx) => ({
        episodeNumber: e.episode_number ?? idx + 1,
        name: e.name || `Episode ${idx + 1}`,
        overview: e.overview || '',
        stillUrl: e.still_path ? `${TMDB_IMG_STILL}${e.still_path}` : null,
        airDate: e.air_date || '',
        runtime: e.runtime ?? null,
      }));
    }

    // Try unblocked Render TMDB proxy if direct TMDB failed
    if (ANI_BACKEND_URL && !ANI_BACKEND_URL.includes('ani-nexus.onrender.com')) {
      try {
        const proxyRes = await fetch(
          `${ANI_BACKEND_URL}/api/tmdb/episodes?tmdbId=${numericId}&season=${seasonNumber}`,
          { next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) }
        );
        if (proxyRes.ok) {
          const json = await proxyRes.json();
          if (Array.isArray(json?.data) && json.data.length > 0) return json.data;
        }
      } catch {}
    }
  }

  const res = await dataEngine.getSeriesEpisodes(String(slugOrId));
  const list = Array.isArray(res?.episodes) ? res.episodes : Array.isArray(res) ? res : [];
  return list.map((e: any, idx: number) => ({
    episodeNumber: Number(e.episodeNumber || e.number || idx + 1),
    name: e.title?.english || e.name || `Episode ${idx + 1}`,
    overview: e.synopsis || e.overview || '',
    stillUrl: e.thumbnail || e.stillPath || null,
    airDate: e.airDate || '',
    runtime: e.duration || e.runtime || null,
  }));
}

export async function getTMDBAnimeData(title: string, year?: number): Promise<TMDBAnimeData | null> {
  if (!title?.trim()) return null;
  const cleanTitle = title.trim();

  // 1. Try direct TMDB enrichment when TMDB_API_KEY is configured
  const searchRes = await tmdbFetch<{
    results?: Array<{
      id: number;
      media_type?: string;
      original_language?: string;
      genre_ids?: number[];
      first_air_date?: string;
      release_date?: string;
    }>;
  }>('/search/multi', {
    query: cleanTitle,
    include_adult: 'false',
    language: 'en-US',
  });

  const candidates = (searchRes?.results || []).filter(
    (r) => r.media_type === 'tv' || r.media_type === 'movie'
  );

  if (candidates.length > 0) {
    const best = candidates
      .map((c) => {
        let score = 0;
        if (c.original_language === 'ja') score += 5;
        if (c.genre_ids?.includes(16)) score += 5;
        const itemYear = Number((c.first_air_date || c.release_date || '').slice(0, 4));
        if (year && itemYear && Math.abs(itemYear - year) <= 1) score += 3;
        if (c.media_type === 'tv') score += 1;
        return { c, score };
      })
      .sort((a, b) => b.score - a.score)[0].c;

    const mediaType = best.media_type === 'movie' ? 'movie' : 'tv';
    const details = await tmdbFetch<{
      id: number;
      original_language?: string;
      backdrop_path?: string;
      spoken_languages?: Array<{ english_name?: string; name?: string; iso_639_1?: string }>;
      images?: { logos?: Array<{ file_path?: string; iso_639_1?: string | null }> };
      videos?: { results?: Array<{ site?: string; type?: string; key?: string }> };
      'watch/providers'?: {
        results?: {
          IN?: { flatrate?: Array<{ provider_name?: string; logo_path?: string }>; free?: Array<{ provider_name?: string; logo_path?: string }> };
          US?: { flatrate?: Array<{ provider_name?: string; logo_path?: string }> };
        };
      };
    }>(`/${mediaType}/${best.id}`, {
      append_to_response: 'images,videos,watch/providers',
      include_image_language: 'en,ja,null',
    });

    if (details) {
      const logos = details.images?.logos || [];
      const preferredLogo =
        logos.find((l) => l.iso_639_1 === 'en') ||
        logos.find((l) => l.iso_639_1 === 'ja') ||
        logos[0];

      const videos = details.videos?.results || [];
      const trailer =
        videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer') ||
        videos.find((v) => v.site === 'YouTube' && v.type === 'Teaser') ||
        videos.find((v) => v.site === 'YouTube');

      const inProv = mapProviders([
        ...(details['watch/providers']?.results?.IN?.flatrate || []),
        ...(details['watch/providers']?.results?.IN?.free || []),
      ]);
      const usProv = mapProviders(details['watch/providers']?.results?.US?.flatrate);

      return {
        tmdbId: details.id,
        originalLanguage: details.original_language || 'ja',
        spokenLanguages: (details.spoken_languages || []).map((l) => ({
          name: l.english_name || l.name || '',
          iso: l.iso_639_1 || '',
        })),
        subtitleLanguages: [],
        logoUrl: preferredLogo?.file_path ? `${TMDB_IMG_ORIGINAL}${preferredLogo.file_path}` : null,
        backdropUrl: details.backdrop_path ? `${TMDB_IMG_ORIGINAL}${details.backdrop_path}` : null,
        trailerYoutubeId: trailer?.key || null,
        providers: { in: inProv, us: usProv },
        watchProvidersIndia: inProv,
        watchProvidersGlobal: usProv,
        episodes: [],
      };
    }
  }

  // 2. Try unblocked Render TMDB proxy if direct TMDB failed/blocked
  if (ANI_BACKEND_URL && !ANI_BACKEND_URL.includes('ani-nexus.onrender.com')) {
    try {
      const qs = new URLSearchParams({ title: cleanTitle });
      if (year) qs.set('year', String(year));
      const proxyRes = await fetch(`${ANI_BACKEND_URL}/api/tmdb/anime?${qs.toString()}`, {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(5000),
      });
      if (proxyRes.ok) {
        const json = await proxyRes.json();
        if (json?.success && json?.data) return json.data as TMDBAnimeData;
      }
    } catch {}
  }

  // 3. Fallback to AniNexus Engine
  const search = await dataEngine.searchAll(cleanTitle, 1);
  const first = search?.results?.[0] || search?.anime?.[0] || (Array.isArray(search) ? search[0] : null);
  if (!first?.slug) return null;

  const series = await dataEngine.getSeries(first.slug);
  if (!series) return null;

  const tl0 = series.timeline?.[0] || {};
  return {
    tmdbId: Number(tl0.ids?.tmdbId || 0),
    originalLanguage: 'ja',
    spokenLanguages: (tl0.languages?.audioDubs || []).map((l: string) => ({ name: l, iso: l.slice(0, 2).toLowerCase() })),
    subtitleLanguages: (tl0.languages?.subtitles || []).map((l: string) => ({ name: l, iso: l.slice(0, 2).toLowerCase() })),
    logoUrl: series.images?.logo || null,
    backdropUrl: series.images?.backdrop || null,
    trailerYoutubeId: series.trailer?.youtubeId || null,
    providers: { in: [], us: [] },
    watchProvidersIndia: [],
    watchProvidersGlobal: [],
    episodes: [],
  };
}

export async function getTMDBAnimeTrailers(limit = 12): Promise<any[]> {
  const res = await dataEngine.getTrailers(limit);
  return Array.isArray(res?.trailers) ? res.trailers : Array.isArray(res) ? res : [];
}
