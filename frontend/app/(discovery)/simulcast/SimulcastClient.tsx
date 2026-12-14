'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Loader2, Calendar, Star } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 15 }, (_, i) => 2013 + i).reverse(); // 2027 down to 2013
const SEASONS = ['winter', 'spring', 'summer', 'fall'] as const;
const ANINEXUS_BASE = (
  process.env.NEXT_PUBLIC_ANINEXUS_URL || 'https://ani-nexus.onrender.com'
).replace(/\/+$/, '');

function getCurrentSeasonName(): (typeof SEASONS)[number] {
  const month = new Date().getMonth();
  if (month >= 0 && month <= 2) return 'winter';
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  return 'fall';
}

function getTitle(item: any): string {
  return (
    item?.titles?.primary ||
    item?.titles?.english ||
    item?.titles?.romaji ||
    (typeof item?.title === 'string' ? item.title : item?.title?.english || item?.title?.romaji) ||
    'Anime'
  );
}

function getPoster(item: any): string {
  const p = item?.images?.poster || item?.coverImage?.extraLarge || item?.coverImage?.large || item?.coverImage;
  return typeof p === 'string' && p.startsWith('http') ? p : '/ani-logo.png';
}

function getScore(item: any): string | null {
  const s =
    item?.timeline?.[0]?.scores?.combinedAverage ??
    item?.timeline?.[0]?.scores?.anilist?.score ??
    item?.averageScore ??
    null;
  if (typeof s === 'number' && s > 0) {
    return (s > 10 ? s / 10 : s).toFixed(1);
  }
  return null;
}

