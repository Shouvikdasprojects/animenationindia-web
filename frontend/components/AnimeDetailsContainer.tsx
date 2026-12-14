'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Play,
  Film,
  ListPlus,
  Share2,
  Check,
  Star,
  ThumbsUp,
  ThumbsDown,
  Eye,
  EyeOff,
  ExternalLink,
  ChevronRight,
  LayoutGrid,
  Tv,
  Music2,
  Globe,
  Clock,
  Calendar,
  Building2,
} from 'lucide-react';
import WatchlistDropdown from './WatchlistDropdown';
import RatingModal from './RatingModal';
import CustomListModal from './CustomListModal';
import TrailerModal from './TrailerModal';
import ReadMoreText from './ReadMoreText';
import SoundtrackSection from './SoundtrackSection';
import AnimeEpisodeGuide from './AnimeEpisodeGuide';
import AnimeCharactersCast from './AnimeCharactersCast';
import AnimeFranchiseUniverse from './AnimeFranchiseUniverse';
import AnimeThemeSongs from './AnimeThemeSongs';
import AniwavesReadingCard from './AniwavesReadingCard';
import { NormalizedTheme } from '../lib/animethemes-api';
import { TMDBAnimeData } from '../lib/tmdb-api';
import { resolveAnimeLanguages } from '../lib/languages';
import { getUserReactions, toggleUserReaction, getUserMediaRating } from '@/app/actions/catalogs';
import { useSession } from '@/lib/auth-client';
import { dispatchWatchlistUpdated } from '@/lib/catalogs-shared';

type TabKey = 'overview' | 'episodes' | 'music';

interface AnimeDetailsContainerProps {
  anime: any;
  extraInfo?: any;
  characters?: any[];
  episodes?: any[];
  recommendations?: any[];
  relations?: any[];
  themes?: NormalizedTheme[];
  tmdbData?: TMDBAnimeData | null;
  reviews?: any[];
}

function pickStr(v: any, fallback = ''): string {
  if (typeof v === 'string') return v.trim();
  if (v && typeof v === 'object') {
    return String(v.english || v.romaji || v.native || fallback).trim();
  }
  return fallback;
}

function formatStatusLabel(rawStatus: string): string {
  const s = String(rawStatus || '').toUpperCase().replace(/_/g, ' ').trim();
  if (s === 'RELEASING' || s === 'CURRENTLY AIRING') return 'AIRING';
  if (s === 'NOT YET RELEASED' || s === 'UPCOMING') return 'UPCOMING';
  if (s === 'FINISHED' || s === 'FINISHED AIRING' || s === 'COMPLETED') return 'FINISHED';
  return s || 'FINISHED';
}

