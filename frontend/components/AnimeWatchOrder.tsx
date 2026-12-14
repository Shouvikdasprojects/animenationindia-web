'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { WatchOrderStep } from '../lib/franchise-order';

interface AnimeWatchOrderProps {
  steps: WatchOrderStep[];
}

export default function AnimeWatchOrder({ steps }: AnimeWatchOrderProps) {
  const [filterMode, setFilterMode] = useState<'ALL' | 'MAIN'>('ALL');

  if (!steps || steps.length <= 1) return null;

  const mainOnlySteps = steps.filter((s) => {
    const fmt = s.format.toUpperCase();
    const isMain =
      fmt === 'TV' ||
      fmt === 'TV_SHORT' ||
      s.relationType.includes('Season') ||
      s.relationType.includes('Canon');
    return isMain || s.isCurrent;
  });

  const displaySteps =
    filterMode === 'MAIN' && mainOnlySteps.length > 1 ? mainOnlySteps : steps;

  return (
    <div className="rounded-[8px] bg-[#19171b] border border-[#f3e9d6]/12 p-5 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 mb-5 border-b border-[#f3e9d6]/10">
        <div>
          <h3 className="font-editorial text-lg sm:text-xl font-black text-[#f3ede3]">
            Release &amp; Watch Order
          </h3>
          <p className="text-xs text-[#a8a096] mt-0.5">
            Chronological roadmap of all seasons, movies, OVAs, and specials.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFilterMode('ALL')}
            className={`px-3 py-1.5 rounded-[4px] text-xs font-black uppercase tracking-wider border transition-colors cursor-pointer ${
              filterMode === 'ALL'
                ? 'bg-[#e8402a] border-[#e8402a] text-white'
                : 'bg-[#121114] border-[#f3e9d6]/12 text-[#c6beb3] hover:text-[#f3ede3]'
            }`}
          >
            All ({steps.length})
          </button>
          {mainOnlySteps.length > 1 && mainOnlySteps.length < steps.length && (
            <button
              type="button"
              onClick={() => setFilterMode('MAIN')}
              className={`px-3 py-1.5 rounded-[4px] text-xs font-black uppercase tracking-wider border transition-colors cursor-pointer ${
                filterMode === 'MAIN'
                  ? 'bg-[#e8402a] border-[#e8402a] text-white'
                  : 'bg-[#121114] border-[#f3e9d6]/12 text-[#c6beb3] hover:text-[#f3ede3]'
              }`}
            >
              Main Story ({mainOnlySteps.length})
            </button>
          )}
        </div>
      </div>

      {/* Ordered Timeline Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {displaySteps.map((item) => {
          const titleStr =
            typeof item.title === 'string'
              ? item.title
              : (item.title as any)?.english ||
                (item.title as any)?.romaji ||
                'Untitled';
          return (
            <Link
              key={`${item.id}-${item.step}`}
              href={`/series/anime/${item.slug || item.id}`}
              className={`group flex items-center gap-3.5 p-3 rounded-[6px] border transition-all duration-200 ${
                item.isCurrent
                  ? 'bg-[#e8402a]/12 border-[#e8402a]/60'
                  : 'bg-[#121114] border-[#f3e9d6]/10 hover:border-[#d9a93f]/55'
              }`}
            >
              {/* Numbered Rank */}
              <div
                className={`w-8 h-8 rounded-[4px] flex items-center justify-center font-black text-xs shrink-0 ${
                  item.isCurrent
                    ? 'bg-[#e8402a] text-white'
                    : 'bg-[#19171b] text-[#d9a93f] border border-[#f3e9d6]/12'
                }`}
              >
                {String(item.step).padStart(2, '0')}
              </div>

              {/* Thumbnail */}
              <div className="w-11 h-16 rounded-[4px] overflow-hidden shrink-0 bg-[#19171b] border border-[#f3e9d6]/10">
                <img
                  src={item.image || '/ani-logo.png'}
                  alt={titleStr}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              {/* Meta */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                  <span
                    className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-[2px] ${
                      item.isCurrent
                        ? 'bg-[#e8402a] text-white'
                        : 'bg-[#19171b] text-[#d9a93f] border border-[#f3e9d6]/10'
                    }`}
                  >
                    {item.relationType}
                  </span>
                  {item.isCurrent && (
                    <span className="text-[9px] font-bold text-[#d9a93f]">
                      Current
                    </span>
                  )}
                </div>
                <h4 className="text-xs font-bold text-[#f3ede3] group-hover:text-[#d9a93f] transition-colors truncate">
                  {titleStr}
                </h4>
                <div className="text-[11px] text-[#8d857b] mt-0.5 flex items-center gap-1.5">
                  <span>{item.format}</span>
                  {item.year && <span>· {item.year}</span>}
                </div>
              </div>

              <ChevronRight
                size={15}
                className="text-[#6f6860] group-hover:text-[#d9a93f] shrink-0 transition-colors"
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