export default function SimulcastClient() {
  const currentSeason = getCurrentSeasonName();
  const [year, setYear] = useState<number>(CURRENT_YEAR);
  const [season, setSeason] = useState<string>(currentSeason);
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [total, setTotal] = useState<number>(0);

  useEffect(() => {
    let active = true;
    const fetchSeasonalAnime = async () => {
      setLoading(true);
      try {
        const isNow = year === CURRENT_YEAR && season === currentSeason;
        const url = isNow
          ? `${ANINEXUS_BASE}/api/v1/seasons/now?limit=36`
          : `${ANINEXUS_BASE}/api/v1/seasons/${year}/${season.toUpperCase()}?limit=36`;

        const res = await fetch(url);
        if (!res.ok) throw new Error('AniNexus error');
        const json = await res.json();
        const payload = json?.data || json;
        let list: any[] = Array.isArray(payload?.franchises)
          ? payload.franchises
          : Array.isArray(payload?.results)
          ? payload.results
          : [];

        // Fallback to /filter when an archive season has few docs
        if (list.length === 0) {
          const fbRes = await fetch(
            `${ANINEXUS_BASE}/api/v1/filter?season=${season.toUpperCase()}&year=${year}&limit=36&sort=popularity`
          );
          if (fbRes.ok) {
            const fbJson = await fbRes.json();
            list = Array.isArray(fbJson?.data?.results) ? fbJson.data.results : [];
          }
        }

        if (active) {
          setData(list);
          setTotal(Number(payload?.total || list.length));
        }
      } catch {
        if (active) {
          setData([]);
          setTotal(0);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchSeasonalAnime();
    return () => {
      active = false;
    };
  }, [year, season, currentSeason]);

  return (
    <div className="bg-[#121114] text-[#f3ede3] min-h-screen pt-24 pb-24">
      <div className="container mx-auto px-4 sm:px-8 max-w-[1440px]">
        {/* Aniwaves Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#a8a096] mb-4">
          <Link href="/home" className="hover:text-[#f3ede3]">Home</Link>
          <span>/</span>
          <Link href="/anime" className="hover:text-[#f3ede3]">Anime</Link>
          <span>/</span>
          <span className="text-[#f3ede3]">Simulcast</span>
        </nav>

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 mb-8 border-b border-[#f3e9d6]/10">
          <div>
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#d9a93f]">
              SEASONAL ARCHIVE &amp; LIVE AIRING
            </span>
            <h1 className="font-editorial text-3xl sm:text-4xl font-black text-[#f3ede3] mt-1">
              Simulcast Season — <span className="capitalize text-[#e8402a]">{season}</span> {year}
            </h1>
            <p className="text-sm text-[#a8a096] mt-1.5 max-w-2xl">
              Live seasonal anime powered directly by AniNexus. Jump across years and seasons from {YEARS[YEARS.length - 1]} to {YEARS[0]}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Season Pills */}
            <div className="flex items-center gap-1 bg-[#19171b] border border-[#f3e9d6]/12 rounded-[6px] p-1">
              {SEASONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSeason(s)}
                  className={`px-3 py-1.5 rounded-[4px] text-xs font-black uppercase tracking-wider transition-colors cursor-pointer ${
                    season === s
                      ? 'bg-[#e8402a] text-white'
                      : 'text-[#a8a096] hover:text-[#f3ede3]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Year Select */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[6px] bg-[#19171b] border border-[#f3e9d6]/12">
              <Calendar size={14} className="text-[#d9a93f]" />
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="bg-transparent text-xs font-black text-[#f3ede3] focus:outline-none cursor-pointer"
                aria-label="Select Year"
              >
                {YEARS.map((y) => (
                  <option key={y} value={y} className="bg-[#19171b] text-[#f3ede3]">
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Count Strip */}
        <div className="flex items-center justify-between mb-5 text-xs text-[#a8a096]">
          <span>
            Showing <strong className="text-[#f3ede3]">{data.length}</strong>
            {total > data.length ? ` of ${total}` : ''} titles for <strong className="capitalize text-[#d9a93f]">{season} {year}</strong>
          </span>
          <Link href="/schedule" className="text-[#d9a93f] hover:underline font-bold">
            Weekly Airing Schedule →
          </Link>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-24 text-[#a8a096] gap-2.5">
            <Loader2 size={20} className="animate-spin text-[#e8402a]" />
            <span className="text-sm font-bold">Loading {season} {year} simulcasts...</span>
          </div>
        ) : data.length === 0 ? (
          <div className="rounded-[8px] bg-[#19171b] border border-[#f3e9d6]/10 p-12 text-center text-[#a8a096]">
            No titles found for <span className="capitalize text-[#f3ede3] font-bold">{season} {year}</span> yet. Try another season or year.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-7">
            {data.map((item: any, idx: number) => {
              const title = getTitle(item);
              const poster = getPoster(item);
              const score = getScore(item);
              const slugOrId = item.slug || item.timeline?.[0]?.ids?.malId || idx;
              const fmt = String(item.timeline?.[0]?.format || 'TV').toUpperCase();
              const status = String(item.timeline?.[0]?.status || '').toUpperCase();
              const eps = item.totalEpisodes || item.timeline?.[0]?.episodeCount || null;
              return (
                <Link
                  key={`${slugOrId}-${idx}`}
                  href={`/series/anime/${slugOrId}`}
                  className="group flex flex-col gap-2"
                >
                  <div className="relative aspect-[2/3] w-full rounded-[6px] overflow-hidden bg-[#19171b] border border-[#f3e9d6]/10 group-hover:border-[#d9a93f]/60 transition-all">
                    <img
                      src={poster}
                      alt={title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2 left-2 flex items-center gap-1">
                      <span className="px-1.5 py-0.5 rounded-[2px] bg-[#121114]/90 text-[#f3ede3] text-[10px] font-bold uppercase">
                        {fmt}
                      </span>
                      {status === 'RELEASING' && (
                        <span className="px-1.5 py-0.5 rounded-[2px] bg-[#e8402a] text-white text-[10px] font-black uppercase">
                          AIRING
                        </span>
                      )}
                    </div>
                    {score && (
                      <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[2px] bg-[#121114]/90 border border-[#d9a93f]/40 text-[#d9a93f] text-[10px] font-black">
                        <Star size={10} className="fill-[#d9a93f]" />
                        {score}
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[#f3ede3] group-hover:text-[#d9a93f] transition-colors line-clamp-2 leading-snug">
                      {title}
                    </h3>
                    {eps && <p className="text-[11px] text-[#8d857b] mt-0.5">{eps} eps</p>}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
