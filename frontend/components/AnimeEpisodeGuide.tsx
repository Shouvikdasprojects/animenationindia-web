'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  List,
  LayoutGrid,
  Calendar,
  Star,
  CheckCircle2,
  Play,
} from 'lucide-react';
import { TMDBEpisode } from '../lib/tmdb-api';
import AnimeWatchOrder from './AnimeWatchOrder';
import { buildFranchiseWatchOrder } from '../lib/franchise-order';

interface AnimeEpisodeGuideProps {
  anime: any;
  extraInfo?: any;
  episodes?: any[];
  tmdbEpisodes?: TMDBEpisode[];
  relations?: any[];
  posterFallback?: string;
}

type ViewMode = 'list' | 'grid';
type ActiveTab = 'episodes' | 'watchorder';

const CHUNK_SIZE = 50;

export default function AnimeEpisodeGuide({
  anime,
  extraInfo,
  episodes = [],
  tmdbEpisodes = [],
  relations = [],
  posterFallback = '/ani-logo.png',
}: AnimeEpisodeGuideProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('episodes');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [watchedEps, setWatchedEps] = useState<Record<number, boolean>>({});
  const [selectedRange, setSelectedRange] = useState<number>(0);

  const animeId = anime.mal_id || anime.id || extraInfo?.idMal || extraInfo?.id || 0;
  const watchSlug = anime.slug || animeId;
  const totalEpisodeCount =
    anime.episodes || extraInfo?.episodes || episodes.length || 12;

  const episodeList = useMemo(() => {
    if (episodes.length > 0) return episodes;
    return Array.from({ length: totalEpisodeCount }, (_, i) => ({
      mal_id: i + 1,
      title: `Episode ${i + 1}`,
      score: null,
      aired: null,
    }));
  }, [episodes, totalEpisodeCount]);

  const totalChunks = Math.ceil(episodeList.length / CHUNK_SIZE);
  const displayedEpisodes = useMemo(() => {
    if (episodeList.length <= CHUNK_SIZE) return episodeList;
    const start = selectedRange * CHUNK_SIZE;
    return episodeList.slice(start, start + CHUNK_SIZE);
  }, [episodeList, selectedRange]);

  const franchiseCount =
    relations.filter((r: any) => {
      const fmt = r.node?.format || r.node?.type || '';
      return ['TV', 'MOVIE', 'OVA', 'ONA', 'SPECIAL'].includes(fmt?.toUpperCase());
    }).length + 1;

  const watchOrderSteps = useMemo(() => {
    return buildFranchiseWatchOrder(anime, relations);
  }, [anime, relations]);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(`ani_watched_eps_${animeId}`) || '{}'
      );
      setWatchedEps(saved);
    } catch {}
  }, [animeId]);

  const toggleWatchedEp = (epNum: number) => {
    setWatchedEps((prev) => {
      const next = { ...prev, [epNum]: !prev[epNum] };
      try {
        localStorage.setItem(`ani_watched_eps_${animeId}`, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const watchedCount = Object.values(watchedEps).filter(Boolean).length;

  return (
    <section className="pt-1">
      {/* ── Aniwaves Editorial Section Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 mb-5 border-b border-[#f3e9d6]/10">
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-center pr-3 border-r-2 border-[#e8402a] leading-none">
            <span className="text-[10px] font-black tracking-[0.14em] text-[#d9a93f]">
              CH.01
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="font-editorial text-xl sm:text-2xl font-black text-[#f3ede3] leading-tight">
                Franchise Guide &amp; Episodes
              </h2>
              {franchiseCount > 1 && (
                <span className="text-[10px] font-black uppercase tracking-[0.1em] px-2 py-0.5 rounded-[3px] bg-[#19171b] border border-[#d9a93f]/40 text-[#d9a93f]">
                  {franchiseCount} Franchise Titles
                </span>
              )}
            </div>
            <p className="text-xs text-[#a8a096] mt-0.5">
              {watchedCount > 0
                ? `${watchedCount} / ${episodeList.length} episodes watched`
                : 'Track your watch progress per episode or follow the full franchise order'}
            </p>
          </div>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-[4px] border transition-colors cursor-pointer ${
              viewMode === 'list'
                ? 'bg-[#e8402a] border-[#e8402a] text-white'
                : 'bg-[#19171b] border-[#f3e9d6]/12 text-[#a8a096] hover:text-[#f3ede3]'
            }`}
            title="List View"
            aria-label="List view"
          >
            <List size={15} />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-[4px] border transition-colors cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-[#e8402a] border-[#e8402a] text-white'
                : 'bg-[#19171b] border-[#f3e9d6]/12 text-[#a8a096] hover:text-[#f3ede3]'
            }`}
            title="Grid View"
            aria-label="Grid view"
          >
            <LayoutGrid size={15} />
          </button>
        </div>
      </div>

      {/* ── Aniwaves Rectangular Tab Switcher ── */}
      <div className="flex items-center gap-2 mb-6 flex-wrap">
        <button
          type="button"
          onClick={() => setActiveTab('episodes')}
          className={`px-4 py-2 rounded-[4px] text-xs font-black uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
            activeTab === 'episodes'
              ? 'bg-[#e8402a] border-[#e8402a] text-white'
              : 'bg-[#19171b] border-[#f3e9d6]/12 text-[#c6beb3] hover:text-[#f3ede3] hover:border-[#d9a93f]/50'
          }`}
        >
          Episode Guide ({episodeList.length})
        </button>

        {watchOrderSteps.length > 1 && (
          <button
            type="button"
            onClick={() => setActiveTab('watchorder')}
            className={`px-4 py-2 rounded-[4px] text-xs font-black uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
              activeTab === 'watchorder'
                ? 'bg-[#e8402a] border-[#e8402a] text-white'
                : 'bg-[#19171b] border-[#f3e9d6]/12 text-[#c6beb3] hover:text-[#f3ede3] hover:border-[#d9a93f]/50'
            }`}
          >
            Release &amp; Watch Order ({watchOrderSteps.length})
          </button>
        )}
      </div>

      {/* ── TAB CONTENT ── */}
      {activeTab === 'episodes' ? (
        <>
          {/* Episode Range Selector (>50 eps) */}
          {totalChunks > 1 && (
            <div className="flex items-center gap-1.5 mb-5 overflow-x-auto pb-1 no-scrollbar">
              <span className="text-[11px] font-bold text-[#a8a096] uppercase tracking-wider shrink-0 mr-1 hidden sm:inline">
                Range:
              </span>
              {Array.from({ length: totalChunks }, (_, idx) => {
                const start = idx * CHUNK_SIZE + 1;
                const end = Math.min((idx + 1) * CHUNK_SIZE, episodeList.length);
                const isSelected = selectedRange === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedRange(idx)}
                    className={`px-3 py-1 rounded-[4px] text-xs font-bold whitespace-nowrap border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#d9a93f] border-[#d9a93f] text-[#121114] font-black'
                        : 'bg-[#19171b] border-[#f3e9d6]/12 text-[#c6beb3] hover:border-[#d9a93f]/50'
                    }`}
                  >
                    {start}–{end}
                  </button>
                );
              })}
            </div>
          )}

          {viewMode === 'list' ? (
            <div className="flex flex-col gap-3">
              {displayedEpisodes.map((ep: any, index: number) => {
                const epNum = ep.mal_id || selectedRange * CHUNK_SIZE + index + 1;
                const tmdbEp = tmdbEpisodes.find((t) => t.episodeNumber === epNum);
                const epTitle = tmdbEp?.name || ep.title || `Episode ${epNum}`;
                const epOverview = tmdbEp?.overview || ep.synopsis || null;
                const epAirDate =
                  tmdbEp?.airDate ||
                  (ep.aired
                    ? new Date(ep.aired).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })
                    : null);
                const stillImage = tmdbEp?.stillUrl || ep.images?.jpg?.image_url || null;
                const runtime = tmdbEp?.runtime
                  ? `${tmdbEp.runtime}m`
                  : ep.duration
                  ? `${ep.duration}m`
                  : null;
                const epScore = ep.score ? String(ep.score) : null;
                const watched = watchedEps[epNum] || false;

                return (
                  <div
                    key={epNum}
                    className={`group flex gap-3.5 rounded-[6px] border p-3 transition-all duration-200 ${
                      watched
                        ? 'border-emerald-500/35 bg-emerald-500/[0.06]'
                        : 'border-[#f3e9d6]/10 bg-[#19171b] hover:border-[#d9a93f]/55 hover:bg-[#1e1b22]'
                    }`}
                  >
                    {/* 16:9 Thumbnail */}
                    <Link
                      href={`/watch/${watchSlug}?ep=${epNum}`}
                      className="relative aspect-video w-36 sm:w-44 shrink-0 rounded-[4px] overflow-hidden bg-[#121114]"
                    >
                      <img
                        src={stillImage || posterFallback}
                        alt={epTitle}
                        loading="lazy"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = posterFallback;
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-[2px] bg-[#121114]/90 border border-[#d9a93f]/40 text-[#d9a93f] text-[10px] font-black">
                        EP {epNum}
                      </span>
                      {runtime && (
                        <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-[2px] bg-[#121114]/85 text-[#f3ede3] text-[10px] font-bold">
                          {runtime}
                        </span>
                      )}
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/35">
                        <span className="w-8 h-8 rounded-full bg-[#e8402a] flex items-center justify-center shadow-lg">
                          <Play size={13} className="text-white fill-white ml-0.5" />
                        </span>
                      </div>
                    </Link>

                    {/* Episode Details */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                      <div>
                        <Link
                          href={`/watch/${watchSlug}?ep=${epNum}`}
                          className="text-sm font-bold text-[#f3ede3] group-hover:text-[#d9a93f] transition-colors line-clamp-1"
                        >
                          {epTitle}
                        </Link>
                        {epOverview && (
                          <p className="text-xs text-[#a8a096] leading-relaxed line-clamp-2 mt-1">
                            {epOverview}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-2 text-[11px] text-[#8d857b] flex-wrap">
                        {epAirDate && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar size={11} />
                            {epAirDate}
                          </span>
                        )}
                        {epScore && (
                          <span className="inline-flex items-center gap-1 text-[#d9a93f] font-bold">
                            <Star size={11} className="fill-[#d9a93f]" />
                            {epScore}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Mark Watched */}
                    <div className="shrink-0 flex items-center">
                      <button
                        type="button"
                        onClick={() => toggleWatchedEp(epNum)}
                        title={watched ? 'Mark as Unwatched' : 'Mark as Watched'}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer ${
                          watched
                            ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-300'
                            : 'border-[#f3e9d6]/12 bg-[#121114] text-[#a8a096] hover:text-[#f3ede3] hover:border-[#d9a93f]/50'
                        }`}
                      >
                        <CheckCircle2 size={12} />
                        <span className="hidden sm:inline">{watched ? 'Watched' : 'Mark'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* ── GRID VIEW ── */
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {displayedEpisodes.map((ep: any, index: number) => {
                const epNum = ep.mal_id || selectedRange * CHUNK_SIZE + index + 1;
                const tmdbEp = tmdbEpisodes.find((t) => t.episodeNumber === epNum);
                const epTitle = tmdbEp?.name || ep.title || `Episode ${epNum}`;
                const stillImage = tmdbEp?.stillUrl || ep.images?.jpg?.image_url || null;
                const runtime = tmdbEp?.runtime ? `${tmdbEp.runtime}m` : null;
                const watched = watchedEps[epNum] || false;

                return (
                  <div key={epNum} className="relative group">
                    <Link
                      href={`/watch/${watchSlug}?ep=${epNum}`}
                      className={`flex flex-col rounded-[6px] overflow-hidden border transition-all duration-200 ${
                        watched
                          ? 'border-emerald-500/40 bg-emerald-500/[0.06]'
                          : 'border-[#f3e9d6]/10 bg-[#19171b] hover:border-[#d9a93f]/60'
                      }`}
                    >
                      <div className="relative aspect-video w-full overflow-hidden bg-[#121114]">
                        <img
                          src={stillImage || posterFallback}
                          alt={epTitle}
                          loading="lazy"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = posterFallback;
                          }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-[2px] bg-[#121114]/90 border border-[#d9a93f]/40 text-[#d9a93f] text-[10px] font-black">
                          EP {epNum}
                        </span>
                        {runtime && (
                          <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-[2px] bg-[#121114]/85 text-[#f3ede3] text-[10px] font-bold">
                            {runtime}
                          </span>
                        )}
                      </div>
                      <div className="p-2.5">
                        <p className="text-xs font-bold text-[#f3ede3] line-clamp-1 group-hover:text-[#d9a93f] transition-colors">
                          {epTitle}
                        </p>
                      </div>
                    </Link>

                    <button
                      type="button"
                      onClick={() => toggleWatchedEp(epNum)}
                      className={`absolute bottom-2 right-2 p-1 rounded-[3px] transition-opacity cursor-pointer z-10 ${
                        watched
                          ? 'bg-emerald-500 text-[#121114] opacity-100'
                          : 'bg-[#121114]/90 text-[#c6beb3] border border-[#f3e9d6]/15 opacity-0 group-hover:opacity-100'
                      }`}
                      title={watched ? 'Unmark' : 'Mark Watched'}
                    >
                      <CheckCircle2 size={12} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <AnimeWatchOrder steps={watchOrderSteps} />
      )}
    </section>
  );
}
