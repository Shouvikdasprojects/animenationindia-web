import Link from 'next/link';
import { ArrowLeft, Bell, Calendar, ArrowRight } from 'lucide-react';
import { dataEngine } from '@/lib/data-engine';

export const revalidate = 600;

export default async function AnnouncementsPage() {
  const [newsRes, articlesRes] = await Promise.all([
    dataEngine.getNews(12).catch(() => null),
    dataEngine.getArticles(8).catch(() => null),
  ]);

  const rawNews = Array.isArray(newsRes?.news) ? newsRes.news : Array.isArray(newsRes) ? newsRes : [];
  const rawArticles = Array.isArray(articlesRes?.articles) ? articlesRes.articles : Array.isArray(articlesRes) ? articlesRes : [];

  const liveItems = [...rawArticles, ...rawNews]
    .filter((item: any) => item?.title && item?.slug)
    .slice(0, 12)
    .map((item: any, idx: number) => ({
      id: item.slug || item._id || idx,
      slug: item.slug,
      title: item.title,
      date: item.publishedAt
        ? new Date(item.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
        : 'Recent',
      category: item.category || (Array.isArray(item.tags) && item.tags[0]) || 'Announcement',
      content: (item.summary || item.snippet || item.content || '').replace(/<[^>]+>/g, '').slice(0, 220),
    }));

  const fallbackAnnouncements = [
    {
      id: 'ani-v2-launch',
      slug: null as string | null,
      title: 'Welcome to Anime Nation India — Hybrid AniNexus + TMDB Engine',
      date: 'Platform Update',
      category: 'Site Updates',
      content:
        'Explore anime timelines, episode guides, official OTT watch links, and Reading Vault catalogs powered by AniNexus and TMDB enrichment.',
    },
    {
      id: 'ani-watchlist-sync',
      slug: null as string | null,
      title: 'Neon Watchlist & Custom Folders Live',
      date: 'Community',
      category: 'Features',
      content:
        'Organize your favorite anime, manga, manhwa, and light novels in My List & Custom Folders with instant cloud sync.',
    },
  ];

  const items = liveItems.length > 0 ? liveItems : fallbackAnnouncements;

  return (
    <main className="min-h-screen bg-[#050716] pt-32 lg:pt-36 pb-20 relative overflow-hidden">
      <div className="container mx-auto px-4 max-w-[960px] space-y-8">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/news"
            className="inline-flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-[#ff4dd2] transition"
          >
            <ArrowLeft size={15} /> Back to News Hub
          </Link>
          <Link
            href="/articles"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ff4dd2] hover:underline"
          >
            Browse Articles <ArrowRight size={14} />
          </Link>
        </div>

        <div className="space-y-2 border-b border-white/10 pb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ff4dd2]/15 border border-[#ff4dd2]/30 text-[#ff4dd2] text-xs font-bold">
            <Bell size={13} /> Official Announcements &amp; Updates
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white">Announcements</h1>
        </div>

        <div className="space-y-4">
          {items.map((item) => (
            <article
              key={item.id}
              className="p-6 rounded-2xl bg-[#121326]/80 border border-white/10 hover:border-[#ff4dd2]/40 transition space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="px-2.5 py-0.5 rounded-full bg-[#ff4dd2]/15 text-[#ff4dd2] font-bold">
                  {item.category}
                </span>
                <span className="inline-flex items-center gap-1 text-gray-400">
                  <Calendar size={12} /> {item.date}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white">{item.title}</h2>
              <p className="text-sm text-gray-300 leading-relaxed">{item.content}</p>
              {item.slug && (
                <Link
                  href={`/news/${item.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#ff4dd2] hover:underline pt-1"
                >
                  Read Full Update <ArrowRight size={13} />
                </Link>
              )}
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
