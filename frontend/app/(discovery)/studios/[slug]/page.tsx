import Link from 'next/link';
import { notFound } from 'next/navigation';
import { dataEngine } from '@/lib/data-engine';
import { Building2, Star, ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const data = await dataEngine.getStudioDetails(slug);
  const rawStudio = data?.studio;
  const name = typeof rawStudio === 'string' ? rawStudio : rawStudio?.name || slug.replace(/-/g, ' ');
  return {
    title: `${name} Anime Catalog | Anime Nation India`,
    description: `Explore all anime produced by ${name} on Anime Nation India.`,
  };
}

export default async function StudioDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await dataEngine.getStudioDetails(slug);
  if (!data || !data.studio) notFound();

  const studioName = typeof data.studio === 'string' ? data.studio : data.studio?.name || slug.replace(/-/g, ' ');
  const studioCount =
    data.count || (typeof data.studio === 'object' ? data.studio?.animeCount : 0) || 0;
  const works: any[] = Array.isArray(data.anime) ? data.anime : [];

  return (
    <div className="min-h-screen bg-[#050716] text-white pt-28 sm:pt-32 pb-20 px-4 sm:px-8 max-w-7xl mx-auto">
      <Link
        href="/studios"
        className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-[#ff4dd2] mb-6 transition-colors"
      >
        <ArrowLeft size={14} /> All Studios
      </Link>

      <div className="mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ff4dd2]/15 border border-[#ff4dd2]/30 text-[#ff4dd2] text-xs font-bold uppercase tracking-wider mb-3">
          <Building2 size={14} /> Studio Catalog
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{studioName}</h1>
        <p className="text-sm text-gray-400 mt-1">{studioCount || works.length} indexed franchises</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
        {works.map((item: any) => {
          const idOrSlug = item.slug || item.ids?.malId || item.timeline?.[0]?.ids?.malId;
          const score = item.scores?.weightedAverage;
          return (
            <Link
              key={item.slug}
              href={`/series/anime/${idOrSlug}`}
              className="group rounded-xl overflow-hidden bg-[#121326] border border-white/10 hover:border-[#ff4dd2]/50 transition-all"
            >
              <div className="aspect-[2/3] relative bg-black/40 overflow-hidden">
                <img
                  src={item.images?.poster || '/placeholder-poster.png'}
                  alt={item.titles?.primary || item.slug}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {score ? (
                  <span className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/80 text-xs font-bold text-[#ff4dd2]">
                    <Star size={11} className="fill-[#ff4dd2]" /> {Number(score).toFixed(1)}
                  </span>
                ) : null}
              </div>
              <div className="p-3">
                <h2 className="text-sm font-semibold text-white group-hover:text-[#ff4dd2] line-clamp-2">
                  {item.titles?.primary || item.slug}
                </h2>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
