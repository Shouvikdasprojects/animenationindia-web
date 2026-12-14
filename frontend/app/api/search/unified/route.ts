import { NextResponse } from 'next/server';
import { dataEngine } from '@/lib/data-engine';
import { getNews } from '@/lib/getNews';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') || '').trim();
  if (!q) {
    return NextResponse.json({ anime: [], manga: [], characters: [], studios: [], news: [] });
  }

  try {
    const [suggestRes, allRes, mangaRes, charRes, studiosRes, newsList] = await Promise.all([
      dataEngine.searchSuggest(q, 8).catch(() => null),
      dataEngine.searchAll(q, 12).catch(() => null),
      dataEngine.getMangaList({ q, limit: 8 }).catch(() => null),
      dataEngine.searchCharacters(q, 1, 8).catch(() => null),
      dataEngine.getStudios(1, 50).catch(() => null),
      getNews().catch(() => []),
    ]);

    const qLower = q.toLowerCase();
    const mapMedia = (item: any, kind: 'anime' | 'manga') => {
      const tl0 = item.timeline?.[0] || {};
      const id = item.ids?.malId || tl0.ids?.malId || item.ids?.aniId || item.slug;
      const title = item.titles?.primary || item.titles?.english || item.title || item.slug;
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 60);
      return {
        id,
        slug: item.slug,
        href: kind === 'manga' ? `/manga/${slug}-${id}` : `/series/anime/${slug}-${id}`,
        title,
        poster: item.images?.poster || '/ani-logo.png',
        format: item.type || item.format || tl0.format || (kind === 'manga' ? 'MANGA' : 'TV'),
        score: item.scores?.weightedAverage ?? tl0.scores?.combinedAverage ?? null,
      };
    };

    const rawSuggest = Array.isArray(suggestRes?.suggestions) ? suggestRes.suggestions : [];
    const rawAnime = Array.isArray(allRes?.results)
      ? allRes.results
      : Array.isArray(allRes?.anime)
        ? allRes.anime
        : Array.isArray(allRes)
          ? allRes
          : rawSuggest;
    const rawManga = Array.isArray(mangaRes?.manga)
      ? mangaRes.manga
      : Array.isArray(mangaRes?.results)
        ? mangaRes.results
        : Array.isArray(mangaRes)
          ? mangaRes
          : [];
    const rawChars = Array.isArray(charRes?.characters)
      ? charRes.characters
      : Array.isArray(charRes?.results)
        ? charRes.results
        : Array.isArray(charRes)
          ? charRes
          : [];
    const rawStudios = Array.isArray(studiosRes?.studios) ? studiosRes.studios : [];

    const anime = rawAnime.slice(0, 10).map((a: any) => mapMedia(a, 'anime'));
    const manga = rawManga.slice(0, 8).map((m: any) => mapMedia(m, 'manga'));
    const characters = rawChars.slice(0, 8).map((c: any) => ({
      id: c.characterId || c.malId || c.slug,
      name: c.name?.full || c.name || c.slug,
      image: c.image || '/ani-logo.png',
      href: `/characters/${c.characterId || c.malId || c.slug}`,
    }));
    const studios = rawStudios
      .filter((s: any) => (s.name || '').toLowerCase().includes(qLower))
      .slice(0, 5)
      .map((s: any) => ({
        name: s.name,
        slug: s.slug,
        count: s.count || 0,
        href: `/studios/${s.slug}`,
      }));
    const news = (Array.isArray(newsList) ? newsList : [])
      .filter((n: any) => (n.title || '').toLowerCase().includes(qLower))
      .slice(0, 6)
      .map((n: any) => ({
        id: n.id,
        title: n.title,
        image: n.image,
        href: `/news/${n.id}`,
        date: n.dateFormatted,
      }));

    return NextResponse.json(
      { anime, manga, characters, studios, news },
      { headers: { 'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=600' } }
    );
  } catch (err: any) {
    return NextResponse.json({ anime: [], manga: [], characters: [], studios: [], news: [], error: err.message }, { status: 500 });
  }
}
