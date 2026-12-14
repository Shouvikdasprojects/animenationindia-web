import Link from 'next/link';
import { dataEngine } from '@/lib/data-engine';
import { Building2, Film } from 'lucide-react';
import type { Metadata } from 'next';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Animation Studios | Anime Nation India',
  description: 'Explore top Japanese & global animation studios and their highest-rated anime franchises.',
};

export default async function StudiosPage() {
  const res = await dataEngine.getStudios();
  const studios: any[] = Array.isArray(res?.studios) ? res.studios : [];

  return (
    <div className="min-h-screen bg-[#121114] text-[#f3ede3] pt-24 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#a8a096] mb-4">
          <Link href="/home" className="hover:text-[#f3ede3]">Home</Link>
          <span>/</span>
          <Link href="/anime" className="hover:text-[#f3ede3]">Anime</Link>
          <span>/</span>
          <span className="text-[#f3ede3]">Studios</span>
        </nav>

        <div className="pb-6 mb-10 border-b border-[#f3e9d6]/10">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-[#d9a93f]">
            <Building2 size={13} /> PRODUCTION HOUSES
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-black text-[#f3ede3] mt-1">
            Animation Studios ({studios.length.toLocaleString()})
          </h1>
          <p className="text-sm text-[#a8a096] mt-1.5">
            Browse anime by studio — Toei Animation, Sunrise, J.C.STAFF, MAPPA, ufotable, Madhouse, Kyoto Animation &amp; more.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {studios.slice(0, 96).map((studio: any) => (
            <Link
              key={studio.slug}
              href={`/studios/${studio.slug}`}
              className="group rounded-[8px] bg-[#19171b] border border-[#f3e9d6]/10 hover:border-[#d9a93f]/55 p-4 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="text-base font-bold text-[#f3ede3] group-hover:text-[#d9a93f] transition-colors truncate">
                    {studio.name}
                  </h2>
                  <span className="shrink-0 inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-[3px] bg-[#121114] border border-[#f3e9d6]/10 text-[#d9a93f]">
                    <Film size={11} /> {studio.animeCount}
                  </span>
                </div>
                {Array.isArray(studio.topWorks) && studio.topWorks.length > 0 && (
                  <div className="grid grid-cols-4 gap-2">
                    {studio.topWorks.slice(0, 4).map((w: any, wIdx: number) => (
                      <div
                        key={`${studio.slug}-${w.slug || 'w'}-${wIdx}`}
                        className="aspect-[2/3] rounded-[4px] overflow-hidden bg-[#121114] border border-[#f3e9d6]/10"
                      >
                        <img
                          src={w.poster || '/ani-logo.png'}
                          alt={w.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
