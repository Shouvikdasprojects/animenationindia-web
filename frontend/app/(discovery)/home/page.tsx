import Link from 'next/link';
import { Tv, BookOpen, Layers, Sparkles, ArrowRight, Flame, CalendarDays, Newspaper } from 'lucide-react';
import { getTopAiringAnimeAniList } from '@/lib/api';
import type { Metadata } from 'next';

export const revalidate = 1800;

export const metadata: Metadata = {
  title: 'Home — Choose Your Universe | Anime Nation India',
  description:
    'Enter Anime Nation India: dedicated hubs for Anime, Japanese Manga, Korean Manhwa, Chinese Manhua, and Light Novels.',
};

export default async function HomePortalPage() {
  const airing = await getTopAiringAnimeAniList().catch(() => []);
  const heroBg =
    airing?.[0]?.bannerImage ||
    airing?.[0]?.coverImage?.extraLarge ||
    airing?.[0]?.coverImage?.large ||
    '/ani-logo.png';

  const mediums = [
    {
      href: '/anime',
      title: 'ANIME',
      subtitle: 'Watch guides, schedules & studios',
      icon: <Tv size={20} />,
    },
    {
      href: '/manga',
      title: 'MANGA',
      subtitle: 'Japanese series & chapters',
      icon: <BookOpen size={20} />,
    },
    {
      href: '/manhwa',
      title: 'MANHWA',
      subtitle: 'Korean webtoons & action',
      icon: <Flame size={20} />,
    },
    {
      href: '/novels',
      title: 'LIGHT NOVELS',
      subtitle: 'Original stories & adaptations',
      icon: <Sparkles size={20} />,
    },
  ];

  return (
    <main className="relative min-h-[calc(100svh-72px)] overflow-hidden bg-[#09060b] text-white flex flex-col items-center justify-end pb-12 pt-24 px-4">
      {/* Full-Bleed Animated Background (OffAnime-inspired settle) */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <img
          src={heroBg}
          alt="Anime Nation India Portal Backdrop"
          className="landing-bg-settle w-full h-full object-cover object-[50%_30%] opacity-55"
        />
        {/* Layered Pink Glassmorphism + Obsidian Overlays */}
        <div className="absolute inset-0 bg-[#0b070e]/55" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#09060b]/80 via-[#160819]/25 to-[#09060b]/95" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(120% 80% at 50% 105%, rgba(255, 77, 210, 0.24) 0%, rgba(105, 68, 220, 0.12) 40%, transparent 72%)',
          }}
        />
      </div>

      {/* Foreground Glassmorphic Hub */}
      <div className="landing-enter-rise relative z-10 w-full max-w-2xl flex flex-col items-center text-center gap-6">
        {/* Brand Emblem */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl glass-btn-pink p-2.5 flex items-center justify-center shadow-[0_0_40px_rgba(255,77,210,0.3)]">
            <img
              src="/ani-logo.png"
              alt="Anime Nation India"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.28em] text-[#ff4dd2]">
              Anime Nation India
            </p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white mt-1">
              Choose Your Universe
            </h1>
          </div>
        </div>

        {/* Bright Glass Primary CTA */}
        <Link
          href="/anime"
          className="glass-btn-bright inline-flex items-center gap-3 px-8 py-3.5 rounded-full text-sm uppercase tracking-[0.22em] font-black group"
        >
          <span>Continue to Anime</span>
          <ArrowRight size={17} className="group-hover:translate-x-1 transition-transform" />
        </Link>

        {/* 4 Pink-Glassmorphic Medium Cards (Separate Hubs, No /read) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
          {mediums.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className="glass-btn-pink group flex items-center justify-between rounded-2xl px-5 py-4 text-left"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="text-[#ff4dd2] group-hover:text-white transition-colors shrink-0">
                  {m.icon}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-black uppercase tracking-[0.18em] text-white/95">
                    {m.title}
                  </div>
                  <div className="text-[11px] text-white/55 group-hover:text-white/80 transition-colors truncate">
                    {m.subtitle}
                  </div>
                </div>
              </div>
              <ArrowRight
                size={16}
                className="text-white/45 group-hover:text-[#ff4dd2] group-hover:translate-x-1 transition-all shrink-0"
              />
            </Link>
          ))}
        </div>

        {/* Secondary Glass Pills: Manhua, Schedule, News */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <Link
            href="/manhua"
            className="glass-btn-pink inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold text-white/90"
          >
            <Layers size={14} className="text-[#ff4dd2]" />
            <span>Manhua</span>
          </Link>
          <Link
            href="/webnovels"
            className="glass-btn-pink inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold text-white/90"
          >
            <BookOpen size={14} className="text-[#ff4dd2]" />
            <span>Web Novels</span>
          </Link>
          <Link
            href="/schedule"
            className="glass-btn-pink inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold text-white/90"
          >
            <CalendarDays size={14} className="text-[#d9a93f]" />
            <span>Airing Schedule</span>
          </Link>
          <Link
            href="/news"
            className="glass-btn-pink inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold text-white/90"
          >
            <Newspaper size={14} className="text-[#ff4dd2]" />
            <span>Anime News</span>
          </Link>
          <Link
            href="/articles"
            className="glass-btn-pink inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold text-white/90"
          >
            <BookOpen size={14} className="text-[#d9a93f]" />
            <span>Articles</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
