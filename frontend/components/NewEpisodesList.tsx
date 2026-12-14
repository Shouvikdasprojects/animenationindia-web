'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Play } from 'lucide-react';

interface EpisodeData {
  id: number;
  idMal: number | null;
  slug?: string;
  title: {
    english?: string | null;
    romaji?: string | null;
  } | string | null;
  coverImage?: {
    large?: string;
  };
  airingEpisode?: number;
  airingAt?: number;
  format?: string;
}

export default function NewEpisodesList({ episodes }: { episodes: EpisodeData[] }) {
  const [showCount, setShowCount] = useState(12);

  const formatTime = (timestamp?: number) => {
    if (!timestamp) return 'TBA';
    const date = new Date(timestamp * 1000);
    return date
      .toLocaleTimeString('en-US', {
        timeZone: 'Asia/Kolkata',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })
      .toLowerCase();
  };

  const visibleEpisodes = episodes.slice(0, showCount);
  const hasMore = showCount < episodes.length;

  if (!episodes || episodes.length === 0) return null;

  return (
    <section className="w-full">
      {/* Aniwaves Editorial Header */}
      <div className="flex items-end justify-between gap-4 border-b border-[#f3e9d6]/10 pb-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-center pr-3 border-r-2 border-[#e8402a] leading-none">
            <span className="text-[10px] font-black tracking-[0.14em] text-[#d9a93f]">
              TODAY
            </span>
          </div>
          <div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-black text-[#f3ede3] tracking-tight leading-tight">
              New Episodes
            </h2>
          </div>
        </div>
        <Link
          href="/schedule"
          className="inline-flex items-center gap-1 text-xs font-bold text-[#d9a93f] hover:text-[#e8402a] transition-colors shrink-0"
        >
          Release calendar <ChevronRight size={14} />
        </Link>
      </div>

      {/* Sharp Editorial 3-Column Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {visibleEpisodes.map((ep: any, idx) => {
          let rawTitle = '';
          if (typeof ep?.title === 'string' && ep.title.trim()) {
            rawTitle = ep.title.trim();
          } else if (ep?.title && typeof ep.title === 'object') {
            if (typeof ep.title.english === 'string' && ep.title.english.trim()) {
              rawTitle = ep.title.english.trim();
            } else if (typeof ep.title.romaji === 'string' && ep.title.romaji.trim()) {
              rawTitle = ep.title.romaji.trim();
            } else if (typeof ep.title.userPreferred === 'string' && ep.title.userPreferred.trim()) {
              rawTitle = ep.title.userPreferred.trim();
            }
          }
          if (!rawTitle && typeof ep?.name === 'string') {
            rawTitle = ep.name.trim();
          }
          const title = rawTitle || 'New Episode';
          const isDub = title.toLowerCase().includes('dub');
          const formattedTitle = isDub ? title : `(Sub) ${title}`;
          const type = ep?.format === 'TV' ? 'Sub | Dub' : 'Subtitled';

          return (
            <Link
              href={`/series/anime/${ep?.slug || ep?.idMal || ep?.id}`}
              key={`${ep?.slug || ep?.id || idx}-${idx}`}
              className="group flex items-center gap-3.5 p-2.5 rounded-[6px] bg-[#19171b] border border-[#f3e9d6]/10 hover:border-[#d9a93f]/55 transition-all"
            >
              {/* 16:9 Thumbnail */}
              <div className="relative w-32 h-20 shrink-0 rounded-[4px] overflow-hidden bg-[#121114] border border-[#f3e9d6]/10">
                <img
                  src={ep.coverImage?.large || '/ani-logo.png'}
                  alt={title}
                  loading="lazy"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/ani-logo.png';
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="w-8 h-8 rounded-full bg-[#e8402a] flex items-center justify-center shadow-lg">
                    <Play size={13} className="text-white fill-white ml-0.5" />
                  </span>
                </div>
              </div>

              {/* Meta */}
              <div className="flex flex-col justify-between h-full py-0.5 flex-1 min-w-0">
                <h4 className="text-sm font-bold text-[#f3ede3] group-hover:text-[#d9a93f] transition-colors line-clamp-2 leading-snug">
                  {formattedTitle}
                </h4>
                <div className="mt-2 flex justify-between items-end gap-2">
                  <div className="flex flex-col text-[11px] text-[#a8a096]">
                    <span>{ep.airingEpisode ? `Episode ${ep.airingEpisode}` : 'Latest Episode'}</span>
                    <span className="text-[#8d857b]">{type}</span>
                  </div>
                  <span suppressHydrationWarning className="text-xs font-black text-[#d9a93f] shrink-0">
                    {formatTime(ep.airingAt)}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Sharp Editorial Actions */}
      <div className="flex flex-col sm:flex-row gap-3 mt-6">
        {hasMore && (
          <button
            type="button"
            onClick={() => setShowCount((prev) => prev + 12)}
            className="flex-1 py-3 rounded-[4px] bg-[#19171b] hover:bg-[#232027] border border-[#f3e9d6]/12 text-[#f3ede3] text-xs font-black uppercase tracking-[0.14em] transition-colors cursor-pointer"
          >
            Show More Episodes
          </button>
        )}
        <Link
          href="/schedule"
          className="flex-1 py-3 rounded-[4px] bg-[#e8402a] hover:bg-[#d23a24] text-white text-center text-xs font-black uppercase tracking-[0.14em] transition-colors"
        >
          View Release Calendar
        </Link>
      </div>
    </section>
  );
}
