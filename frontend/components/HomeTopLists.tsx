'use client';

import Link from 'next/link';
import { ChevronRight, Star, Trophy } from 'lucide-react';

interface HomeTopListsProps {
  topMovies: any[];
  topTV: any[];
  awards: any[];
  year: number;
}

export default function HomeTopLists({ topMovies, topTV, awards, year }: HomeTopListsProps) {
  const getRating = (score: number | null | undefined) => {
    if (!score || typeof score !== 'number' || score <= 0) return null;
    return (score > 10 ? score / 10 : score).toFixed(2);
  };

  const renderRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <span className="absolute -top-1.5 -left-1.5 z-10 bg-[#e8402a] text-white text-[10px] font-black w-5 h-5 rounded-[3px] flex items-center justify-center shadow-md">
          01
        </span>
      );
    }
    return (
      <span className="absolute -top-1.5 -left-1.5 z-10 bg-[#121114] text-[#d9a93f] text-[10px] font-black w-5 h-5 rounded-[3px] flex items-center justify-center border border-[#f3e9d6]/20 shadow-md">
        {String(rank).padStart(2, '0')}
      </span>
    );
  };

  const renderCardColumn = (
    eyebrow: string,
    title: string,
    viewAllHref: string,
    items: any[],
    mode: 'rating' | 'award'
  ) => (
    <div className="bg-[#19171b] rounded-[8px] p-5 border border-[#f3e9d6]/12 flex flex-col gap-5">
      <div className="flex items-end justify-between gap-3 pb-3 border-b border-[#f3e9d6]/10">
        <div>
          <span className="text-[10px] font-black uppercase tracking-[0.16em] text-[#d9a93f]">
            {eyebrow}
          </span>
          <h3 className="font-editorial text-xl font-black text-[#f3ede3] leading-tight mt-0.5">
            {title}
          </h3>
        </div>
        <Link
          href={viewAllHref}
          className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#d9a93f] hover:text-[#e8402a] transition-colors shrink-0"
        >
          View all <ChevronRight size={13} />
        </Link>
      </div>

      <div className="flex flex-col gap-3.5">
        {items.slice(0, 4).map((anime, index) => {
          const linkId = (anime as any).slug || anime.idMal || anime.id;
          const itemTitle =
            typeof anime.title === 'string'
              ? anime.title
              : anime.title?.english || anime.title?.romaji || 'Anime';
          const image =
            anime.coverImage?.extraLarge ||
            anime.coverImage?.large ||
            anime.images?.poster ||
            anime.imageUrl ||
            '/ani-logo.png';
          const rating = getRating(anime.averageScore);

          return (
            <Link
              key={`${linkId}-${index}`}
              href={`/series/anime/${linkId}`}
              className="flex items-center gap-3.5 group/item p-1.5 -mx-1.5 rounded-[6px] hover:bg-[#232027] transition-colors"
            >
              <div className="relative shrink-0">
                {renderRankBadge(index + 1)}
                <div className="relative w-12 h-16 rounded-[4px] overflow-hidden border border-[#f3e9d6]/12 bg-[#121114]">
                  <img
                    src={image}
                    alt={itemTitle}
                    loading="lazy"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = '/ani-logo.png';
                    }}
                    className="w-full h-full object-cover group-hover/item:scale-105 transition-transform duration-300"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1 min-w-0 flex-1">
                <span className="text-sm font-bold text-[#f3ede3] group-hover/item:text-[#d9a93f] transition-colors line-clamp-1">
                  {itemTitle}
                </span>
                {mode === 'award' ? (
                  <span className="text-[11px] font-bold text-[#d9a93f] inline-flex items-center gap-1">
                    <Trophy size={11} />
                    {anime.category || 'Official Winner'}
                  </span>
                ) : rating ? (
                  <span className="text-xs font-bold text-[#d9a93f] inline-flex items-center gap-1">
                    <Star size={11} className="fill-[#d9a93f]" />
                    {rating}
                  </span>
                ) : (
                  <span className="text-[11px] text-[#8d857b]">Top Rated</span>
                )}
              </div>
              <ChevronRight
                size={14}
                className="text-[#6f6860] group-hover/item:text-[#d9a93f] shrink-0 transition-colors"
              />
            </Link>
          );
        })}
      </div>
    </div>
  );

  return (
    <section className="w-full my-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {renderCardColumn('CINEMA', 'Top Movies', '/anime/popular?format=MOVIE', topMovies, 'rating')}
        {renderCardColumn('SERIES', 'Top TV Series', '/anime/popular?format=TV', topTV, 'rating')}
        {renderCardColumn('HONOURS', `${year} Awards`, '/awards', awards, 'award')}
      </div>
    </section>
  );
}
