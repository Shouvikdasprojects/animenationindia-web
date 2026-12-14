// backend/services/tmdbService.js
// TMDB API Unblocked Proxy Service for 4K Backdrops, Logos, Episode Stills & Watch Providers

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMG_ORIGINAL = 'https://image.tmdb.org/t/p/original';
const TMDB_IMG_STILL = 'https://image.tmdb.org/t/p/w780';
const TMDB_IMG_W92 = 'https://image.tmdb.org/t/p/w92';

const memoryCache = new Map();
const CACHE_TTL = 12 * 60 * 60 * 1000; // 12 hours

const setBoundedCache = (map, key, val, maxSize = 400) => {
  if (map.size >= maxSize) {
    const firstKey = map.keys().next().value;
    if (firstKey !== undefined) map.delete(firstKey);
  }
  map.set(key, val);
};

async function tmdbFetch(path, params = {}, timeoutMs = 4500) {
  const apiKey = (process.env.TMDB_API_KEY || '').trim();
  if (!apiKey) return null;

  const qs = new URLSearchParams({ api_key: apiKey, ...params });
  try {
    const res = await fetch(`${TMDB_BASE_URL}${path}?${qs.toString()}`, {
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function mapProviders(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const p of list) {
    if (!p?.provider_name || !p?.logo_path || seen.has(p.provider_name)) continue;
    seen.add(p.provider_name);
    out.push({
      name: p.provider_name,
      logoUrl: `${TMDB_IMG_W92}${p.logo_path}`,
    });
  }
  return out.slice(0, 8);
}

async function getHeroBackdrop(title) {
  const enriched = await getAnimeEnrichment(title);
  if (!enriched) return null;
  return {
    tmdbId: enriched.tmdbId,
    backdropUrl: enriched.backdropUrl,
    logoUrl: enriched.logoUrl,
    overview: enriched.overview || null,
    voteAverage: enriched.voteAverage || null,
  };
}

async function getAnimeEnrichment(title, year) {
  if (!title || !String(title).trim()) return null;
  const cleanTitle = String(title)
    .replace(/\(.*?\)/g, '')
    .replace(/\[.*?\]/g, '')
    .replace(/Season\s+\d+/i, '')
    .trim();
  if (!cleanTitle) return null;

  const cacheKey = `tmdb:anime:${cleanTitle.toLowerCase()}:${year || ''}`;
  const cached = memoryCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }

  const search = await tmdbFetch('/search/multi', {
    query: cleanTitle,
    include_adult: 'false',
    language: 'en-US',
  });

  const candidates = (search?.results || []).filter(
    (r) => r.media_type === 'tv' || r.media_type === 'movie'
  );
  if (candidates.length === 0) return null;

  const targetYear = year ? Number(year) : null;
  const best = candidates
    .map((c) => {
      let score = 0;
      if (c.original_language === 'ja') score += 5;
      if (Array.isArray(c.genre_ids) && c.genre_ids.includes(16)) score += 5;
      const itemYear = Number((c.first_air_date || c.release_date || '').slice(0, 4));
      if (targetYear && itemYear && Math.abs(itemYear - targetYear) <= 1) score += 3;
      if (c.media_type === 'tv') score += 1;
      return { c, score };
    })
    .sort((a, b) => b.score - a.score)[0].c;

  const mediaType = best.media_type === 'movie' ? 'movie' : 'tv';
  const details = await tmdbFetch(`/${mediaType}/${best.id}`, {
    append_to_response: 'images,videos,watch/providers',
    include_image_language: 'en,ja,null',
  });
  if (!details) return null;

  const logos = details.images?.logos || [];
  const logo = logos.find((l) => l.iso_639_1 === 'en') || logos.find((l) => l.iso_639_1 === 'ja') || logos[0];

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

  const result = {
    tmdbId: details.id,
    mediaType,
    originalLanguage: details.original_language || 'ja',
    spokenLanguages: (details.spoken_languages || []).map((l) => ({
      name: l.english_name || l.name || '',
      iso: l.iso_639_1 || '',
    })),
    subtitleLanguages: [],
    logoUrl: logo?.file_path ? `${TMDB_IMG_ORIGINAL}${logo.file_path}` : null,
    backdropUrl: details.backdrop_path ? `${TMDB_IMG_ORIGINAL}${details.backdrop_path}` : null,
    trailerYoutubeId: trailer?.key || null,
    overview: details.overview || null,
    voteAverage: details.vote_average || null,
    providers: { in: inProv, us: usProv },
    watchProvidersIndia: inProv,
    watchProvidersGlobal: usProv,
    episodes: [],
  };

  setBoundedCache(memoryCache, cacheKey, { data: result, timestamp: Date.now() });
  return result;
}

async function getSeasonEpisodes(tmdbId, seasonNumber = 1) {
  const idNum = Number(tmdbId);
  if (!idNum || Number.isNaN(idNum)) return [];

  const seasonNum = Number(seasonNumber) || 1;
  const cacheKey = `tmdb:ep:${idNum}:${seasonNum}`;
  const cached = memoryCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }

  const data = await tmdbFetch(`/tv/${idNum}/season/${seasonNum}`, { language: 'en-US' });
  const list = Array.isArray(data?.episodes) ? data.episodes : [];
  const episodes = list.map((ep, idx) => ({
    episodeNumber: ep.episode_number ?? idx + 1,
    name: ep.name || `Episode ${idx + 1}`,
    overview: ep.overview || '',
    stillUrl: ep.still_path ? `${TMDB_IMG_STILL}${ep.still_path}` : null,
    airDate: ep.air_date || '',
    runtime: ep.runtime ?? null,
  }));

  setBoundedCache(memoryCache, cacheKey, { data: episodes, timestamp: Date.now() });
  return episodes;
}

module.exports = {
  getHeroBackdrop,
  getAnimeEnrichment,
  getSeasonEpisodes,
};
