'use client';

import Link from 'next/link';

interface AnimeFranchiseUniverseProps {
  relations: any[];
}

export default function AnimeFranchiseUniverse({ relations }: AnimeFranchiseUniverseProps) {
  if (!relations || relations.length === 0) return null;

  const sorted = [...relations].sort((a, b) => {
    const ka =
      (a.node?.startDate?.year || 9999) * 10000 +
      (a.node?.startDate?.month || 12) * 100 +
      (a.node?.startDate?.day || 31);
    const kb =
      (b.node?.startDate?.year || 9999) * 10000 +
      (b.node?.startDate?.month || 12) * 100 +
      (b.node?.startDate?.day || 31);
    return ka - kb;
  });

  const getHref = (edge: any) => {
    const node = edge.node;
    if (node?.type === 'MANGA') {
      const id = node.slug || node.idMal || node.id;
      const country = (node.countryOfOrigin || '').toUpperCase();
      const fmt = (node.format || '').toUpperCase();
      if (country === 'KR' || fmt === 'MANHWA') return `/manhwa/${id}`;
      if (country === 'CN' || fmt === 'MANHUA') return `/manhua/${id}`;
      if (fmt === 'NOVEL' || fmt === 'LIGHT NOVEL') return `/novels/${id}`;
      return `/manga/${id}`;
    }
    return `/series/anime/${node?.slug || node?.idMal || node?.id}`;
  };

  const getCoverImage = (node: any) => {
    return (
      node?.coverImage?.extraLarge ||
      node?.coverImage?.large ||
      node?.coverImage?.medium ||
      '/ani-logo.png'
    );
  };

  return (
    <section className="pt-2">
      {/* Aniwaves Editorial Header */}
      <div className="flex items-end justify-between gap-4 pb-4 mb-5 border-b border-[#f3e9d6]/10">
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-center pr-3 border-r-2 border-[#e8402a] leading-none">
            <span className="text-[10px] font-black tracking-[0.14em] text-[#d9a93f]">
              SERIES
            </span>
          </div>
          <div>
            <h2 className="font-editorial text-xl sm:text-2xl font-black text-[#f3ede3] leading-tight">
              Franchise Universe &amp; Chronology
            </h2>
            <p className="text-xs text-[#a8a096] mt-0.5">
              {sorted.length} parts in chronological release order — seasons, movies, OVAs &amp; specials
            </p>
          </div>
        </div>
      </div>

      {/* Responsive 2:3 Editorial Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-4 gap-y-6">
        {sorted.map((edge: any, idx: number) => {
          const node = edge.node;
          const title =
            node?.title?.english ||
            node?.title?.romaji ||
            node?.title?.native ||
            'Unknown';
          const cover = getCoverImage(node);
          const relationType = String(edge.relationType || edge.relation || 'RELATED').toUpperCase();
          const isCurrent = relationType === 'CURRENT';
          const label = isCurrent ? 'CURRENT' : relationType.replace(/_/g, ' ');
          const format = node?.format || node?.type || 'TV';
          const year = node?.startDate?.year;
          const episodes = node?.episodes;

          return (
            <Link
              key={`${node?.slug || node?.id}-${idx}`}
              href={getHref(edge)}
              className={`group flex flex-col rounded-[6px] overflow-hidden border transition-all duration-200 ${
                isCurrent
                  ? 'bg-[#e8402a]/10 border-[#e8402a]/70'
                  : 'bg-[#19171b] border-[#f3e9d6]/10 hover:border-[#d9a93f]/60 hover:-translate-y-0.5'
              }`}
            >
              <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#121114]">
                <img
                  src={cover}
                  alt={title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-[2px] bg-[#121114]/90 border border-[#f3e9d6]/15 text-[#d9a93f] text-[10px] font-black">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span
                  className={`absolute bottom-2 left-2 px-1.5 py-0.5 rounded-[2px] text-[9px] font-black uppercase tracking-wider ${
                    isCurrent
                      ? 'bg-[#e8402a] text-white'
                      : 'bg-[#121114]/90 text-[#f3ede3] border border-[#f3e9d6]/15'
                  }`}
                >
                  {label}
                </span>
              </div>

              <div className="p-2.5 flex flex-col gap-1">
                <h3 className="text-xs font-bold text-[#f3ede3] group-hover:text-[#d9a93f] transition-colors line-clamp-2 leading-snug">
                  {title}
                </h3>
                <div className="text-[11px] text-[#a8a096] flex items-center gap-1.5 flex-wrap">
                  <span>{format}</span>
                  {year && <span>· {year}</span>}
                  {episodes && <span>· {episodes} ep</span>}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
