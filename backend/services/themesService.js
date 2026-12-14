// backend/services/themesService.js
// AnimeThemes API Service with Official MyAnimeList v2 OP/ED Fallback

const { fetchMAL } = require('./malService');

const ANIMETHEMES_API_URL = 'https://api.animethemes.moe';
const memoryCache = new Map();
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

const setBoundedCache = (map, key, val, maxSize = 300) => {
  if (map.size >= maxSize) {
    const firstKey = map.keys().next().value;
    if (firstKey !== undefined) map.delete(firstKey);
  }
  map.set(key, val);
};

function parseMalThemeText(rawText = '', type = 'OP', idx = 0) {
  const cleaned = String(rawText || '').trim();
  // Format examples:
  // #1: "Guren no Yumiya" by Linked Horizon (eps 1-13.5)
  // "Shinzo wo Sasageyo!" by Linked Horizon (eps 26-37)
  const seqMatch = cleaned.match(/^#?(\d+)\s*:\s*/);
  const sequence = seqMatch ? Number(seqMatch[1]) : idx + 1;
  const rest = seqMatch ? cleaned.slice(seqMatch[0].length) : cleaned;

  const epMatch = rest.match(/\(\s*(eps?\.?\s*[^)]+)\)\s*$/i);
  const episodes = epMatch ? epMatch[1].trim() : '';
  const withoutEps = epMatch ? rest.slice(0, epMatch.index).trim() : rest;

  const quotedMatch = withoutEps.match(/^"([^"]+)"\s*(?:by\s+(.+))?$/i);
  let songTitle = withoutEps;
  let artist = 'Unknown Artist';
  if (quotedMatch) {
    songTitle = quotedMatch[1].trim();
    if (quotedMatch[2]) artist = quotedMatch[2].trim();
  } else {
    const byParts = withoutEps.split(/\s+by\s+/i);
    if (byParts.length >= 2) {
      songTitle = byParts[0].replace(/^"|"$/g, '').trim();
      artist = byParts.slice(1).join(' by ').trim();
    }
  }

  return {
    id: `mal-${type.toLowerCase()}-${sequence}-${idx}`,
    type,
    sequence,
    title: songTitle || `${type}${sequence}`,
    songTitle: songTitle || `${type}${sequence}`,
    artist,
    artists: artist ? artist.split(/\s*,\s*/).filter(Boolean) : [],
    episodes,
    videoUrl: null,
    audioUrl: null,
    source: 'MAL',
  };
}

async function fetchMALThemes(malId) {
  const numericId = Number(malId);
  if (!numericId || Number.isNaN(numericId)) return [];
  try {
    const data = await fetchMAL(`/anime/${numericId}?fields=opening_themes,ending_themes`, CACHE_TTL, 8000);
    if (!data) return [];
    const ops = Array.isArray(data.opening_themes)
      ? data.opening_themes.map((t, idx) => parseMalThemeText(t.text || t, 'OP', idx))
      : [];
    const eds = Array.isArray(data.ending_themes)
      ? data.ending_themes.map((t, idx) => parseMalThemeText(t.text || t, 'ED', idx))
      : [];
    return [...ops, ...eds];
  } catch {
    return [];
  }
}

async function getAnimeThemes(animeTitle, malId = null) {
  if (!animeTitle && !malId) return [];
  const queryKey = malId ? `mal:${malId}` : `title:${animeTitle.toLowerCase().trim()}`;
  const cacheKey = `themes:${queryKey}`;

  const cached = memoryCache.get(cacheKey);
  if (cached && cached.data?.length > 0 && (Date.now() - cached.timestamp < CACHE_TTL)) {
    return cached.data;
  }

  // 1. Try AnimeThemes (video + audio streams)
  try {
    const searchParam = malId 
      ? `filter[has]=resources&filter[site]=MyAnimeList&filter[external_id]=${malId}`
      : `q=${encodeURIComponent(animeTitle)}`;

    const url = `${ANIMETHEMES_API_URL}/anime?${searchParam}&include=animethemes.song.artists,animethemes.animethemeentries.videos`;
    const res = await fetch(url, {
      headers: { 'Accept': 'application/json', 'User-Agent': 'AnimeNationIndia/2.0' },
      signal: AbortSignal.timeout(3500)
    });

    if (res.ok) {
      const json = await res.json();
      const anime = json.anime?.[0];
      if (anime && Array.isArray(anime.animethemes) && anime.animethemes.length > 0) {
        const themes = anime.animethemes.map(t => {
          const song = t.song || {};
          const artists = (song.artists || []).map(a => a.name).filter(Boolean);
          const video = t.animethemeentries?.[0]?.videos?.[0];

          return {
            id: t.id,
            type: t.type, // 'OP' or 'ED'
            sequence: t.sequence || 1,
            title: song.title || `${t.type}${t.sequence || 1}`,
            songTitle: song.title || `${t.type}${t.sequence || 1}`,
            artist: artists.join(', ') || 'Unknown Artist',
            artists,
            episodes: '',
            videoUrl: video?.link || null,
            audioUrl: video?.audio?.link || null,
            resolution: video?.resolution || 720,
            source: 'AnimeThemes',
          };
        });

        setBoundedCache(memoryCache, cacheKey, { data: themes, timestamp: Date.now() });
        return themes;
      }
    }
  } catch {
    // Fall through to MAL Official API v2
  }

  // 2. Reliable fallback: Official MyAnimeList v2 opening_themes & ending_themes
  if (malId) {
    const malThemes = await fetchMALThemes(malId);
    if (malThemes.length > 0) {
      setBoundedCache(memoryCache, cacheKey, { data: malThemes, timestamp: Date.now() });
      return malThemes;
    }
  }

  return [];
}

module.exports = {
  getAnimeThemes
};
