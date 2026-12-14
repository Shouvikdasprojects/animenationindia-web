import Link from 'next/link';
import { BookOpen, ArrowRight, Sparkles, Flame, Newspaper } from 'lucide-react';
import { dataEngine } from '@/lib/data-engine';
import { getArticles, type ArticleItem } from '@/lib/articles';
import { getNews, getNewsByCategory } from '@/lib/getNews';
import { SpotlightCard, SidebarCard, SectionHeroCard, SectionSmallCard, GridCard } from './NewsCards';

function decodeEntities(str: string): string {
  return (str || '')
    .replace(/<[^>]+>/g, '')
    .replace(/&hellip;/gi, '…')
    .replace(/&amp;/gi, '&')
    .replace(/&rsquo;/gi, '’')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&rdquo;/gi, '”')
    .replace(/&ldquo;/gi, '“')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function SectionHeader({
  title,
  icon,
  filterHref,
  filterLabel,
}: {
  title: string;
  icon?: React.ReactNode;
  filterHref?: string;
  filterLabel?: string;
}) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-2.5">
        {icon}
        <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">{title}</h2>
      </div>
      {filterHref && (
        <Link
          href={filterHref}
          className="flex items-center gap-2 text-xs md:text-sm font-semibold text-white border border-[#2A2B30] hover:border-[#ff4dd2] px-4 py-2 rounded-full transition-colors hover:text-[#ff4dd2]"
        >
          <ArrowRight size={14} />
          {filterLabel || 'View All'}
        </Link>
      )}
    </div>
  );
}

function mapCustomArticle(art: ArticleItem) {
  const d = new Date(art.publishedAt);
  return {
    id: art.slug,
    title: decodeEntities(art.title),
    date: art.publishedAt,
    dateFormatted: Number.isNaN(d.getTime())
      ? 'Recent'
      : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    snippet: decodeEntities(art.snippet).slice(0, 220),
    image: art.coverImage || '/ani-logo.png',
    source: 'Anime Nation India',
    categories: [art.category, ...(art.tags || []).slice(0, 2)].filter(Boolean),
    author: art.author || 'Anime Nation India',
    views: art.views,
    originalPost: true,
  };
}

function mapEngineArticle(a: any) {
  const date = a.publishedAt || a.createdAt || new Date().toISOString();
  const d = new Date(date);
  return {
    id: a.slug || a._id,
    title: decodeEntities(a.title || 'Anime Article'),
    date,
    dateFormatted: Number.isNaN(d.getTime())
      ? 'Recent'
      : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    snippet: decodeEntities(a.summary || a.snippet || a.content || '').slice(0, 220),
    image: a.imageUrl || a.coverImage || a.thumbnail || a.image || '/ani-logo.png',
    source: a.source || 'Anime Nation India',
    categories: Array.isArray(a.tags) && a.tags.length > 0 ? a.tags.slice(0, 3) : [a.category || 'Editorial'],
    author: a.author || a.source || 'Anime Nation India',
    originalPost: true,
  };
}

