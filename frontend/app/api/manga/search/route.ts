import { NextResponse } from 'next/server';
import { dataEngine } from '@/lib/data-engine';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') || '').trim();
  const type = (searchParams.get('type') || '').trim().toUpperCase();
  const page = parseInt(searchParams.get('page') || '1', 10);

  if (!q && !type) {
    return NextResponse.json({ results: [] });
  }

  try {
    const mappedType =
      type === 'NOVEL' || type === 'LIGHTNOVEL' ? 'LIGHT_NOVEL' : type === 'ALL' ? '' : type;
    const res = await dataEngine.getMangaList({
      q: q || undefined,
      type: mappedType || undefined,
      page,
      limit: 24,
    });
    const list: any[] = Array.isArray(res?.manga) ? res.manga : Array.isArray(res) ? res : [];

    const results = list.map((m: any) => {
      const malId = m.ids?.malId || m.malId;
      const aniId = m.ids?.aniId || m.aniId;
      const score = m.scores?.weightedAverage || m.scores?.mal?.score || m.scores?.anilist?.score;
      return {
        id: malId || (aniId ? `al-${aniId}` : m.slug),
        idMal: malId || null,
        slug: m.slug,
        title: {
          english: m.titles?.primary || m.titles?.english || m.slug,
          romaji: m.titles?.romaji || m.titles?.primary || m.slug,
        },
        coverImage: {
          large: m.images?.poster || m.coverImage?.large || '/placeholder-poster.png',
          extraLarge: m.images?.poster || m.coverImage?.extraLarge || '/placeholder-poster.png',
        },
        averageScore: typeof score === 'number' ? Math.round(score * 10) : null,
        type: m.type || 'MANGA',
        format: m.type || 'MANGA',
        chapters: m.chapters || null,
        volumes: m.volumes || null,
        status: m.status || 'FINISHED',
        genres: Array.isArray(m.genres) ? m.genres.map((g: any) => (typeof g === 'string' ? g : g.name)) : [],
      };
    });

    return NextResponse.json(
      { results },
      { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=1800' } }
    );
  } catch (err: any) {
    return NextResponse.json({ results: [], error: err.message }, { status: 500 });
  }
}
