import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Database,
  ShieldCheck,
  Tv,
  Search,
  BookOpen,
  Sparkles,
  Cookie,
  Layers,
  Award,
  Building2,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Platform Docs & Architecture | Anime Nation India',
  description:
    'Learn how Anime Nation India works: proprietary AniNexus Intelligence Database, watch-order timelines, verified dubs, Neon user sync, and our strict Informational-Only (No Streaming) policy.',
};

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-[#050716] text-white pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-10">
        {/* Header */}
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ff4dd2]/10 border border-[#ff4dd2]/30 text-[#ff4dd2] text-xs font-bold uppercase tracking-wider">
            <Sparkles size={14} />
            Platform Documentation
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Anime Nation India <span className="text-[#ff4dd2]">Docs</span>
          </h1>
          <p className="text-[#a3a6c2] text-base sm:text-lg max-w-3xl leading-relaxed">
            Anime Nation India is an edge-accelerated, informational anime &amp; print media discovery platform powered by our own proprietary{' '}
            <strong className="text-white">AniNexus Intelligence Engine</strong> and <strong className="text-white">Neon PostgreSQL</strong> user accounts.
          </p>
        </div>

        {/* Streaming Off Notice */}
        <div className="rounded-3xl bg-gradient-to-r from-[#121326] to-[#1a102b] border border-[#ff4dd2]/30 p-6 sm:p-8 flex flex-col sm:flex-row gap-5 items-start">
          <div className="p-3 rounded-2xl bg-[#ff4dd2]/15 text-[#ff4dd2] shrink-0">
            <Tv size={28} />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-white">
              Informational Database Only — Streaming Off
            </h2>
            <p className="text-sm sm:text-base text-[#b5b8d1] leading-relaxed">
              Anime Nation India does <strong>not</strong> host, stream, or distribute video episodes or copyrighted scans. All series, episode guides, and chapter trackers are strictly informational and link out only to official licensed streaming &amp; reading platforms.
            </p>
          </div>
        </div>

        {/* Core Architecture Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-[#121326]/70 border border-white/10 p-6 space-y-3">
            <div className="flex items-center gap-3 text-[#ff4dd2] font-bold">
              <Database size={22} />
              <span>Proprietary 6-Vault Media Engine</span>
            </div>
            <p className="text-sm text-[#a3a6c2] leading-relaxed">
              Every anime franchise timeline, episode guide, character dossier, staff credit, and consensus rating is served directly from our own AniNexus Intelligence Database (14,500+ master franchises and 106,000+ manga, manhwa &amp; light novels from 1917 to the present).
            </p>
          </div>

          <div className="rounded-3xl bg-[#121326]/70 border border-white/10 p-6 space-y-3">
            <div className="flex items-center gap-3 text-[#ff4dd2] font-bold">
              <ShieldCheck size={22} />
              <span>Neon PostgreSQL User Sync</span>
            </div>
            <p className="text-sm text-[#a3a6c2] leading-relaxed">
              User authentication, watchlists, favorites, and reading progress are stored securely in our Neon serverless PostgreSQL database with HTTP-only session cookies and zero third-party OAuth tracking.
            </p>
          </div>

          <div className="rounded-3xl bg-[#121326]/70 border border-white/10 p-6 space-y-3">
            <div className="flex items-center gap-3 text-[#ff4dd2] font-bold">
              <Search size={22} />
              <span>Instant Unified Search</span>
            </div>
            <p className="text-sm text-[#a3a6c2] leading-relaxed">
              Press <kbd className="px-2 py-0.5 rounded bg-white/10 text-white text-xs">Ctrl + K</kbd> anywhere to search across anime franchises, manga, manhwa, light novels, characters, animation studios, and industry news in real time.
            </p>
          </div>

          <div className="rounded-3xl bg-[#121326]/70 border border-white/10 p-6 space-y-3">
            <div className="flex items-center gap-3 text-[#ff4dd2] font-bold">
              <Layers size={22} />
              <span>Cloudflare Workers Edge Delivery</span>
            </div>
            <p className="text-sm text-[#a3a6c2] leading-relaxed">
              Built with Next.js App Router, chunked Suspense streaming, and OpenNext Cloudflare Workers adapters for sub-second global page delivery and ISR edge caching.
            </p>
          </div>
        </div>

        {/* Quick Navigation */}
        <div className="rounded-3xl bg-[#121326]/60 border border-white/10 p-6 sm:p-8 space-y-5">
          <h2 className="text-xl font-bold text-white">Explore Platform Sections &amp; Policies</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 text-sm">
            <Link href="/home" className="px-4 py-3 rounded-xl bg-white/5 hover:bg-[#ff4dd2]/15 border border-white/10 hover:border-[#ff4dd2]/40 transition flex items-center gap-2">
              <Tv size={16} className="text-[#ff4dd2]" /> Discovery Hub
            </Link>
            <Link href="/manga" className="px-4 py-3 rounded-xl bg-white/5 hover:bg-[#ff4dd2]/15 border border-white/10 hover:border-[#ff4dd2]/40 transition flex items-center gap-2">
              <BookOpen size={16} className="text-[#ff4dd2]" /> Manga Vault
            </Link>
            <Link href="/studios" className="px-4 py-3 rounded-xl bg-white/5 hover:bg-[#ff4dd2]/15 border border-white/10 hover:border-[#ff4dd2]/40 transition flex items-center gap-2">
              <Building2 size={16} className="text-[#ff4dd2]" /> Studios
            </Link>
            <Link href="/awards" className="px-4 py-3 rounded-xl bg-white/5 hover:bg-[#ff4dd2]/15 border border-white/10 hover:border-[#ff4dd2]/40 transition flex items-center gap-2">
              <Award size={16} className="text-[#ff4dd2]" /> Anime Awards
            </Link>
            <Link href="/cookies" className="px-4 py-3 rounded-xl bg-white/5 hover:bg-[#ff4dd2]/15 border border-white/10 hover:border-[#ff4dd2]/40 transition flex items-center gap-2">
              <Cookie size={16} className="text-[#ff4dd2]" /> Cookie Policy
            </Link>
            <Link href="/privacy" className="px-4 py-3 rounded-xl bg-white/5 hover:bg-[#ff4dd2]/15 border border-white/10 hover:border-[#ff4dd2]/40 transition flex items-center gap-2">
              <ShieldCheck size={16} className="text-[#ff4dd2]" /> Privacy Policy
            </Link>
            <Link href="/terms" className="px-4 py-3 rounded-xl bg-white/5 hover:bg-[#ff4dd2]/15 border border-white/10 hover:border-[#ff4dd2]/40 transition flex items-center gap-2">
              <ShieldCheck size={16} className="text-[#ff4dd2]" /> Terms of Service
            </Link>
            <Link href="/disclaimer" className="px-4 py-3 rounded-xl bg-white/5 hover:bg-[#ff4dd2]/15 border border-white/10 hover:border-[#ff4dd2]/40 transition flex items-center gap-2">
              <ShieldCheck size={16} className="text-[#ff4dd2]" /> Disclaimer
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
