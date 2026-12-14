import Link from 'next/link';
import { Flame, ArrowLeft } from 'lucide-react';
import { dataEngine } from '@/lib/data-engine';

interface MediumGenresPageProps {
  medium: 'manga' | 'manhwa' | 'manhua' | 'novels' | 'webnovels';
  title: string;
  basePath: string;
  accentClass?: string;
}

const FALLBACK_READING_GENRES = [
  { name: 'Action', type: 'genre', description: 'High-stakes battles, martial arts & survival' },
  { name: 'Adventure', type: 'genre', description: 'Epic journeys, quests & uncharted worlds' },
  { name: 'Comedy', type: 'genre', description: 'Laugh-out-loud gags, parody & lighthearted fun' },
  { name: 'Drama', type: 'genre', description: 'Emotional stakes, character growth & conflict' },
  { name: 'Fantasy', type: 'genre', description: 'Magic systems, dungeons, guilds & kingdoms' },
  { name: 'Horror', type: 'genre', description: 'Dark suspense, survival horror & eerie dread' },
  { name: 'Mystery', type: 'genre', description: 'Puzzles, investigations & unexpected twists' },
  { name: 'Romance', type: 'genre', description: 'Slow-burn chemistry, love stories & drama' },
  { name: 'Sci-Fi', type: 'genre', description: 'Cyberpunk, space opera & futuristic worlds' },
  { name: 'Slice of Life', type: 'genre', description: 'Everyday moments, healing & warm stories' },
  { name: 'Sports', type: 'genre', description: 'Rivalries, tournaments & team spirit' },
  { name: 'Supernatural', type: 'genre', description: 'Spirits, curses, yokai & otherworldly powers' },
  { name: 'Thriller', type: 'genre', description: 'Mind games, tension & edge-of-seat pacing' },
  { name: 'Psychological', type: 'genre', description: 'Strategy, morality & deep character minds' },
  { name: 'Mecha', type: 'theme', description: 'Giant robots, pilots & sci-fi warfare' },
];

export default async function MediumGenresPage({
  medium,
  title,
  basePath,
  accentClass = 'text-[#d9a93f]',
}: MediumGenresPageProps) {
  const apiRes = await dataEngine.getGenres().catch(() => null);
  const rawList: any[] = Array.isArray(apiRes?.genres)
    ? apiRes.genres
    : Array.isArray(apiRes)
    ? apiRes
    : [];

  const cleaned = (rawList.length > 0 ? rawList : FALLBACK_READING_GENRES)
    .map((g: any) => ({
      name: String(g?.name || '').trim(),
      type: String(g?.type || 'genre').toLowerCase(),
      description: String(g?.description || `Explore ${g?.name} ${medium} titles.`),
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
          key={`${g.type}-${g.name}`}
          href={`${basePath}/popular?genre=${encodeURIComponent(g.name)}`}
          className="rounded-[8px] bg-[#19171b] hover:bg-[#211e23] border border-[#f3e9d6]/10 hover:border-[#d9a93f]/50 p-4 transition-all hover:-translate-y-0.5 group"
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
    <main className="min-h-screen bg-[#121114] text-[#f3ede3] pt-24 lg:pt-28 pb-20 px-4 sm:px-8">
      <div className="container mx-auto max-w-[1440px] flex flex-col gap-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#f3e9d6]/10 pb-6">
          <div>
            <Link
              href={basePath}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#a8a096] hover:text-[#d9a93f] mb-3 transition-colors"
            >
              <ArrowLeft size={14} /> Back to {title}
            </Link>
            <h1 className="font-editorial text-3xl sm:text-4xl font-black tracking-tight flex items-center gap-3">
              <Flame className={accentClass} size={28} />
              <span>{title} Genres</span>
            </h1>
            <p className="text-sm text-[#a8a096] mt-1.5">
              {cleaned.length} official AniNexus genres, themes &amp; demographics for {medium} — synced with AniList &amp; MAL.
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