export default async function ArticlesContent() {
  const [customArticles, engineRes, engineNewsRes, rssNews] = await Promise.all([
    getArticles({ limit: 24 }).catch(() => [] as ArticleItem[]),
    dataEngine.getArticles(60).catch(() => null),
    dataEngine.getNews(60).catch(() => null),
    getNews().catch(() => []),
  ]);

  const rawEngineArticles: any[] = Array.isArray(engineRes?.articles)
    ? engineRes.articles
    : Array.isArray(engineRes)
      ? engineRes
      : [];
  const rawEngineNews: any[] = Array.isArray(engineNewsRes?.news)
    ? engineNewsRes.news
    : Array.isArray(engineNewsRes)
      ? engineNewsRes
      : [];

  const hasImage = (a: any) => {
    const img = a?.imageUrl || a?.coverImage || a?.thumbnail || a?.image || '';
    return typeof img === 'string' && /^https?:\/\//i.test(img.trim());
  };

  // Articles = custom editorials + AniNexus items WITHOUT images (text-first reads)
  const textOnlyEngine = [...rawEngineArticles, ...rawEngineNews].filter((a) => !hasImage(a));
  const engineFallback = textOnlyEngine.length > 0 ? textOnlyEngine : rawEngineArticles;

  const seen = new Set<string>();
  const allArticles = [...customArticles.map(mapCustomArticle), ...engineFallback.map(mapEngineArticle)].filter(
    (item) => {
      const key = String(item.id || item.title).toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    }
  );

  const cleanRss = rssNews.map((n: any) => ({
    ...n,
    title: decodeEntities(n.title),
    snippet: decodeEntities(n.snippet),
  }));

  const featuresFromRss = getNewsByCategory(cleanRss, 'Features');
  const pool = allArticles.length > 0 ? allArticles : featuresFromRss;

  if (pool.length === 0 && cleanRss.length === 0) {
    return (
      <div className="text-center py-32 border border-dashed border-[#2A2B30] rounded-xl bg-[#121326]/30 w-full relative z-10">
        <h3 className="text-xl text-white mb-2">Unable to load articles</h3>
        <p className="text-[#a0a0a0]">Editorial feeds are temporarily unavailable. Please try again shortly.</p>
      </div>
    );
  }

  const spotlightSource = pool.slice(0, 2);
  const topTrending = (pool.length > 2 ? pool.slice(2, 8) : cleanRss.slice(0, 6));

  const deepDivesHero = pool[2] || pool[0];
  const deepDivesSmall = pool.slice(3, 7);

  const guidesSource = featuresFromRss.length > 0 ? featuresFromRss : pool.slice(7);
  const guidesHero = guidesSource[0] || pool[7] || pool[0];
  const guidesSmall = guidesSource.slice(1, 5);

  const moreArticles = pool.slice(7);
  const sidebarWire = cleanRss.slice(0, 9);

  return (
    <div className="w-full relative z-10">
      {/* Page Header */}
      <div className="mb-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-[#2A2B30]/40 pb-8">
        <div className="flex items-center gap-3.5">
          <div className="bg-[#ff4dd2]/10 border border-[#ff4dd2]/30 p-3 rounded-xl shrink-0">
            <BookOpen size={26} className="text-[#ff4dd2]" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bebas text-white uppercase tracking-wide drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">
                Anime <span className="text-[#ff4dd2] drop-shadow-[0_0_10px_rgba(255,77,210,0.6)]">Articles &amp; Editorials</span>
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-[#ff4dd2]/10 text-[#ff4dd2] border border-[#ff4dd2]/30 px-2.5 py-0.5 rounded-full">
                <Sparkles size={11} /> Editorial Desk
              </span>
            </div>
            <p className="text-[#a0a0a0] max-w-2xl text-sm md:text-base mt-1">
              In-depth features, watch-order guides, seasonal breakdowns, and community-curated anime editorials.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Link
            href="/news"
            className="text-xs font-semibold text-white hover:text-[#ff4dd2] border border-[#2A2B30] hover:border-[#ff4dd2] px-3.5 py-2 rounded-lg transition-colors flex items-center gap-1.5"
          >
            <Newspaper size={14} className="text-[#ff4dd2]" />
            News Hub
          </Link>
          <a
            href="/feed.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-[#888] hover:text-white border border-[#2A2B30] hover:border-[#444] px-3.5 py-2 rounded-lg transition-colors flex items-center gap-1.5"
          >
            <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
            RSS Feed
          </a>
        </div>
      </div>

      {/* SECTION 1: SPOTLIGHT + TRENDING EDITORIALS */}
      <section className="mb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white italic flex items-center gap-2">
                <Sparkles size={18} className="text-[#ff4dd2]" />
                Spotlight &amp; Featured Reads
              </h2>
              <span className="text-xs text-[#888]">{pool.length} Published Reads</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {spotlightSource.map((item, i) => (
                <SpotlightCard key={`art-spot-${item.id}-${i}`} {...item} />
              ))}
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="bg-[#121326]/50 backdrop-blur-xl border border-[#2A2B30]/40 rounded-xl p-4 md:p-5 h-full">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold text-white flex items-center gap-1.5">
                  <Flame size={17} className="text-[#ff4dd2]" />
                  Most Read Editorials
                </h2>
              </div>
              <div className="flex flex-col">
                {topTrending.map((item, i) => (
                  <SidebarCard key={`art-top-${item.id}-${i}`} {...item} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: 2-COLUMN EDITORIAL SECTIONS + STICKY NEWS WIRE SIDEBAR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-16">
          {deepDivesHero && (
            <section>
              <SectionHeader
                title="In-Depth Features &amp; Analysis"
                filterHref="/news/features"
                filterLabel="More Features"
              />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="md:col-span-1 md:row-span-2">
                  <SectionHeroCard {...deepDivesHero} />
                </div>
                {deepDivesSmall.map((item, i) => (
                  <SectionSmallCard key={`art-deep-${item.id}-${i}`} {...item} />
                ))}
              </div>
            </section>
          )}

          {guidesHero && (
            <section>
              <SectionHeader
                title="Guides, Spotlights &amp; Rankings"
                filterHref="/news/spotlight"
                filterLabel="All Spotlights"
              />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="md:col-span-1 md:row-span-2">
                  <SectionHeroCard {...guidesHero} />
                </div>
                {guidesSmall.map((item, i) => (
                  <SectionSmallCard key={`art-guide-${item.id}-${i}`} {...item} />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sticky Sidebar: Latest News Wire */}
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <div className="bg-[#121326]/50 backdrop-blur-xl border border-[#2A2B30]/40 rounded-xl p-4 md:p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                  <span className="w-1.5 h-5 bg-[#ff4dd2] rounded-full inline-block shadow-[0_0_8px_rgba(255,77,210,0.6)]" />
                  Latest Anime Wire
                </h3>
                <Link
                  href="/news"
                  className="flex items-center gap-1.5 text-[10px] font-semibold text-[#ff4dd2] hover:text-white uppercase tracking-wider transition-colors"
                >
                  All News <ArrowRight size={10} />
                </Link>
              </div>
              <div className="flex flex-col">
                {sidebarWire.map((item: any, i: number) => (
                  <SidebarCard key={`art-wire-${item.id}-${i}`} {...item} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: ALL ARTICLES GRID */}
      {moreArticles.length > 0 && (
        <section className="mt-16">
          <SectionHeader title="All Articles &amp; Reports" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {moreArticles.map((item, i) => (
              <GridCard key={`art-grid-${item.id}-${i}`} {...item} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
