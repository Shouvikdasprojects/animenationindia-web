import { NextResponse } from 'next/server';
import { dataEngine } from '@/lib/data-engine';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') || '').trim();
  const rawPage = parseInt(searchParams.get('page') || '1', 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const format = (searchParams.get('format') || '').trim();
  const genre = (searchParams.get('genre') || '').trim();
  const status = (searchParams.get('status') || '').trim();
  const year = (searchParams.get('year') || '').trim();

  try {
    let rawItems: any[] = [];
    if (q && !genre && !format && !status && !year) {
      const res = await dataEngine.searchAll(q, 48);
      const list = Array.isArray(res?.results)
        ? res.results
        : Array.isArray(res?.anime)
          ? res.anime
          : Array.isArray(res)
            ? res
            : [];
      const start = (page - 1) * 24;
      rawItems = list.slice(start, start + 24);
    } else if (!q && !genre && !format && !status && !year) {
      const res = await dataEngine.getTopAnime('trending', 24, page);
      rawItems = Array.isArray(res?.franchises) ? res.franchises : Array.isArray(res) ? res : [];
    } else {
      const qs = new URLSearchParams();
      if (q) qs.set('q', q);
      if (genre) qs.set('genre', genre);
      if (format) qs.set('format', format);
      if (status) qs.set('status', status);
      if (year) qs.set('year', year);
      qs.set('page', String(page));
      qs.set('limit', '24');
      const res = await dataEngine.filterMedia(qs.toString());
      rawItems = Array.isArray(res?.franchises) ? res.franchises : Array.isArray(res) ? res : [];
    }

    const media = rawItems.map((f: any) => {
      const tl0 = f.timeline?.[0] || {};
      const malId = f.ids?.malId || tl0.ids?.malId || f.malId;
      const aniId = f.ids?.aniId || tl0.ids?.aniId || f.aniId;
      const score = f.scores?.weightedAverage || f.scores?.mal?.score || f.scores?.anilist?.score;
      return {
        id: malId || (aniId ? `al-${aniId}` : f.slug),
        idMal: malId || null,
        slug: f.slug,
        idSystem: malId ? 'mal' : 'anilist',
        title: {
          english: f.titles?.primary || f.titles?.english || f.title || f.slug,
          romaji: f.titles?.romaji || f.titles?.primary || f.slug,
        },
        coverImage: {
          large: f.images?.poster || f.coverImage?.large || '/placeholder-poster.png',
          extraLarge: f.images?.poster || f.coverImage?.extraLarge || '/placeholder-poster.png',
        },
        averageScore: typeof score === 'number' ? Math.round(score * 10) : null,
        format: f.format || tl0.format || 'TV',
        status: f.status || tl0.status || 'FINISHED',
        episodes: f.totalEpisodes || tl0.episodes || null,
        seasonYear: f.startYear || tl0.year || null,
        genres: Array.isArray(f.genres) ? f.genres.map((g: any) => (typeof g === 'string' ? g : g.name)) : [],
        description: f.overview || f.synopsis || '',
      };
    });

    return NextResponse.json(
      {
        media,
        pageInfo: {
          total: media.length,
          currentPage: page,
          hasNextPage: media.length >= 24,
        },
      },
      { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=1800' } }
    );
  } catch (err: any) {
    return NextResponse.json({ media: [], error: err.message }, { status: 500 });
  }
}
