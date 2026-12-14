// lib/animethemes-api.ts
// Powered exclusively by AniNexus Media Engine (zero direct external API calls)

import { dataEngine } from './data-engine';
import { ANI_BACKEND_URL } from './config';

export interface NormalizedTheme {
  id: string;
  type: 'OP' | 'ED';
  sequence: number;
  slug: string;
  songTitle: string;
  artists: string[];
  videoUrl: string;
  audioUrl?: string;
  episodes?: string;
  source?: string;
  animeId?: number;
  animeTitle?: string;
  animeImage?: string;
}

export async function fetchAnimeThemes(
  slugOrId: number | string,
  meta?: { title?: string; image?: string }
): Promise<NormalizedTheme[]> {
  if (!slugOrId) return [];
  const res = typeof slugOrId === 'string' && !/^\d+$/.test(slugOrId)
    ? await dataEngine.getSeries(String(slugOrId))
    : null;
  const themes = Array.isArray(res?.themes)
    ? res.themes
    : Array.isArray(res?.music)
    ? res.music
    : [];
  const rawSongs = res?.songs || res?.timeline?.[0]?.songs || null;
  const fromSongs: NormalizedTheme[] = rawSongs
    ? [
        ...(Array.isArray(rawSongs.openings)
          ? rawSongs.openings.map((t: any, idx: number) => ({
              id: `an-op-${idx + 1}`,
              type: 'OP' as const,
              sequence: Number(t.sequence || idx + 1),
              slug: `op-${idx + 1}`,
              songTitle: t.title || t.songTitle || `Opening ${idx + 1}`,
              artists: Array.isArray(t.artists) ? t.artists : t.artist ? [t.artist] : [],
              videoUrl: t.videoUrl || '',
              audioUrl: t.audioUrl || undefined,
              episodes: t.episodes || undefined,
              source: 'AniNexus',
              animeTitle: meta?.title || res?.titles?.primary || '',
              animeImage: meta?.image || res?.images?.poster || '',
            }))
          : []),
        ...(Array.isArray(rawSongs.endings)
          ? rawSongs.endings.map((t: any, idx: number) => ({
              id: `an-ed-${idx + 1}`,
              type: 'ED' as const,
              sequence: Number(t.sequence || idx + 1),
              slug: `ed-${idx + 1}`,
              songTitle: t.title || t.songTitle || `Ending ${idx + 1}`,
              artists: Array.isArray(t.artists) ? t.artists : t.artist ? [t.artist] : [],
              videoUrl: t.videoUrl || '',
              audioUrl: t.audioUrl || undefined,
              episodes: t.episodes || undefined,
              source: 'AniNexus',
              animeTitle: meta?.title || res?.titles?.primary || '',
              animeImage: meta?.image || res?.images?.poster || '',
            }))
          : []),
      ]
    : [];

  const mapped: NormalizedTheme[] =
    themes.length > 0
      ? themes.map((t: any, idx: number) => ({
          id: String(t.id || idx),
          type: t.type === 'ED' ? 'ED' : 'OP',
          sequence: Number(t.sequence || idx + 1),
          slug: t.slug || `theme-${idx + 1}`,
          songTitle: t.songTitle || t.title || 'Theme Song',
          artists: Array.isArray(t.artists) ? t.artists : t.artist ? [t.artist] : [],
          videoUrl: t.videoUrl || '',
          audioUrl: t.audioUrl || undefined,
          episodes: t.episodes || undefined,
          source: t.source || 'AniNexus',
          animeId: typeof slugOrId === 'number' ? slugOrId : undefined,
          animeTitle: meta?.title || res?.titles?.primary || '',
          animeImage: meta?.image || res?.images?.poster || '',
        }))
      : fromSongs;

  const slugTarget = typeof slugOrId === 'string' && !/^\d+$/.test(slugOrId) ? slugOrId : null;
  if (mapped.length === 0 && slugTarget) {
    try {
      const thRes = await dataEngine.getSeriesThemes(slugTarget);
      const tOps = Array.isArray(thRes?.openings) ? thRes.openings : [];
      const tEds = Array.isArray(thRes?.endings) ? thRes.endings : [];
      if (tOps.length > 0 || tEds.length > 0) {
        return [
          ...tOps.map((t: any, idx: number) => ({
            id: `nx-op-${idx + 1}`,
            type: 'OP' as const,
            sequence: idx + 1,
            slug: `op-${idx + 1}`,
            songTitle: t.title || `Opening ${idx + 1}`,
            artists: Array.isArray(t.artists) ? t.artists : t.artist ? [t.artist] : [],
            videoUrl: t.videoUrl || '',
            audioUrl: t.audioUrl || undefined,
            episodes: t.episodes || undefined,
            source: 'AniNexus',
            animeTitle: meta?.title || res?.titles?.primary || '',
            animeImage: meta?.image || res?.images?.poster || '',
          })),
          ...tEds.map((t: any, idx: number) => ({
            id: `nx-ed-${idx + 1}`,
            type: 'ED' as const,
            sequence: idx + 1,
            slug: `ed-${idx + 1}`,
            songTitle: t.title || `Ending ${idx + 1}`,
            artists: Array.isArray(t.artists) ? t.artists : t.artist ? [t.artist] : [],
            videoUrl: t.videoUrl || '',
            audioUrl: t.audioUrl || undefined,
            episodes: t.episodes || undefined,
            source: 'AniNexus',
            animeTitle: meta?.title || res?.titles?.primary || '',
            animeImage: meta?.image || res?.images?.poster || '',
          })),
        ];
      }
    } catch {}
  }

  const backendBase =
    ANI_BACKEND_URL || (process.env.NODE_ENV !== 'production' ? 'http://localhost:5000' : '');

  if (mapped.length === 0 && backendBase) {
    try {
      const titleQuery = meta?.title || res?.titles?.primary || '';
      const malId = res?.ids?.malId || res?.timeline?.[0]?.ids?.malId || slugOrId;
      const qs = titleQuery ? `?title=${encodeURIComponent(titleQuery)}` : '';
      const bRes = await fetch(`${backendBase}/api/anime/${encodeURIComponent(String(malId))}/themes${qs}`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(6000),
      });
      if (bRes.ok) {
        const json = await bRes.json();
        const bList = Array.isArray(json?.data) ? json.data : [];
        if (bList.length > 0) {
          return bList.map((t: any, idx: number) => ({
            id: String(t.id || idx),
            type: t.type === 'ED' ? 'ED' : 'OP',
            sequence: Number(t.sequence || idx + 1),
            slug: t.slug || `theme-${idx + 1}`,
            songTitle: t.songTitle || t.title || 'Theme Song',
            artists: Array.isArray(t.artists) ? t.artists : t.artist ? [t.artist] : [],
            videoUrl: t.videoUrl || '',
            audioUrl: t.audioUrl || undefined,
            episodes: t.episodes || undefined,
            source: t.source || 'MAL',
            animeId: Number(malId) || undefined,
            animeTitle: titleQuery,
            animeImage: meta?.image || res?.images?.poster || '',
          }));
        }
      }
    } catch {}
  }

  return mapped;
}
