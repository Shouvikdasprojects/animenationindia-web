'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  ArrowRight,
  ChevronDown,
  Sparkles,
  Tv,
  BookOpen,
  CalendarDays,
  Newspaper,
  Share2,
} from 'lucide-react';

interface LandingPageClientProps {
  trendingAnime?: any[];
  animeCount?: number;
  mangaCount?: number;
  genreCount?: number;
}

const FAQS = [
  {
    q: 'What is Anime Nation India?',
    a: 'Anime Nation India is an editorial anime, manga, manhwa, and light novel discovery platform powered by AniNexus Intelligence — featuring franchise watch orders, live simulcast schedules, studios, characters, and official OTT links.',
  },
  {
    q: 'Does Anime Nation India host or stream pirated episodes?',
    a: 'No. Streaming is strictly OFF. Episode pages play official trailers or opening previews and direct viewers to licensed platforms like Crunchyroll, Netflix, Prime Video, and Ani-One Asia.',
  },
  {
    q: 'How are Manga, Manhwa, and Light Novels organized?',
    a: 'Each medium has its own dedicated hub (/manga, /manhwa, /manhua, /novels) and dedicated genre pages, plus verified chapter directories and franchise adaptation links.',
  },
  {
    q: 'How often do the database and release schedules update?',
    a: 'News feeds, weekly airing schedules, and currently broadcasting anime refresh autonomously every day via AniNexus.',
  },
  {
    q: 'Can I search anything globally across all mediums?',
    a: 'Yes! Use the unified search bar to discover anime, manga, manhwa, novels, characters, studios, and news in one place.',
  },
];