export default function AnimeDetailsContainer({
  anime,
  extraInfo,
  characters = [],
  episodes = [],
  recommendations = [],
  relations = [],
  themes = [],
  tmdbData = null,
}: AnimeDetailsContainerProps) {
  const router = useRouter();
  const { data: session } = useSession();

  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [copiedShare, setCopiedShare] = useState(false);
  const [userRating, setUserRating] = useState<number | null>(null);
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);
  const [isListModalOpen, setIsListModalOpen] = useState(false);
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [isWatched, setIsWatched] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isDisliked, setIsDisliked] = useState(false);

  const primaryPart = anime?.raw?.timeline?.[0] || {};
  const rawScores = anime?.scores || anime?.raw?.scores || primaryPart?.scores || null;

  const animeId =
    anime?.mal_id ||
    anime?.idMal ||
    primaryPart?.ids?.malId ||
    anime?.id ||
    extraInfo?.idMal ||
    extraInfo?.id;
  const aniListId =
    anime?.anilist_id ||
    anime?.idAniList ||
    primaryPart?.ids?.aniId ||
    extraInfo?.id ||
    null;
  const watchSlug = anime?.slug || anime?.raw?.slug || String(animeId || '');

  const englishTitle =
    pickStr(anime?.title_english) ||
    pickStr(extraInfo?.title?.english) ||
    pickStr(anime?.title) ||
    'Anime';
  const romajiTitle =
    pickStr(anime?.title_romaji) ||
    pickStr(anime?.title?.romaji) ||
    pickStr(extraInfo?.title?.romaji) ||
    '';
  const japaneseTitle =
    pickStr(anime?.title_japanese) ||
    pickStr(anime?.title?.native) ||
    pickStr(extraInfo?.title?.native) ||
    '';

  const posterImage =
    anime?.images?.webp?.large_image_url ||
    anime?.images?.jpg?.large_image_url ||
    anime?.coverImage?.extraLarge ||
    anime?.coverImage?.large ||
    extraInfo?.coverImage?.extraLarge ||
    extraInfo?.coverImage?.large ||
    '/ani-logo.png';

  const bannerImage =
    extraInfo?.bannerImage ||
    anime?.bannerImage ||
    anime?.raw?.images?.banner ||
    primaryPart?.images?.banner ||
    posterImage;

  // Dual scores: MAL + AniList + Combined
  const malScore: number | null = (() => {
    const v =
      typeof anime?.score === 'number'
        ? anime.score
        : typeof rawScores?.mal?.score === 'number'
        ? rawScores.mal.score
        : null;
    return v && v > 0 ? v : null;
  })();

  const anilistScoreRaw: number | null = (() => {
    const v =
      typeof anime?.anilistScore === 'number'
        ? anime.anilistScore
        : typeof rawScores?.anilist?.score === 'number'
        ? rawScores.anilist.score
        : typeof extraInfo?.averageScore === 'number'
        ? extraInfo.averageScore
        : null;
    return v && v > 0 ? v : null;
  })();

  const combinedScoreRaw: number | null = (() => {
    const v =
      typeof anime?.combinedScore === 'number'
        ? anime.combinedScore
        : typeof rawScores?.combinedAverage === 'number'
        ? rawScores.combinedAverage
        : null;
    return v && v > 0 ? v : null;
  })();

  const malRank: number | null = anime?.rank ?? rawScores?.mal?.rank ?? null;
  const malMembers: number | null = anime?.members ?? rawScores?.mal?.members ?? null;
  const malScoredBy: number | null = rawScores?.mal?.scoredBy ?? null;
  const aniPopularity: number | null = rawScores?.anilist?.popularity ?? anime?.popularity ?? null;
  const aniFavorites: number | null = rawScores?.anilist?.favorites ?? anime?.favorites ?? null;

  const format = String(anime?.format || anime?.type || extraInfo?.format || 'TV').toUpperCase();
  const statusLabel = formatStatusLabel(extraInfo?.status || anime?.status || primaryPart?.status || '');
  const isAiring = statusLabel === 'AIRING';
  const isUpcoming = statusLabel === 'UPCOMING';

  const year = anime?.seasonYear || anime?.year || extraInfo?.seasonYear || primaryPart?.year || null;
  const season = anime?.season || extraInfo?.season || primaryPart?.season || null;
  const seasonYearDisplay = season && year ? `${season} ${year}` : year ? String(year) : null;
  const durationVal = anime?.duration || primaryPart?.duration || extraInfo?.duration || null;
  const durationDisplay =
    typeof durationVal === 'number'
      ? `${durationVal} min / ep`
      : typeof durationVal === 'string' && durationVal.trim()
      ? durationVal.trim()
      : null;

  const episodeCount: number | null =
    episodes.length > 0
      ? episodes.length
      : typeof anime?.episodes === 'number' && anime.episodes > 0
      ? anime.episodes
      : typeof extraInfo?.episodes === 'number' && extraInfo.episodes > 0
      ? extraInfo.episodes
      : typeof primaryPart?.episodeCount === 'number' && primaryPart.episodeCount > 0
      ? primaryPart.episodeCount
      : null;

  const sourceLabel = anime?.source || primaryPart?.source || extraInfo?.source || null;
  const studiosList: string[] = useMemo(() => {
    const rawS = Array.isArray(anime?.studios) && anime.studios.length > 0
      ? anime.studios
      : Array.isArray(extraInfo?.studios?.nodes)
      ? extraInfo.studios.nodes
      : [];
    return rawS
      .map((s: any) => (typeof s === 'string' ? s : s?.name || s?.title || ''))
      .filter(Boolean);
  }, [anime?.studios, extraInfo?.studios]);

  const genres: string[] = useMemo(() => {
    const gList = Array.isArray(anime?.genres) && anime.genres.length > 0
      ? anime.genres
      : Array.isArray(extraInfo?.genres)
      ? extraInfo.genres
      : [];
    return Array.from(
      new Set(
        gList
          .map((g: any) => (typeof g === 'string' ? g.trim() : String(g?.name || '').trim()))
          .filter(Boolean)
      )
    );
  }, [anime?.genres, extraInfo?.genres]);

  const synopsis =
    anime?.synopsis ||
    anime?.description ||
    extraInfo?.description ||
    'Explore episodes, voice cast, franchise chronology, and original soundtracks on Anime Nation India.';

  const trailerId: string | null = (() => {
    const raw =
      tmdbData?.trailerYoutubeId ||
      anime?.trailer?.youtube_id ||
      extraInfo?.trailer?.id ||
      primaryPart?.trailer?.id ||
      null;
    return typeof raw === 'string' && raw.trim() ? raw.trim() : null;
  })();

  const langInfo = useMemo(
    () => resolveAnimeLanguages(anime, extraInfo, characters, tmdbData),
    [anime, extraInfo, characters, tmdbData]
  );

  const nextEp = useMemo(() => {
    if (!extraInfo?.nextAiringEpisode) return null;
    const { episode, timeUntilAiring } = extraInfo.nextAiringEpisode;
    const days = Math.floor(timeUntilAiring / 86400);
    const hours = Math.floor((timeUntilAiring % 86400) / 3600);
    return { episode, timeString: days > 0 ? `${days}d ${hours}h` : `${hours}h` };
  }, [extraInfo?.nextAiringEpisode]);

  // Resolve themes from prop first, then directly from AniNexus raw.songs
  const resolvedThemes: NormalizedTheme[] = useMemo(() => {
    if (themes && themes.length > 0) return themes;
    const rawSongs = anime?.raw?.songs || primaryPart?.songs || null;
    if (!rawSongs) return [];
    const ops: NormalizedTheme[] = Array.isArray(rawSongs.openings)
      ? rawSongs.openings.map((t: any, idx: number) => ({
          id: `raw-op-${idx + 1}`,
          type: 'OP',
          sequence: Number(t.sequence || idx + 1),
          slug: `op-${idx + 1}`,
          songTitle: t.title || t.songTitle || `Opening ${idx + 1}`,
          artists: Array.isArray(t.artists) ? t.artists : t.artist ? [t.artist] : [],
          videoUrl: t.videoUrl || '',
          audioUrl: t.audioUrl || undefined,
          episodes: t.episodes || undefined,
          source: 'AniNexus',
        }))
      : [];
    const eds: NormalizedTheme[] = Array.isArray(rawSongs.endings)
      ? rawSongs.endings.map((t: any, idx: number) => ({
          id: `raw-ed-${idx + 1}`,
          type: 'ED',
          sequence: Number(t.sequence || idx + 1),
          slug: `ed-${idx + 1}`,
          songTitle: t.title || t.songTitle || `Ending ${idx + 1}`,
          artists: Array.isArray(t.artists) ? t.artists : t.artist ? [t.artist] : [],
          videoUrl: t.videoUrl || '',
          audioUrl: t.audioUrl || undefined,
          episodes: t.episodes || undefined,
          source: 'AniNexus',
        }))
      : [];
    return [...ops, ...eds];
  }, [themes, anime?.raw?.songs, primaryPart?.songs]);

  const hasMusicContent = resolvedThemes.length > 0;
  const hasStreamableMusic = resolvedThemes.some((t) => Boolean(t.videoUrl || t.audioUrl));
  const openingThemes = useMemo(() => resolvedThemes.filter((t) => t.type === 'OP'), [resolvedThemes]);
  const endingThemes = useMemo(() => resolvedThemes.filter((t) => t.type === 'ED'), [resolvedThemes]);

  // Load saved reactions + rating
  useEffect(() => {
    if (!animeId) return;
    const strId = String(animeId);
    try {
      const w = JSON.parse(localStorage.getItem('ani_watched_ids') || '[]');
      const l = JSON.parse(localStorage.getItem('ani_liked_ids') || '[]');
      const d = JSON.parse(localStorage.getItem('ani_disliked_ids') || '[]');
      setIsWatched(Array.isArray(w) && w.map(String).includes(strId));
      setIsLiked(Array.isArray(l) && l.map(String).includes(strId));
      setIsDisliked(Array.isArray(d) && d.map(String).includes(strId));
    } catch {}

    if (session?.user) {
      getUserReactions()
        .then((res) => {
          if (res?.authenticated) {
            setIsWatched(res.watchedIds.includes(strId));
            setIsLiked(res.likedIds.includes(strId));
            setIsDisliked(res.dislikedIds.includes(strId));
          }
        })
        .catch(() => {});
      getUserMediaRating(animeId, 'anime')
        .then((res) => {
          if (res?.score) setUserRating(res.score);
        })
        .catch(() => {});
    }
  }, [animeId, session?.user]);

  const checkAuthAndPrompt = (reason?: string): boolean => {
    const isAuthed = Boolean(
      session?.user || (typeof window !== 'undefined' && localStorage.getItem('user_id'))
    );
    if (!isAuthed) {
      if (reason) setAuthNotice(reason);
      const returnUrl = typeof window !== 'undefined' ? window.location.pathname : '/';
      setTimeout(() => {
        router.push(`/signin?callbackUrl=${encodeURIComponent(returnUrl)}`);
      }, reason ? 1200 : 0);
      return false;
    }
    return true;
  };

  const persistLocalToggle = (key: string, idStr: string, enable: boolean) => {
    try {
      const arr: string[] = JSON.parse(localStorage.getItem(key) || '[]');
      const next = enable
        ? Array.from(new Set([...arr.map(String), idStr]))
        : arr.map(String).filter((x) => x !== idStr);
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
  };

  const handleToggleWatched = async () => {
    if (!checkAuthAndPrompt('Please sign in to track watched anime')) return;
    const strId = String(animeId);
    const next = !isWatched;
    setIsWatched(next);
    persistLocalToggle('ani_watched_ids', strId, next);
    try {
      await toggleUserReaction(animeId, 'anime', 'watched', {
        title: englishTitle,
        posterPath: posterImage,
      });
      dispatchWatchlistUpdated();
    } catch {}
  };

  const handleToggleLike = async () => {
    if (!checkAuthAndPrompt('Please sign in to like this anime')) return;
    const strId = String(animeId);
    const next = !isLiked;
    setIsLiked(next);
    if (next) setIsDisliked(false);
    persistLocalToggle('ani_liked_ids', strId, next);
    if (next) persistLocalToggle('ani_disliked_ids', strId, false);
    try {
      await toggleUserReaction(animeId, 'anime', 'liked', {
        title: englishTitle,
        posterPath: posterImage,
      });
      dispatchWatchlistUpdated();
    } catch {}
  };

  const handleToggleDislike = async () => {
    if (!checkAuthAndPrompt('Please sign in to dislike this anime')) return;
    const strId = String(animeId);
    const next = !isDisliked;
    setIsDisliked(next);
    if (next) setIsLiked(false);
    persistLocalToggle('ani_disliked_ids', strId, next);
    if (next) persistLocalToggle('ani_liked_ids', strId, false);
    try {
      await toggleUserReaction(animeId, 'anime', 'disliked', {
        title: englishTitle,
        posterPath: posterImage,
      });
      dispatchWatchlistUpdated();
    } catch {}
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 1800);
  };

  const formattedRecommendations = useMemo(() => {
    const source = recommendations.length > 0 ? recommendations : relations.map((e: any) => e.node || e);
    return source
      .filter(Boolean)
      .slice(0, 12)
      .map((r: any, idx: number) => {
        const titleEng =
          pickStr(r.targetTitle) ||
          pickStr(r.entry?.title) ||
          pickStr(r.title) ||
          pickStr(r.name) ||
          'Anime';
        const cover =
          r.targetPoster ||
          r.images?.poster ||
          r.entry?.images?.webp?.large_image_url ||
          r.entry?.images?.jpg?.large_image_url ||
          r.coverImage?.extraLarge ||
          r.coverImage?.large ||
          '/ani-logo.png';
        const slug = r.targetSlug || r.slug || null;
        const numId = r.entry?.mal_id || r.idMal || r.malId || (typeof r.id === 'number' ? r.id : idx + 1);
        const scoreNum =
          typeof r.targetScore === 'number'
            ? r.targetScore
            : typeof r.averageScore === 'number'
            ? r.averageScore
            : typeof r.score === 'number'
            ? r.score
            : null;
        const scoreStr =
          scoreNum && scoreNum > 0
            ? (scoreNum > 10 ? scoreNum / 10 : scoreNum).toFixed(1)
            : null;
        const fmt = String(r.targetFormat || r.format || r.entry?.type || 'TV').toUpperCase();
        const isManga = ['MANGA', 'MANHWA', 'MANHUA', 'NOVEL', 'LIGHT NOVEL', 'ONE_SHOT'].includes(fmt);
        const href = isManga
          ? `/manga/${slug || numId}`
          : `/series/anime/${slug || numId}`;

        return {
          id: numId,
          slug: slug || String(numId),
          title: titleEng,
          poster: cover,
          score: scoreStr,
          format: fmt,
          status: r.status || 'FINISHED',
          year: r.year || r.seasonYear || r.startDate?.year || null,
          genres: Array.isArray(r.genres)
            ? r.genres.map((g: any) => (typeof g === 'string' ? g : g?.name || '')).filter(Boolean)
            : [],
          description: `Explore episodes, ratings & details for ${titleEng}.`,
          href,
        };
      });
  }, [recommendations, relations]);

  const tabs: Array<{ key: TabKey; label: string; icon: React.ReactNode; badge?: number | null }> = [
    { key: 'overview', label: 'Overview', icon: <LayoutGrid size={14} /> },
    { key: 'episodes', label: 'Episodes', icon: <Tv size={14} />, badge: episodeCount },
    ...(hasMusicContent
      ? [{ key: 'music' as TabKey, label: 'OP & ED', icon: <Music2 size={14} />, badge: resolvedThemes.length }]
      : []),
  ];

  return (
    <div className="relative min-h-screen bg-[#121114] text-[#f3ede3] selection:bg-[#e8402a] selection:text-white pt-24 pb-24 overflow-x-hidden">
      {/* Subtle Full-Width Top Backdrop (Aniwaves Editorial Style) */}
      {bannerImage && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[580px] overflow-hidden z-0">
          <img
            src={bannerImage}
            alt=""
            className="w-full h-full object-cover object-center opacity-26 blur-[2px] scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#121114]/50 via-[#121114]/82 to-[#121114]" />
        </div>
      )}

      {/* Auth notice toast */}
      {authNotice && (
        <div className="fixed bottom-6 left-6 z-[80] px-4 py-2.5 rounded-[6px] bg-[#19171b] border border-[#d9a93f]/50 text-[#f3ede3] text-xs font-bold shadow-2xl">
          {authNotice}
        </div>
      )}

      {/* 1. Flush-Left Aniwaves Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 pt-2 pb-5 flex items-center gap-2 text-xs font-medium text-[#a8a096]"
      >
        <Link href="/home" className="hover:text-[#f3ede3] transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link href="/anime" className="hover:text-[#f3ede3] transition-colors">
          anime
        </Link>
        <span>/</span>
        <span className="text-[#f3ede3] truncate max-w-[320px]">{englishTitle}</span>
      </nav>

      {/* 2. Top-Aligned 2-Column Editorial Layout */}
      <main className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-[1fr_290px] gap-9 items-start">
        {/* ─── LEFT MAIN COLUMN ─── */}
        <div className="order-2 lg:order-1 flex flex-col gap-8 min-w-0">
          {/* Editorial Hero Block */}
          <article className="flex flex-col sm:flex-row gap-6 sm:gap-7 items-start">
            {/* Clean 2:3 Poster */}
            <div className="shrink-0 w-[155px] sm:w-[210px] aspect-[2/3] rounded-[6px] overflow-hidden bg-[#19171b] border border-[#f3e9d6]/12 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)]">
              <img
                src={posterImage}
                alt={englishTitle}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Hero Metadata & Actions */}
            <div className="flex flex-col gap-3.5 min-w-0 flex-1">
              {/* Eyebrow */}
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-black uppercase tracking-[0.16em]">
                <span className="text-[#d9a93f]">ANIME · {format}</span>
                <span
                  className={`px-2 py-0.5 rounded-[2px] text-[10px] font-extrabold tracking-wider ${
                    isAiring
                      ? 'bg-[#e8402a] text-white'
                      : isUpcoming
                      ? 'bg-[#d9a93f]/20 text-[#d9a93f] border border-[#d9a93f]/40'
                      : 'bg-white/10 text-[#f3ede3]'
                  }`}
                >
                  {statusLabel}
                </span>
                {nextEp && (
                  <span className="px-2 py-0.5 rounded-[2px] bg-[#211e23] border border-[#e8402a]/40 text-[#f3ede3] text-[10px] font-bold normal-case tracking-normal">
                    Ep {nextEp.episode} in {nextEp.timeString}
                  </span>
                )}
              </div>

              {/* H1 Title */}
              <div>
                <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[42px] font-black text-[#f3ede3] leading-[1.08] tracking-tight">
                  {englishTitle}
                </h1>
                {romajiTitle && romajiTitle.toLowerCase() !== englishTitle.toLowerCase() && (
                  <p className="mt-1 text-sm font-medium text-[#a8a096] italic">
                    {romajiTitle}
                  </p>
                )}
              </div>

              {/* Inline Meta Strip */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-[#c6beb3]">
                {seasonYearDisplay && <span>{seasonYearDisplay}</span>}
                {episodeCount != null && (
                  <>
                    <span className="text-[#6f6860]">·</span>
                    <span>{episodeCount} {episodeCount === 1 ? 'episode' : 'episodes'}</span>
                  </>
                )}
                {durationDisplay && (
                  <>
                    <span className="text-[#6f6860]">·</span>
                    <span>{durationDisplay}</span>
                  </>
                )}
                {studiosList.length > 0 && (
                  <>
                    <span className="text-[#6f6860]">·</span>
                    <span className="text-[#f3ede3]">{studiosList[0]}</span>
                  </>
                )}
              </div>

              {/* DUAL SCORES: MyAnimeList + AniList + Combined */}
              <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                {malScore !== null && (
                  <div
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[5px] bg-[#19171b] border border-[#2e51a2]/60"
                    title={malScoredBy ? `Rated by ${malScoredBy.toLocaleString()} MAL users` : 'MyAnimeList Score'}
                  >
                    <span className="text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-[2px] bg-[#2e51a2] text-white">
                      MAL
                    </span>
                    <Star size={13} className="text-[#d9a93f] fill-[#d9a93f]" />
                    <span className="text-sm font-black text-[#f3ede3]">
                      {malScore.toFixed(2)}
                    </span>
                    <span className="text-[11px] text-[#a8a096]">/ 10</span>
                  </div>
                )}

                {anilistScoreRaw !== null && (
                  <div
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[5px] bg-[#19171b] border border-[#02a9ff]/55"
                    title={aniPopularity ? `AniList Popularity: ${aniPopularity.toLocaleString()}` : 'AniList Score'}
                  >
                    <span className="text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-[2px] bg-[#02a9ff] text-[#091521]">
                      AniList
                    </span>
                    <Star size={13} className="text-[#02a9ff] fill-[#02a9ff]" />
                    <span className="text-sm font-black text-[#f3ede3]">
                      {anilistScoreRaw > 10 ? `${Math.round(anilistScoreRaw)}%` : `${anilistScoreRaw.toFixed(1)}`}
                    </span>
                    {anilistScoreRaw > 10 && (
                      <span className="text-[11px] text-[#a8a096]">
                        ({(anilistScoreRaw / 10).toFixed(1)})
                      </span>
                    )}
                  </div>
                )}

                {combinedScoreRaw !== null && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] bg-[#d9a93f]/12 border border-[#d9a93f]/40">
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#d9a93f]">
                      Avg
                    </span>
                    <span className="text-sm font-black text-[#f3ede3]">
                      {combinedScoreRaw > 10 ? `${combinedScoreRaw.toFixed(1)}%` : `${combinedScoreRaw.toFixed(1)}`}
                    </span>
                  </div>
                )}
              </div>

              {/* Full Synopsis */}
              <div className="text-sm leading-relaxed text-[#c6beb3] max-w-[740px]">
                <ReadMoreText text={synopsis} maxLength={560} showSource={false} />
              </div>

              {/* Rectangular Genre Pills (Aniwaves style) */}
              {genres.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  {genres.map((genre) => (
                    <Link
                      key={genre}
                      href={`/anime/popular?genre=${encodeURIComponent(genre)}`}
                      className="px-2.5 py-1 rounded-[4px] bg-[#19171b] border border-[#f3e9d6]/12 hover:border-[#d9a93f]/60 hover:text-[#d9a93f] text-xs font-semibold text-[#c6beb3] transition-colors"
                    >
                      {genre}
                    </Link>
                  ))}
                </div>
              )}

              {/* Primary + Permanent Action Bar */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <Link
                  href={`/watch/${watchSlug}?ep=1`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#e8402a] hover:bg-[#d23a24] text-white text-xs font-black uppercase tracking-[0.12em] transition-colors shadow-[0_8px_24px_-8px_rgba(232,64,42,0.7)]"
                >
                  <Play size={14} className="fill-white" />
                  Watch now
                </Link>

                {trailerId && (
                  <button
                    type="button"
                    onClick={() => setIsTrailerOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] bg-[#19171b] hover:bg-[#232027] border border-[#f3e9d6]/18 text-[#f3ede3] text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Film size={14} className="text-[#d9a93f]" />
                    Trailer
                  </button>
                )}

                <WatchlistDropdown
                  animeId={animeId}
                  title={englishTitle}
                  image={posterImage}
                  type="Anime"
                />

                <button
                  type="button"
                  onClick={() => {
                    if (!checkAuthAndPrompt('Please sign in to manage custom lists')) return;
                    setIsListModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-[4px] bg-[#19171b] hover:bg-[#232027] border border-[#f3e9d6]/14 text-[#f3ede3] text-xs font-bold transition-colors cursor-pointer"
                  title="Add to Custom List"
                >
                  <ListPlus size={14} />
                  <span className="hidden sm:inline">List</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleWatched}
                  className={`inline-flex items-center gap-1.5 px-3 py-2.5 rounded-[4px] border text-xs font-bold transition-colors cursor-pointer ${
                    isWatched
                      ? 'bg-[#d9a93f]/20 border-[#d9a93f]/60 text-[#d9a93f]'
                      : 'bg-[#19171b] hover:bg-[#232027] border-[#f3e9d6]/14 text-[#c6beb3]'
                  }`}
                  title={isWatched ? 'Marked Watched' : 'Mark as Watched'}
                >
                  {isWatched ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>

                <button
                  type="button"
                  onClick={handleToggleLike}
                  className={`inline-flex items-center gap-1 px-2.5 py-2.5 rounded-[4px] border text-xs font-bold transition-colors cursor-pointer ${
                    isLiked
                      ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                      : 'bg-[#19171b] hover:bg-[#232027] border-[#f3e9d6]/14 text-[#c6beb3]'
                  }`}
                  title="Like"
                >
                  <ThumbsUp size={14} />
                </button>

                <button
                  type="button"
                  onClick={handleToggleDislike}
                  className={`inline-flex items-center gap-1 px-2.5 py-2.5 rounded-[4px] border text-xs font-bold transition-colors cursor-pointer ${
                    isDisliked
                      ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                      : 'bg-[#19171b] hover:bg-[#232027] border-[#f3e9d6]/14 text-[#c6beb3]'
                  }`}
                  title="Dislike"
                >
                  <ThumbsDown size={14} />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!checkAuthAndPrompt('Please sign in to rate this anime')) return;
                    setIsRatingModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-[4px] bg-[#19171b] hover:bg-[#232027] border border-[#f3e9d6]/14 text-[#f3ede3] text-xs font-bold transition-colors cursor-pointer"
                  title="Rate this anime"
                >
                  <Star size={14} className={userRating ? 'text-[#d9a93f] fill-[#d9a93f]' : 'text-[#a8a096]'} />
                  <span>{userRating ? `${userRating}/10` : 'Rate'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-[4px] bg-[#19171b] hover:bg-[#232027] border border-[#f3e9d6]/14 text-[#c6beb3] text-xs font-bold transition-colors cursor-pointer"
                  title="Share URL"
                >
                  {copiedShare ? <Check size={14} className="text-emerald-400" /> : <Share2 size={14} />}
                </button>

                {aniListId && (
                  <a
                    href={`https://anilist.co/anime/${aniListId}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-2.5 rounded-[4px] bg-[#19171b] hover:border-[#02a9ff]/60 border border-[#f3e9d6]/14 text-[#02a9ff] text-xs font-bold transition-colors"
                  >
                    AniList <ExternalLink size={12} />
                  </a>
                )}

                {animeId && !isNaN(Number(animeId)) && Number(animeId) > 0 && Number(animeId) <= 100000 && (
                  <a
                    href={`https://myanimelist.net/anime/${animeId}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-2.5 rounded-[4px] bg-[#19171b] hover:border-[#2e51a2]/80 border border-[#f3e9d6]/14 text-[#7ea6ff] text-xs font-bold transition-colors"
                  >
                    MAL <ExternalLink size={12} />
                  </a>
                )}
              </div>

              {/* Audio Languages Row */}
              {langInfo && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] text-[#a8a096]">
                  <Globe size={12} className="text-[#d9a93f]" />
                  <span className="font-bold text-[#c6beb3]">Audio:</span>
                  <span className="px-2 py-0.5 rounded-[3px] bg-[#19171b] border border-[#f3e9d6]/10 text-[#f3ede3]">
                    {langInfo.originalFlag} {langInfo.originalAudio}
                  </span>
                  {langInfo.dubLanguages.slice(0, 4).map((d, idx) => (
                    <span
                      key={`${d.name}-${idx}`}
                      className="px-2 py-0.5 rounded-[3px] bg-[#19171b] border border-[#d9a93f]/30 text-[#d9a93f]"
                    >
                      {d.flag} {d.name}
                    </span>
                  ))}
                  {langInfo.subLanguages.length > 0 && (
                    <span className="text-[#a8a096] ml-1">
                      +{langInfo.subLanguages.length} subs
                    </span>
                  )}
                </div>
              )}
            </div>
          </article>

          {/* 3. Sticky Editorial Tabs (Overview / Episodes / Music) */}
          <div className="sticky top-[72px] z-30 bg-[#121114]/95 backdrop-blur-md border-y border-[#f3e9d6]/10 -mx-2 px-2">
            <div className="flex items-center gap-1.5 py-2.5 overflow-x-auto no-scrollbar">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-[4px] text-xs font-black uppercase tracking-[0.12em] transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-[#e8402a] text-white'
                        : 'text-[#a8a096] hover:text-[#f3ede3] hover:bg-[#19171b]'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                    {tab.badge != null && (
                      <span
                        className={`text-[10px] font-black px-1.5 py-0.5 rounded-[3px] ${
                          isActive ? 'bg-black/25 text-white' : 'bg-white/10 text-[#c6beb3]'
                        }`}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. TAB CONTENT */}
          {activeTab === 'overview' && (
            <div className="flex flex-col gap-10">
              {/* Seasons, Prequels & Franchise Chronology */}
              <AnimeFranchiseUniverse relations={relations} />

              {/* Characters & Voice Actors */}
              <AnimeCharactersCast characters={characters} />

              {/* CH.02 Recommended for you (Aniwaves 4-col hanko grid) */}
              {formattedRecommendations.length > 0 && (
                <section className="pt-2">
                  <div className="flex items-end justify-between gap-4 mb-5">
                    <div className="flex items-center gap-3">
                      <div className="flex flex-col items-center pr-3 border-r-2 border-[#e8402a] leading-none">
                        <span className="text-[10px] font-black tracking-[0.14em] text-[#d9a93f]">
                          CH.02
                        </span>
                      </div>
                      <h2 className="font-editorial text-xl sm:text-2xl font-black text-[#f3ede3] leading-tight">
                        Recommended for you
                      </h2>
                    </div>
                    <Link
                      href="/anime/popular"
                      className="text-xs font-bold text-[#d9a93f] hover:underline inline-flex items-center gap-1"
                    >
                      View all <ChevronRight size={14} />
                    </Link>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-4 gap-y-7">
                    {formattedRecommendations.map((rec, idx) => (
                      <AniwavesReadingCard
                        key={`${rec.slug}-${idx}`}
                        item={rec}
                      />
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {activeTab === 'episodes' && (
            <AnimeEpisodeGuide
              anime={anime}
              extraInfo={extraInfo}
              episodes={episodes}
              tmdbEpisodes={tmdbData?.episodes || []}
              relations={relations}
              posterFallback={posterImage}
            />
          )}

          {activeTab === 'music' && (
            <div className="flex flex-col gap-6">
              {/* Aniwaves Editorial OP & ED Tracklist */}
              <section className="rounded-[8px] bg-[#19171b] border border-[#f3e9d6]/12 p-5 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 mb-5 border-b border-[#f3e9d6]/10">
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col items-center pr-3 border-r-2 border-[#e8402a] leading-none">
                      <span className="text-[10px] font-black tracking-[0.14em] text-[#d9a93f]">
                        OP / ED
                      </span>
                    </div>
                    <div>
                      <h2 className="font-editorial text-xl sm:text-2xl font-black text-[#f3ede3] leading-tight">
                        Opening &amp; Ending Theme Songs
                      </h2>
                      <p className="text-xs text-[#a8a096] mt-0.5">
                        {openingThemes.length} Openings · {endingThemes.length} Endings for {englishTitle}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Openings */}
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-[0.14em] text-[#e8402a] mb-3">
                      Opening Themes ({openingThemes.length})
                    </h3>
                    <div className="flex flex-col gap-2.5">
                      {openingThemes.map((t, idx) => {
                        const artistText = t.artists.join(', ') || 'Unknown Artist';
                        const searchQuery = encodeURIComponent(`${t.songTitle} ${artistText} ${englishTitle} opening`);
                        return (
                          <div
                            key={`${t.id}-${idx}`}
                            className="flex flex-col gap-2 p-3.5 rounded-[6px] bg-[#121114] border border-[#f3e9d6]/10 hover:border-[#e8402a]/50 transition-colors"
                          >
                            <div className="flex items-start gap-3">
                              <span className="px-2 py-0.5 rounded-[3px] bg-[#e8402a] text-white text-[10px] font-black shrink-0 mt-0.5">
                                OP {t.sequence || idx + 1}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold text-[#f3ede3] leading-snug">
                                  {t.songTitle}
                                </p>
                                <p className="text-xs text-[#a8a096] mt-0.5">
                                  {artistText}
                                  {t.episodes ? ` · ${t.episodes}` : ''}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 pl-12">
                              <a
                                href={`https://www.youtube.com/results?search_query=${searchQuery}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[3px] bg-[#19171b] border border-[#f3e9d6]/12 hover:border-[#e8402a]/60 text-[11px] font-bold text-[#f3ede3] transition-colors"
                              >
                                YouTube <ExternalLink size={10} />
                              </a>
                              <a
                                href={`https://open.spotify.com/search/${encodeURIComponent(`${t.songTitle} ${artistText}`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[3px] bg-[#19171b] border border-[#f3e9d6]/12 hover:border-emerald-500/60 text-[11px] font-bold text-emerald-300 transition-colors"
                              >
                                Spotify <ExternalLink size={10} />
                              </a>
                            </div>
                          </div>
                        );
                      })}
                      {openingThemes.length === 0 && (
                        <p className="text-xs text-[#8d857b]">No opening themes listed.</p>
                      )}
                    </div>
                  </div>

                  {/* Endings */}
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-[0.14em] text-[#d9a93f] mb-3">
                      Ending Themes ({endingThemes.length})
                    </h3>
                    <div className="flex flex-col gap-2.5">
                      {endingThemes.map((t, idx) => {
                        const artistText = t.artists.join(', ') || 'Unknown Artist';
                        const searchQuery = encodeURIComponent(`${t.songTitle} ${artistText} ${englishTitle} ending`);
                        return (
                          <div
                            key={`${t.id}-${idx}`}
                            className="flex flex-col gap-2 p-3.5 rounded-[6px] bg-[#121114] border border-[#f3e9d6]/10 hover:border-[#d9a93f]/50 transition-colors"
                          >
                            <div className="flex items-start gap-3">
                              <span className="px-2 py-0.5 rounded-[3px] bg-[#d9a93f] text-[#121114] text-[10px] font-black shrink-0 mt-0.5">
                                ED {t.sequence || idx + 1}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold text-[#f3ede3] leading-snug">
                                  {t.songTitle}
                                </p>
                                <p className="text-xs text-[#a8a096] mt-0.5">
                                  {artistText}
                                  {t.episodes ? ` · ${t.episodes}` : ''}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 pl-12">
                              <a
                                href={`https://www.youtube.com/results?search_query=${searchQuery}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[3px] bg-[#19171b] border border-[#f3e9d6]/12 hover:border-[#e8402a]/60 text-[11px] font-bold text-[#f3ede3] transition-colors"
                              >
                                YouTube <ExternalLink size={10} />
                              </a>
                              <a
                                href={`https://open.spotify.com/search/${encodeURIComponent(`${t.songTitle} ${artistText}`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[3px] bg-[#19171b] border border-[#f3e9d6]/12 hover:border-emerald-500/60 text-[11px] font-bold text-emerald-300 transition-colors"
                              >
                                Spotify <ExternalLink size={10} />
                              </a>
                            </div>
                          </div>
                        );
                      })}
                      {endingThemes.length === 0 && (
                        <p className="text-xs text-[#8d857b]">No ending themes listed.</p>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* Inline Audio/Video Player when AnimeThemes streams are available */}
              {hasStreamableMusic && (
                <>
                  <SoundtrackSection mediaTitle={englishTitle} themes={resolvedThemes} />
                  <AnimeThemeSongs themes={resolvedThemes} animeTitle={englishTitle} />
                </>
              )}
            </div>
          )}
        </div>

        {/* ─── RIGHT SIDEBAR: Anime Information + Dual Scores ─── */}
        <aside className="order-1 lg:order-2 flex flex-col gap-6 lg:sticky lg:top-[88px]">
          {/* Information Card */}
          <div className="rounded-[8px] bg-[#19171b] border border-[#f3e9d6]/12 p-5">
            <h3 className="text-sm font-black text-[#f3ede3] mb-3.5 pb-2.5 border-b border-[#f3e9d6]/10">
              Anime information
            </h3>

            {/* Sidebar Dual Score Summary */}
            {(malScore !== null || anilistScoreRaw !== null) && (
              <div className="grid grid-cols-2 gap-2.5 mb-4 pb-3.5 border-b border-[#f3e9d6]/10">
                <div className="rounded-[5px] bg-[#121114] border border-[#2e51a2]/50 p-2.5 text-center">
                  <div className="text-[10px] font-black uppercase tracking-wider text-[#7ea6ff]">
                    MAL
                  </div>
                  <div className="mt-0.5 text-base font-black text-[#f3ede3]">
                    {malScore !== null ? malScore.toFixed(2) : '—'}
                  </div>
                  <div className="text-[10px] text-[#a8a096]">out of 10</div>
                </div>
                <div className="rounded-[5px] bg-[#121114] border border-[#02a9ff]/50 p-2.5 text-center">
                  <div className="text-[10px] font-black uppercase tracking-wider text-[#02a9ff]">
                    AniList
                  </div>
                  <div className="mt-0.5 text-base font-black text-[#f3ede3]">
                    {anilistScoreRaw !== null
                      ? anilistScoreRaw > 10
                        ? `${Math.round(anilistScoreRaw)}%`
                        : anilistScoreRaw.toFixed(1)
                      : '—'}
                  </div>
                  <div className="text-[10px] text-[#a8a096]">community</div>
                </div>
              </div>
            )}

            <dl className="flex flex-col gap-2.5 text-xs text-[#a8a096]">
              {japaneseTitle && (
                <div>
                  <dt className="inline">Japanese: </dt>
                  <dd className="inline text-[#f3ede3] font-semibold">{japaneseTitle}</dd>
                </div>
              )}
              {romajiTitle && (
                <div>
                  <dt className="inline">Romaji: </dt>
                  <dd className="inline text-[#f3ede3] font-semibold">{romajiTitle}</dd>
                </div>
              )}
              <div>
                <dt className="inline">Format: </dt>
                <dd className="inline text-[#f3ede3] font-semibold">{format}</dd>
              </div>
              <div>
                <dt className="inline">Status: </dt>
                <dd className="inline text-[#f3ede3] font-semibold">{statusLabel}</dd>
              </div>
              {seasonYearDisplay && (
                <div className="flex items-center gap-1.5">
                  <Calendar size={12} className="text-[#d9a93f] shrink-0" />
                  <dt className="inline">Season: </dt>
                  <dd className="inline text-[#f3ede3] font-semibold">{seasonYearDisplay}</dd>
                </div>
              )}
              {episodeCount != null && (
                <div>
                  <dt className="inline">Episodes: </dt>
                  <dd className="inline text-[#f3ede3] font-semibold">{episodeCount}</dd>
                </div>
              )}
              {durationDisplay && (
                <div className="flex items-center gap-1.5">
                  <Clock size={12} className="text-[#d9a93f] shrink-0" />
                  <dt className="inline">Duration: </dt>
                  <dd className="inline text-[#f3ede3] font-semibold">{durationDisplay}</dd>
                </div>
              )}
              {sourceLabel && (
                <div>
                  <dt className="inline">Source: </dt>
                  <dd className="inline text-[#f3ede3] font-semibold">{String(sourceLabel).replace(/_/g, ' ')}</dd>
                </div>
              )}
              {studiosList.length > 0 && (
                <div className="flex items-start gap-1.5">
                  <Building2 size={12} className="text-[#d9a93f] shrink-0 mt-0.5" />
                  <div>
                    <dt className="inline">Studios: </dt>
                    <dd className="inline text-[#f3ede3] font-semibold">{studiosList.join(', ')}</dd>
                  </div>
                </div>
              )}
              {combinedScoreRaw !== null && (
                <div>
                  <dt className="inline">Combined Score: </dt>
                  <dd className="inline text-[#d9a93f] font-black">
                    {combinedScoreRaw > 10 ? `${combinedScoreRaw.toFixed(1)}%` : `${combinedScoreRaw.toFixed(1)} / 10`}
                  </dd>
                </div>
              )}
              {malRank !== null && (
                <div>
                  <dt className="inline">MAL Rank: </dt>
                  <dd className="inline text-[#f3ede3] font-semibold">#{malRank.toLocaleString()}</dd>
                </div>
              )}
              {malMembers !== null && (
                <div>
                  <dt className="inline">MAL Members: </dt>
                  <dd className="inline text-[#f3ede3] font-semibold">{malMembers.toLocaleString()}</dd>
                </div>
              )}
              {aniFavorites !== null && aniFavorites > 0 && (
                <div>
                  <dt className="inline">AniList Favorites: </dt>
                  <dd className="inline text-[#f3ede3] font-semibold">{aniFavorites.toLocaleString()}</dd>
                </div>
              )}
              {genres.length > 0 && (
                <div className="pt-2 border-t border-[#f3e9d6]/10">
                  <dt className="block mb-2 text-[#c6beb3] font-bold">Genres</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {genres.map((genre) => (
                      <Link
                        key={`side-${genre}`}
                        href={`/anime/popular?genre=${encodeURIComponent(genre)}`}
                        className="px-2 py-0.5 rounded-[3px] bg-[#121114] border border-[#f3e9d6]/12 hover:border-[#d9a93f]/60 hover:text-[#d9a93f] text-[11px] font-semibold text-[#c6beb3] transition-colors"
                      >
                        {genre}
                      </Link>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          {/* Quick Navigation Card */}
          <div className="rounded-[8px] bg-[#19171b] border border-[#f3e9d6]/12 p-5 flex flex-col gap-2.5">
            <h3 className="text-xs font-black uppercase tracking-[0.14em] text-[#d9a93f]">
              Quick Links
            </h3>
            <Link
              href={`/watch/${watchSlug}?ep=1`}
              className="flex items-center justify-between text-xs font-bold text-[#f3ede3] hover:text-[#e8402a] transition-colors py-1"
            >
              <span>Watch Episode 1</span>
              <ChevronRight size={14} />
            </Link>
            <Link
              href="/anime"
              className="flex items-center justify-between text-xs font-bold text-[#c6beb3] hover:text-[#f3ede3] transition-colors py-1"
            >
              <span>All Anime Hub</span>
              <ChevronRight size={14} />
            </Link>
            <Link
              href="/schedule"
              className="flex items-center justify-between text-xs font-bold text-[#c6beb3] hover:text-[#f3ede3] transition-colors py-1"
            >
              <span>Airing Schedule</span>
              <ChevronRight size={14} />
            </Link>
            <Link
              href="/anime/popular"
              className="flex items-center justify-between text-xs font-bold text-[#c6beb3] hover:text-[#f3ede3] transition-colors py-1"
            >
              <span>Popular Anime</span>
              <ChevronRight size={14} />
            </Link>
          </div>
        </aside>
      </main>

      {/* Modals */}
      <TrailerModal
        isOpen={isTrailerOpen}
        onClose={() => setIsTrailerOpen(false)}
        youtubeId={trailerId}
        title={englishTitle}
      />

      <RatingModal
        isOpen={isRatingModalOpen}
        onClose={() => setIsRatingModalOpen(false)}
        animeId={animeId}
        animeTitle={englishTitle}
        animeImage={posterImage}
        currentRating={userRating}
        onRatingUpdated={(newScore) => setUserRating(newScore)}
      />

      <CustomListModal
        isOpen={isListModalOpen}
        onClose={() => setIsListModalOpen(false)}
        anime={{
          mal_id: animeId,
          title: englishTitle,
          image: posterImage,
          format,
          score: malScore ?? undefined,
        }}
      />
    </div>
  );
}
