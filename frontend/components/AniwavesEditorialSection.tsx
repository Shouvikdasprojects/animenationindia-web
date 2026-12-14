'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Play, Sparkles, Flame, Trophy } from 'lucide-react';

interface AniwavesEditorialSectionProps {
  latestEpisodes: any[];
  trending: any[];
  popular: any[];
  topRated: any[];
  upcoming: any[];
  genres: Array<{ name: string; slug: string }>;
}

function getTitle(item: any): string {
  if (!item) return 'Anime';
  if (typeof item.title === 'string') return item.title;
  return item.title?.english || item.title?.romaji || item.titles?.primary || 'Anime';
}

function getPoster(item: any): string {
  return (
    item?.coverImage?.extraLarge ||
    item?.coverImage?.large ||
    item?.images?.poster ||
    '/placeholder-poster.png'
  );
}

function getScore(item: any): string | null {
  const s = item?.averageScore;
  if (typeof s === 'number' && s > 0) {
    return (s > 10 ? s / 10 : s).toFixed(1);
  }
  return null;
}

function getHref(item: any): string {
  return `/series/anime/${item?.slug || item?.idMal || item?.id}`;
}

export default function AniwavesEditorialSection({
  latestEpisodes = [],
  trending = [],
  popular = [],
  topRated = [],
  upcoming = [],
  genres = [],
}: AniwavesEditorialSectionProps) {
  const [topTab, setTopTab] = useState<'trending' | 'popular' | 'rated'>('trending');

  const top10List =
    topTab === 'trending'
      ? trending.slice(0, 10)
      : topTab === 'popular'
      ? popular.slice(0, 10)
      : topRated.slice(0, 10);

  const featuredEpisode = latestEpisodes[0] || null;
  const sideEpisodes = latestEpisodes.slice(1, 9);

  return (
    <section className="w-full">
      {/* 2-Column Editorial Layout (Main + 340px Sidebar like Aniwaves) */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-8 items-start">
        {/* LEFT MAIN COLUMN */}
        <div className="flex flex-col gap-12 min-w-0">
          {/* CH.03 Editorial Latest Episodes (2x2 Featured + Grid) */}
          {latestEpisodes.length > 0 && (
            <div>
              <div className="flex items-end justify-between gap-4 mb-5">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-[0.18em] text-[#d9a93f]">
                    CH.03 · JUST AIRED
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#f3ede3] tracking-tight mt-0.5">
                    Latest Episodes
                  </h2>
                </div>
                <Link
                  href="/anime/latest"
                  className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#d9a93f] hover:underline"
                >
                  View all <ChevronRight size={14} />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {/* 2x2 Featured Tile */}
                {featuredEpisode && (
                  <Link
                    href={getHref(featuredEpisode)}
                    className="aniwaves-card col-span-2 row-span-2 group relative rounded-2xl overflow-hidden bg-[#19171b] border border-[#f3e9d6]/12 hover:border-[#e8402a]/50 flex flex-col justify-end min-h-[340px] shadow-2xl"
                  >
                    <img
                      src={featuredEpisode.bannerImage || getPoster(featuredEpisode)}
                      alt={getTitle(featuredEpisode)}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#121114] via-[#121114]/55 to-transparent" />
                    <div className="relative z-10 p-5 flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded bg-[#e8402a] text-white text-[10px] font-black uppercase tracking-wider">
                          EP {featuredEpisode.airingEpisode || featuredEpisode.episodes || 1} · LATEST
                        </span>
                        {getScore(featuredEpisode) && (
                          <span className="hanko-stamp">{getScore(featuredEpisode)}</span>
                        )}
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black text-[#f3ede3] group-hover:text-[#e8402a] transition-colors line-clamp-2">
                        {getTitle(featuredEpisode)}
                      </h3>
                      {featuredEpisode.description && (
                        <p className="text-xs text-[#d9d1c5]/85 line-clamp-2">
                          {String(featuredEpisode.description).replace(/<[^>]*>/g, '')}
                        </p>
                      )}
                      <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#e8402a] mt-1">
                        <Play size={13} fill="currentColor" /> Watch Guide
                      </span>
                    </div>
                  </Link>
                )}

                {/* Remaining 2:3 Editorial Cards with Clip-Path Synopsis Reveal */}
                {sideEpisodes.map((item: any, idx: number) => {
                  const score = getScore(item);
                  const title = getTitle(item);
                  return (
                    <Link
                      key={item.slug || item.id || idx}
                      href={getHref(item)}
                      className="aniwaves-card group flex flex-col gap-2"
                    >
                      <div className="relative aspect-[2/3] w-full rounded-[13px] overflow-hidden bg-[#211e23] border border-[#f3e9d6]/10 group-hover:border-[#e8402a]/50 shadow-lg">
                        <img
                          src={getPoster(item)}
                          alt={title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#e8402a] text-white text-[10px] font-black uppercase">
                          EP {item.airingEpisode || item.episodes || 'NEW'}
                        </div>
                        {score && (
                          <span className="hanko-stamp absolute bottom-2 right-2 group-hover:opacity-0 transition-opacity duration-200">
                            {score}
                          </span>
                        )}
                        {/* Clip-path synopsis reveal on hover */}
                        <div className="card-reveal absolute inset-0 bg-[#121114]/92 backdrop-blur-md p-3 flex flex-col justify-end">
                          <p className="text-[11px] font-bold text-[#e8402a] uppercase tracking-wider mb-1">
                            {item.format || 'TV'} · {item.seasonYear || '2026'}
                          </p>
                          <p className="text-[11px] text-[#f3ede3]/90 line-clamp-4 leading-relaxed">
                            {item.description
                              ? String(item.description).replace(/<[^>]*>/g, '')
                              : `Explore episode guide, cast & watch order for ${title}.`}
                          </p>
                        </div>
                      </div>
                      <h3 className="text-[14px] font-extrabold text-[#f3ede3] group-hover:text-[#e8402a] transition-colors line-clamp-2 leading-snug">
                        {title}
                      </h3>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Top Upcoming Ranked Rows */}
          {upcoming.length > 0 && (
            <div className="rounded-2xl bg-[#19171b] border border-[#f3e9d6]/10 p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#d9a93f]">
                    COMING SOON
                  </span>
                  <h3 className="text-xl font-black text-[#f3ede3]">Top Upcoming</h3>
                </div>
                <Link
                  href="/anime/upcoming"
                  className="text-xs font-bold text-[#d9a93f] hover:underline inline-flex items-center gap-1"
                >
                  View all <ChevronRight size={14} />
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {upcoming.slice(0, 6).map((item: any, idx: number) => (
                  <Link
                    key={item.slug || item.id || idx}
                    href={getHref(item)}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-[#211e23]/70 hover:bg-[#2b272d] border border-[#f3e9d6]/8 hover:border-[#e8402a]/40 transition-all group"
                  >
                    <span className="w-7 text-center font-black text-base text-[#d9a93f]">
                      0{idx + 1}
                    </span>
                    <img
                      src={getPoster(item)}
                      alt={getTitle(item)}
                      loading="lazy"
                      className="w-10 h-14 rounded-lg object-cover shrink-0 bg-black/40"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#f3ede3] group-hover:text-[#e8402a] truncate">
                        {getTitle(item)}
                      </p>
                      <p className="text-[11px] text-[#a8a096] mt-0.5">
                        {item.format || 'TV'} · {item.seasonYear || 'Upcoming'}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT SIDEBAR (340px: Top 10 + Anime Genres) */}
        <aside className="flex flex-col gap-6">
          {/* Top 10 Widget */}
          <div className="rounded-2xl bg-[#19171b] border border-[#f3e9d6]/12 p-5 shadow-xl">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="text-lg font-black text-[#f3ede3] flex items-center gap-2">
                <Trophy size={17} className="text-[#d9a93f]" /> Top 10 Anime
              </h3>
            </div>

            <div className="grid grid-cols-3 gap-1.5 mb-4 bg-[#121114] p-1 rounded-xl border border-[#f3e9d6]/8">
              {[
                { key: 'trending', label: 'Trending' },
                { key: 'popular', label: 'Popular' },
                { key: 'rated', label: 'Top Rated' },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTopTab(t.key as any)}
                  className={`py-1.5 rounded-lg text-[11px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                    topTab === t.key
                      ? 'bg-[#e8402a] text-white shadow'
                      : 'text-[#a8a096] hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2">
              {top10List.map((item: any, idx: number) => {
                const rank = String(idx + 1).padStart(2, '0');
                const score = getScore(item);
                const isPodium = idx < 3;
                return (
                  <Link
                    key={item.slug || item.id || idx}
                    href={getHref(item)}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#211e23] transition-colors group"
                  >
                    <span
                      className={`w-7 text-center font-black text-lg tabular-nums shrink-0 ${
                        isPodium ? 'text-[#d9a93f]' : 'text-[#a8a096]/60'
                      }`}
                    >
                      {rank}
                    </span>
                    <img
                      src={getPoster(item)}
                      alt={getTitle(item)}
                      loading="lazy"
                      className="w-10 h-14 rounded-lg object-cover shrink-0 bg-[#211e23]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-bold text-[#f3ede3] group-hover:text-[#e8402a] truncate">
                        {getTitle(item)}
                      </p>
                      <p className="text-[11px] text-[#a8a096] mt-0.5 flex items-center gap-2">
                        <span>{item.format || 'TV'}</span>
                        {item.seasonYear && <span>· {item.seasonYear}</span>}
                        {score && <span className="text-[#d9a93f] font-bold">★ {score}</span>}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Anime Genres Widget */}
          <div className="rounded-2xl bg-[#19171b] border border-[#f3e9d6]/12 p-5 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-black text-[#f3ede3] flex items-center gap-2">
                <Flame size={16} className="text-[#e8402a]" /> Anime Genres
              </h3>
              <Link href="/genres" className="text-[11px] font-bold text-[#d9a93f] hover:underline">
                All Genres →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {genres.slice(0, 16).map((g) => (
                <Link
                  key={g.slug}
                  href={`/anime/popular?genre=${encodeURIComponent(g.name)}`}
                  className="px-3 py-2 rounded-xl bg-[#211e23]/70 hover:bg-[#2b272d] border border-[#f3e9d6]/8 hover:border-[#e8402a]/40 text-xs font-semibold text-[#d9d1c5] hover:text-white truncate transition-all hover:-translate-y-0.5"
                >
                  {g.name}
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