export default function LandingPageClient({
  trendingAnime = [],
  animeCount = 14609,
  mangaCount = 106073,
  genreCount = 34,
}: LandingPageClientProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const spotlight = trendingAnime[0] || null;
  const spotlightTitle =
    spotlight?.title?.english || spotlight?.title?.romaji || 'Attack on Titan';
  const spotlightPoster =
    spotlight?.coverImage?.extraLarge || spotlight?.coverImage?.large || '/ani-logo.png';
  const spotlightSlug = spotlight?.slug || spotlight?.id || 'attack-on-titan';
  const spotlightScore = spotlight?.averageScore ? (spotlight.averageScore / 10).toFixed(1) : '8.7';

  const trendingChips = trendingAnime
    .slice(0, 8)
    .map((a) => ({
      label: a?.title?.english || a?.title?.romaji || 'Anime',
      slug: a?.slug || a?.id,
    }));

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  return (
    <div className="min-h-screen bg-[#121114] text-[#f3ede3] selection:bg-[#ff4dd2] selection:text-white relative overflow-x-hidden">
      {/* Subtle Ambient Editorial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-45"
        style={{
          background:
            'radial-gradient(60% 45% at 15% 15%, rgba(255, 77, 210, 0.14), transparent 70%), radial-gradient(50% 45% at 85% 20%, rgba(217, 169, 63, 0.12), transparent 70%)',
        }}
      />

      {/* Gateway Top Quick-Nav (No Site Header on /) */}
      <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 pt-6 flex items-center justify-between gap-4">
        <Link href="/home" className="flex items-center gap-2.5 group">
          <img
            src="/ani-logo.png"
            alt="Anime Nation India"
            className="w-9 h-9 rounded-lg object-contain border border-[#d9a93f]/30 bg-black/50 p-0.5"
          />
          <span className="font-black tracking-tight text-base sm:text-lg text-[#f3ede3] group-hover:text-[#ff4dd2] transition-colors">
            ANIME NATION <span className="text-[#ff4dd2]">INDIA</span>
          </span>
        </Link>

        <nav className="hidden sm:flex items-center gap-5 text-xs font-bold uppercase tracking-wider text-[#d9d1c5]">
          <Link href="/home" className="hover:text-[#ff4dd2] transition-colors">Home</Link>
          <Link href="/anime" className="hover:text-[#ff4dd2] transition-colors">Anime</Link>
          <Link href="/manga" className="hover:text-[#ff4dd2] transition-colors">Manga</Link>
          <Link href="/manhwa" className="hover:text-[#ff4dd2] transition-colors">Manhwa</Link>
          <Link href="/novels" className="hover:text-[#ff4dd2] transition-colors">Novels</Link>
          <Link href="/news" className="hover:text-[#d9a93f] transition-colors">News</Link>
        </nav>
      </div>

      {/* Main Gateway Hero */}
      <section className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left Column */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="inline-flex items-center gap-2 w-fit px-3 py-1 rounded-full bg-[#19171b] border border-[#d9a93f]/35 text-[#d9a93f] text-[11px] font-black uppercase tracking-[0.16em]">
            <Sparkles size={13} />
            <span suppressHydrationWarning>{animeCount.toLocaleString('en-US')}+ Anime · {mangaCount.toLocaleString('en-US')}+ Manga &amp; Novels</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.06] text-[#f3ede3]">
            Ride the wave of{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff4dd2] via-[#f0cf73] to-[#e8402a]">
              this season&apos;s anime
            </span>
            .
          </h1>

          <p className="text-sm sm:text-base text-[#a8a096] max-w-xl leading-relaxed">
            Your editorial hub for anime watch orders, live Japan airing schedules, Japanese manga, Korean manhwa, light novels, studios, and official streaming links.
          </p>

          {/* Pill Search Form */}
          <form onSubmit={handleSearch} className="relative max-w-xl">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a8a096]"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search anime, manga, manhwa, characters, studios..."
              className="w-full rounded-full bg-[#19171b] border border-[#f3e9d6]/15 focus:border-[#ff4dd2] pl-11 pr-32 py-3.5 text-sm text-[#f3ede3] placeholder:text-[#a8a096]/70 focus:outline-none shadow-xl transition-colors"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-5 py-2 rounded-full bg-[#e8402a] hover:bg-[#bf2f1c] text-white text-xs font-black uppercase tracking-wider transition-all cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Trending Search Pills */}
          {trendingChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[#d9a93f] font-bold uppercase tracking-wider text-[11px] mr-1">
                Trending:
              </span>
              {trendingChips.map((chip, idx) => (
                <Link
                  key={idx}
                  href={`/series/anime/${chip.slug}`}
                  className="px-3 py-1 rounded-full bg-[#19171b] hover:bg-[#2b272d] border border-[#f3e9d6]/10 hover:border-[#ff4dd2]/40 text-[#d9d1c5] hover:text-white transition-all truncate max-w-[180px]"
                >
                  {chip.label}
                </Link>
              ))}
            </div>
          )}

          {/* Primary Gateway CTA */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/home"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#ff4dd2] to-[#6944DC] hover:brightness-110 text-white font-black text-sm uppercase tracking-wider shadow-[0_10px_30px_rgba(255,77,210,0.35)] transition-all"
            >
              <span>Enter the full site</span>
              <ArrowRight size={17} />
            </Link>
            <Link
              href="/anime"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#19171b] hover:bg-[#211e23] border border-[#f3e9d6]/20 text-[#f3ede3] font-bold text-sm transition-all"
            >
              Browse Anime Hub
            </Link>
          </div>
        </div>

        {/* Right Column: Now Airing Spotlight Card */}
        <div className="lg:col-span-5">
          <Link
            href={`/series/anime/${spotlightSlug}`}
            className="group block rounded-2xl bg-[#19171b] border border-[#f3e9d6]/15 hover:border-[#ff4dd2]/50 p-4 shadow-2xl transition-all duration-300 hover:-translate-y-1"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-black uppercase tracking-[0.15em] text-[#d9a93f]">
                Now Airing Spotlight
              </span>
              <span className="hanko-stamp">{spotlightScore}</span>
            </div>
            <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#211e23] mb-3">
              <img
                src={spotlight?.bannerImage || spotlightPoster}
                alt={spotlightTitle}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121114] via-transparent to-transparent" />
              <span className="absolute bottom-2.5 left-3 px-2.5 py-0.5 rounded bg-[#e8402a] text-white text-[10px] font-black uppercase">
                {spotlight?.format || 'TV'} · Featured
              </span>
            </div>
            <h2 className="text-lg font-extrabold text-[#f3ede3] group-hover:text-[#ff4dd2] transition-colors line-clamp-1">
              {spotlightTitle}
            </h2>
            <p className="text-xs text-[#a8a096] mt-1 line-clamp-2">
              {spotlight?.description
                ? String(spotlight.description).replace(/<[^>]*>/g, '')
                : 'Explore full episode guides, chronological watch order, voice cast, and official platforms.'}
            </p>
          </Link>
        </div>
      </section>

      {/* 4-Card Editorial Intro */}
      <section className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 py-12 border-t border-[#f3e9d6]/10">
        <div className="mb-7">
          <span className="text-[11px] font-black uppercase tracking-[0.18em] text-[#d9a93f]">
            Editorial Discovery
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#f3ede3] mt-1">
            Anime discovery without the noise
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: <Tv size={20} className="text-[#ff4dd2]" />,
              title: 'Anime & Watch Orders',
              desc: 'Complete franchise timelines, episode guides, studios, and official OTT links.',
              href: '/anime',
            },
            {
              icon: <BookOpen size={20} className="text-[#d9a93f]" />,
              title: 'Separate Reading Hubs',
              desc: 'Dedicated hubs for Manga, Manhwa, Manhua, and Light Novels with chapter directories.',
              href: '/manga',
            },
            {
              icon: <CalendarDays size={20} className="text-[#e8402a]" />,
              title: 'Live Release Schedule',
              desc: 'Track currently airing Japanese broadcasts day by day across 100+ weekly slots.',
              href: '/schedule',
            },
            {
              icon: <Newspaper size={20} className="text-[#ff4dd2]" />,
              title: 'Global News & Guides',
              desc: 'Curated industry news, seasonal previews, awards, and editorial articles.',
              href: '/news',
            },
          ].map((card, i) => (
            <Link
              key={i}
              href={card.href}
              className="rounded-2xl bg-[#19171b] hover:bg-[#211e23] border border-[#f3e9d6]/10 hover:border-[#ff4dd2]/40 p-5 transition-all group"
            >
              <div className="w-10 h-10 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center mb-3">
                {card.icon}
              </div>
              <h3 className="font-bold text-base text-[#f3ede3] group-hover:text-[#ff4dd2] transition-colors">
                {card.title}
              </h3>
              <p className="text-xs text-[#a8a096] mt-1.5 leading-relaxed">{card.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 py-12 border-t border-[#f3e9d6]/10">
        <h2 className="text-xl sm:text-2xl font-black text-[#f3ede3] mb-6 text-center">
          Frequently Asked Questions
        </h2>
        <div className="flex flex-col gap-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-[#19171b] border border-[#f3e9d6]/10 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left font-bold text-sm text-[#f3ede3] cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={16}
                    className={`text-[#ff4dd2] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-[#a8a096] leading-relaxed border-t border-[#f3e9d6]/5 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="text-center mt-10 flex flex-wrap justify-center gap-3">
          <Link
            href="/home"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#e8402a] hover:bg-[#bf2f1c] text-white font-black text-xs uppercase tracking-wider transition-all"
          >
            Go to the homepage <ArrowRight size={15} />
          </Link>
          <span className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full bg-[#19171b] border border-[#f3e9d6]/10 text-xs text-[#a8a096]">
            <Share2 size={13} className="text-[#d9a93f]" /> {genreCount} Genres Indexed
          </span>
        </div>
      </section>

      {/* Minimal Gateway Footer */}
      <footer suppressHydrationWarning className="relative z-10 border-t border-[#f3e9d6]/10 py-6 text-center text-xs text-[#a8a096]">
        © {new Date().getFullYear()} Anime Nation India • Informational Anime &amp; Manga Guide (Streaming Off)
      </footer>
    </div>
  );
}
