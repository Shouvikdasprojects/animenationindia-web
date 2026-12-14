import Link from 'next/link';
import { dataEngine } from '@/lib/data-engine';
import { Trophy, Award, Star, ChevronRight } from 'lucide-react';
import SafeImage from '@/components/SafeImage';
import type { Metadata } from 'next';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Anime Awards & Winners | Anime Nation India',
  description: 'Explore Official Industry Honours and Data-Driven Community Anime Awards — Anime of the Year, Best Action, Romance, Fantasy, Movie & more.',
};

function slugifyTitle(title: string, malId?: number | null, aniId?: number | null): string {
  const base = String(title || '')
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^\w\s-]/g, ' ')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return base || String(malId || aniId || '');
}

export default async function AwardsPage() {
  const [officialRes, communityRes] = await Promise.all([
    dataEngine.getLatestAwards().catch(() => null),
    dataEngine.getCommunityAwardsByYear(new Date().getFullYear()).catch(() => null),
  ]);

  const year = officialRes?.year || communityRes?.year || new Date().getFullYear();
  const officialCategories: any[] = Array.isArray(officialRes?.categories) ? officialRes.categories : [];
  const communityOverall: any[] = Array.isArray(communityRes?.overall) ? communityRes.overall : [];
  const communityCategories: any[] = Array.isArray(communityRes?.categories) ? communityRes.categories : [];

  return (
    <div className="min-h-screen bg-[#121114] text-[#f3ede3] pt-24 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        {/* Aniwaves Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#a8a096] mb-4">
          <Link href="/home" className="hover:text-[#f3ede3]">Home</Link>
          <span>/</span>
          <Link href="/anime" className="hover:text-[#f3ede3]">Anime</Link>
          <span>/</span>
          <span className="text-[#f3ede3]">Awards</span>
        </nav>

        {/* Header */}
        <div className="pb-6 mb-10 border-b border-[#f3e9d6]/10">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-[#d9a93f]">
            <Trophy size={13} /> {year} HONOURS &amp; RANKINGS
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-black text-[#f3ede3] mt-1">
            Anime Awards ({year})
          </h1>
          <p className="text-sm text-[#a8a096] mt-1.5 max-w-2xl">
            Both Official Industry Honours and live Community Awards across 12 genres &amp; movies powered by AniNexus.
          </p>
        </div>

        {/* 1. Official Industry Honours */}
        {officialCategories.length > 0 && (
          <section className="mb-14">
            <div className="flex items-center gap-3 mb-5">
              <div className="flex flex-col items-center pr-3 border-r-2 border-[#e8402a] leading-none">
                <span className="text-[10px] font-black tracking-[0.14em] text-[#d9a93f]">OFFICIAL</span>
              </div>
              <div>
                <h2 className="font-editorial text-xl sm:text-2xl font-black text-[#f3ede3]">
                  Official Industry Winners
                </h2>
                <p className="text-xs text-[#a8a096]">Curated honours with verified Franchise Vault HD posters</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {officialCategories.map((cat: any, idx: number) => {
                const winner = cat.winner || {};
                const titleStr =
                  typeof winner.title === 'string'
                    ? winner.title
                    : winner.title?.english || winner.title?.romaji || winner.title?.native || 'TBA';
                const posterUrl = winner.imageUrl || winner.poster || null;
                const slugOrId = winner.franchiseSlug || winner.slug || winner.malId || winner.aniId || '';
                return (
                  <Link
                    key={cat.slug || idx}
                    href={slugOrId ? `/series/anime/${slugOrId}` : '/anime'}
                    className="group rounded-[8px] bg-[#19171b] border border-[#f3e9d6]/10 hover:border-[#d9a93f]/60 p-4 transition-all flex gap-4 items-center"
                  >
                    <SafeImage
                      src={posterUrl}
                      fallbackSrc="/ani-logo.png"
                      alt={titleStr}
                      className="w-20 h-28 rounded-[4px] object-cover shrink-0 border border-[#f3e9d6]/10 bg-[#121114]"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-[#d9a93f]">
                        <Award size={12} /> {cat.category || cat.name || 'Winner'}
                      </span>
                      <h3 className="text-sm font-bold text-[#f3ede3] group-hover:text-[#d9a93f] transition-colors mt-1.5 line-clamp-2">
                        {titleStr}
                      </h3>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#a8a096] group-hover:text-[#f3ede3] mt-2">
                        View details <ChevronRight size={12} />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* 2. Community Awards — AOTY Top 3 */}
        {communityOverall.length > 0 && (
          <section className="mb-14">
            <div className="flex items-center gap-3 mb-5">
              <div className="flex flex-col items-center pr-3 border-r-2 border-[#e8402a] leading-none">
                <span className="text-[10px] font-black tracking-[0.14em] text-[#d9a93f]">TOP 3</span>
              </div>
              <div>
                <h2 className="font-editorial text-xl sm:text-2xl font-black text-[#f3ede3]">
                  Community Anime of the Year ({year})
                </h2>
                <p className="text-xs text-[#a8a096]">Highest-rated TV &amp; ONA releases ranked by AniList community score</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {communityOverall.map((item: any, idx: number) => {
                const href = `/series/anime/${slugifyTitle(item.title, item.malId, item.aniId)}`;
                return (
                  <Link
                    key={item.aniId || idx}
                    href={href}
                    className={`group rounded-[8px] overflow-hidden border bg-[#19171b] transition-all ${
                      idx === 0
                        ? 'border-[#d9a93f]/70'
                        : 'border-[#f3e9d6]/12 hover:border-[#d9a93f]/55'
                    }`}
                  >
                    <div className="relative aspect-[16/9] w-full bg-[#121114] overflow-hidden">
                      <img
                        src={item.bannerImage || item.coverImage || '/ani-logo.png'}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#19171b] via-transparent to-transparent" />
                      <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-[3px] text-[10px] font-black uppercase ${
                        idx === 0 ? 'bg-[#d9a93f] text-[#121114]' : 'bg-[#121114]/90 text-[#f3ede3] border border-[#f3e9d6]/15'
                      }`}>
                        #{idx + 1} {idx === 0 ? 'WINNER' : 'RUNNER-UP'}
                      </span>
                      {item.averageScore && (
                        <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-1 rounded-[3px] bg-[#121114]/90 text-[#d9a93f] text-xs font-black">
                          <Star size={11} className="fill-[#d9a93f]" />
                          {(item.averageScore / 10).toFixed(1)}
                        </span>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="text-base font-black text-[#f3ede3] group-hover:text-[#d9a93f] transition-colors line-clamp-1">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#a8a096] mt-1 line-clamp-2">
                        {item.description || 'Explore full episode guide, scores & cast details.'}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* 3. Community Genre & Movie Winners (12 Categories) */}
        {communityCategories.length > 0 && (
          <section>
            <div className="flex items-center gap-3 mb-5">
              <div className="flex flex-col items-center pr-3 border-r-2 border-[#e8402a] leading-none">
                <span className="text-[10px] font-black tracking-[0.14em] text-[#d9a93f]">12</span>
              </div>
              <div>
                <h2 className="font-editorial text-xl sm:text-2xl font-black text-[#f3ede3]">
                  Genre &amp; Movie Winners ({year})
                </h2>
                <p className="text-xs text-[#a8a096]">Auto-curated best anime per genre from AniList community ratings</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {communityCategories.map((cat: any) => {
                const w = cat.winner;
                if (!w) return null;
                const href = `/series/anime/${slugifyTitle(w.title, w.malId, w.aniId)}`;
                return (
                  <Link
                    key={cat.key}
                    href={href}
                    className="group rounded-[8px] bg-[#19171b] border border-[#f3e9d6]/10 hover:border-[#d9a93f]/55 p-3.5 transition-all flex gap-3.5 items-center"
                  >
                    <img
                      src={w.coverImage || '/ani-logo.png'}
                      alt={w.title}
                      loading="lazy"
                      className="w-16 h-24 rounded-[4px] object-cover shrink-0 bg-[#121114]"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#e8402a]">
                        {cat.name}
                      </span>
                      <h3 className="text-sm font-bold text-[#f3ede3] group-hover:text-[#d9a93f] transition-colors mt-1 line-clamp-2 leading-snug">
                        {w.title}
                      </h3>
                      <div className="flex items-center gap-2 mt-1.5 text-[11px] text-[#a8a096]">
                        <span>{w.format || 'TV'}</span>
                        {w.averageScore && (
                          <span className="inline-flex items-center gap-0.5 text-[#d9a93f] font-bold">
                            <Star size={10} className="fill-[#d9a93f]" />
                            {(w.averageScore / 10).toFixed(1)}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
