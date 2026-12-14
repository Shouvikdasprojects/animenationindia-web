import Link from 'next/link';
import { dataEngine } from '@/lib/data-engine';
import { Flame } from 'lucide-react';
import type { Metadata } from 'next';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Explore Anime Genres, Themes & Demographics | Anime Nation India',
  description: 'Browse all official AniList & MAL genres, themes, and demographics powered by AniNexus.',
};

export default async function GenresPage() {
  const apiRes = await dataEngine.getGenres().catch(() => null);
  const rawList: any[] = Array.isArray(apiRes?.genres)
    ? apiRes.genres
    : Array.isArray(apiRes)
    ? apiRes
    : [];

  const cleaned = rawList
    .map((g: any) => ({
      name: String(g?.name || '').trim(),
      slug: String(g?.slug || '').trim(),
      type: String(g?.type || 'genre').toLowerCase(),
      description: String(g?.description || `Explore ${g?.name} anime titles.`),
    }))
    .filter(
      (g) =>
        g.name &&
        g.type !== 'adult' &&
        !['hentai', 'ecchi', 'erotica', 'rx'].includes(g.name.toLowerCase())
    );

  const coreGenres = cleaned.filter((g) => g.type === 'genre');
  const themes = cleaned.filter((g) => g.type === 'theme');
  const demographics = cleaned.filter((g) => g.type === 'demographic');

  const renderGrid = (items: typeof cleaned) => (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
      {items.map((g, idx) => (
        <Link
          key={`${g.type}-${g.slug || g.name}`}
          href={`/anime/popular?genre=${encodeURIComponent(g.name)}`}
          className="group rounded-[8px] bg-[#19171b] hover:bg-[#211e23] border border-[#f3e9d6]/10 hover:border-[#d9a93f]/55 p-4 transition-all hover:-translate-y-0.5"
        >
          <span className="text-[10px] font-black text-[#d9a93f] tabular-nums">
            {String(idx + 1).padStart(2, '0')}
          </span>
          <p className="font-bold text-sm text-[#f3ede3] group-hover:text-[#d9a93f] transition-colors mt-1">
            {g.name}
          </p>
          <p className="text-[11px] text-[#a8a096] mt-1 line-clamp-2">
            {g.description}
          </p>
        </Link>
      ))}
    </div>
  );

  return (
    <main className="min-h-screen bg-[#121114] text-[#f3ede3] pt-24 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 flex flex-col gap-12">
        <div>
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#a8a096] mb-4">
            <Link href="/home" className="hover:text-[#f3ede3]">Home</Link>
            <span>/</span>
            <Link href="/anime" className="hover:text-[#f3ede3]">Anime</Link>
            <span>/</span>
            <span className="text-[#f3ede3]">Genres</span>
          </nav>

          <div className="pb-6 border-b border-[#f3e9d6]/10">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-[#d9a93f]">
              <Flame size={13} /> ANILIST &amp; MAL DIRECTORY
            </span>
            <h1 className="font-editorial text-3xl sm:text-4xl font-black text-[#f3ede3] mt-1">
              Explore Anime Genres ({cleaned.length})
            </h1>
            <p className="text-sm text-[#a8a096] mt-1.5 max-w-2xl">
              Every official genre, theme, and demographic synced live from AniNexus — click any card to browse top anime.
            </p>
          </div>
        </div>

        {coreGenres.length > 0 && (
          <section>
            <h2 className="text-xs font-black uppercase tracking-[0.16em] text-[#d9a93f] mb-4">
              Core Genres ({coreGenres.length})
            </h2>
            {renderGrid(coreGenres)}
          </section>
        )}

        {themes.length > 0 && (
          <section>
            <h2 className="text-xs font-black uppercase tracking-[0.16em] text-[#e8402a] mb-4">
              Themes ({themes.length})
            </h2>
            {renderGrid(themes)}
          </section>
        )}

        {demographics.length > 0 && (
          <section>
            <h2 className="text-xs font-black uppercase tracking-[0.16em] text-[#c6beb3] mb-4">
              Demographics ({demographics.length})
            </h2>
            {renderGrid(demographics)}
          </section>
        )}
      </div>
    </main>
  );
}
