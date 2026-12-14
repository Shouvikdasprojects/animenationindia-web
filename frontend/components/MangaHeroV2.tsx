'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Star,
  Check,
  Share2,
  ThumbsUp,
  ThumbsDown,
  Eye,
  ListPlus,
  Radio,
  Calendar,
  Layers,
  Sparkles,
  Users,
  PenTool,
  ArrowDown,
} from 'lucide-react';
import WatchlistDropdown from './WatchlistDropdown';
import CustomListModal from './CustomListModal';
import RatingModal from './RatingModal';
import { getUserReactions, toggleUserReaction, getUserMediaRating } from '@/app/actions/catalogs';
import { useSession } from '@/lib/auth-client';
import { useRouter } from 'next/navigation';
import { dispatchWatchlistUpdated } from '@/lib/catalogs-shared';

interface MangaHeroV2Props {
  manga: any;
  extraInfo?: any;
}

export default function MangaHeroV2({ manga, extraInfo }: MangaHeroV2Props) {
  const router = useRouter();
  const { data: session } = useSession();
  const [copiedShare, setCopiedShare] = useState(false);
  const [userRating, setUserRating] = useState<number | null>(null);
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);
  const [isListModalOpen, setIsListModalOpen] = useState(false);

  const checkAuthAndPrompt = (): boolean => {
    const isAuthed = Boolean(session?.user || (typeof window !== 'undefined' && localStorage.getItem('user_id')));
    if (!isAuthed) {
      const returnUrl = typeof window !== 'undefined' ? window.location.pathname : '/';
      router.push(`/signin?callbackUrl=${encodeURIComponent(returnUrl)}`);
      return false;
    }
    return true;
  };

  // ─── Reaction States (Neon PostgreSQL + LocalStorage) ───
  const [isWatched, setIsWatched] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isDisliked, setIsDisliked] = useState(false);

  const mangaId = manga.mal_id || manga.id || extraInfo?.idMal || extraInfo?.id;

  // Safe string title extractions (never render raw title objects)
  const rawEnglish =
    manga.title_english ||
    extraInfo?.title?.english ||
    (typeof manga.title === 'object' ? manga.title?.english || manga.title?.romaji : manga.title) ||
    'Manga Title';
  const englishTitle = typeof rawEnglish === 'string' ? rawEnglish : (rawEnglish?.english || rawEnglish?.romaji || 'Manga Title');

  const rawRomaji =
    (typeof manga.title === 'object' ? manga.title?.romaji : manga.title) ||
    extraInfo?.title?.romaji ||
    englishTitle;
  const romajiTitle = typeof rawRomaji === 'string' ? rawRomaji : (rawRomaji?.romaji || '');

  const rawNative =
    manga.title_japanese ||
    (typeof manga.title === 'object' ? manga.title?.native : '') ||
    extraInfo?.title?.native ||
    '';
  const nativeTitle = typeof rawNative === 'string' ? rawNative : (rawNative?.native || '');

  const posterImage =
    manga.images?.webp?.large_image_url ||
    manga.images?.jpg?.large_image_url ||
    extraInfo?.coverImage?.extraLarge ||
    extraInfo?.coverImage?.large ||
    '/placeholder-poster.png';

  const bannerImage =
    extraInfo?.bannerImage ||
    manga.bannerImage ||
    posterImage;

  // ─── Format & Origin ───
  const rawCountry = (extraInfo?.countryOfOrigin || manga.countryOfOrigin || (manga.type === 'MANHWA' ? 'KR' : 'JP')).toUpperCase();
  const rawFormat = (extraInfo?.format || manga.format || manga.type || '').toUpperCase();
  const isManhwa = rawCountry === 'KR' || rawFormat === 'MANHWA' || (manga.type && manga.type.toLowerCase().includes('manhwa'));
  const isManhua = rawCountry === 'CN' || rawFormat === 'MANHUA' || (manga.type && manga.type.toLowerCase().includes('manhua'));
  const isNovel = rawFormat === 'NOVEL' || rawFormat === 'LIGHT NOVEL' || (manga.type && manga.type.toLowerCase().includes('novel'));

  let typeBadge = 'MANGA';
  let badgeColor = 'bg-sky-500/15 border-sky-500/30 text-sky-400';
  let countryCode = 'JP';
  let categoryHref = '/manga';
  let categoryLabel = 'Japanese Manga';

  if (isManhwa) {
    typeBadge = 'MANHWA';
    badgeColor = 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400';
    countryCode = 'KR';
    categoryHref = '/manhwa';
    categoryLabel = 'Korean Manhwa';
  } else if (isManhua) {
    typeBadge = 'MANHUA';
    badgeColor = 'bg-amber-500/15 border-amber-500/30 text-amber-400';
    countryCode = 'CN';
    categoryHref = '/manhua';
    categoryLabel = 'Chinese Manhua';
  } else if (isNovel) {
    typeBadge = 'LIGHT NOVEL';
    badgeColor = 'bg-purple-500/15 border-purple-500/30 text-purple-400';
    countryCode = 'LN';
    categoryHref = '/novels';
    categoryLabel = 'Light Novels';
  }

  // ─── Dynamic Score ───
  const rawAvg = extraInfo?.averageScore ?? manga.averageScore ?? manga.stats?.score ?? manga.score ?? null;
  const malScore = rawAvg !== null && rawAvg !== undefined ? parseFloat(String(rawAvg)) : null;
  const scoreDisplay =
    malScore && !isNaN(malScore) && malScore > 0
      ? `${(malScore > 10 ? malScore / 10 : malScore).toFixed(1)}`
      : null;

  // ─── Status ───
  const rawStatus = manga.status || extraInfo?.status || 'Publishing';
  const isPublishing =
    rawStatus.toLowerCase().includes('publishing') ||
    rawStatus.toLowerCase().includes('releasing');

  const chapters = manga.chapters || extraInfo?.chapters || null;
  const yearPublished =
    manga.startDate?.year ||
    manga.releaseYear ||
    manga.year ||
    extraInfo?.startDate?.year ||
    extraInfo?.seasonYear ||
    manga.published?.prop?.from?.year ||
    (manga.published?.from ? new Date(manga.published.from).getFullYear() : null);

  const authorName =
    manga.authors?.[0]?.name ||
    extraInfo?.staff?.edges?.[0]?.node?.name?.full ||
    null;

  const genres = manga.genres || (extraInfo?.genres ? extraInfo.genres.map((g: string) => ({ name: g })) : []);
  const rawSynopsis = manga.synopsis || extraInfo?.description || 'Read official manga, manhwa, and light novel chapters with full character profiles and franchise adaptations.';
  const synopsis = rawSynopsis
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+\n/g, '\n')
    .trim();

  // ─── Load Initial States from Neon PostgreSQL + LocalStorage Fallback ───
  useEffect(() => {
    if (!mangaId) return;
    const strId = String(mangaId);

    // 1. Instant optimistic load from localStorage
    try {
      const w = JSON.parse(localStorage.getItem('ani_manga_watched_ids') || '[]');
      const l = JSON.parse(localStorage.getItem('ani_manga_liked_ids') || '[]');
      const d = JSON.parse(localStorage.getItem('ani_manga_disliked_ids') || '[]');
      setIsWatched(w.map(String).includes(strId));
      setIsLiked(l.map(String).includes(strId));
      setIsDisliked(d.map(String).includes(strId));
    } catch {}

    // 2. Fetch authenticated user data from Neon PostgreSQL
    getUserReactions()
      .then((res) => {
        if (res.authenticated) {
          setIsWatched(res.watchedIds.includes(strId));
          setIsLiked(res.likedIds.includes(strId));
          setIsDisliked(res.dislikedIds.includes(strId));
        }
      })
      .catch(() => {});

    // 3. Fetch user rating from Neon PostgreSQL
    getUserMediaRating(mangaId, 'manga')
      .then((res) => {
        if (res.score) {
          setUserRating(res.score);
        } else {
          try {
            const savedRev = localStorage.getItem(`ani_user_review_${mangaId}`);
            if (savedRev) {
              const parsed = JSON.parse(savedRev);
              if (parsed?.score) setUserRating(parsed.score);
            }
          } catch {}
        }
      })
      .catch(() => {});
  }, [mangaId]);

  // ─── Toggles (Neon PostgreSQL + LocalStorage Sync) ───
  const currentMediaType = isNovel ? 'novel' : isManhwa ? 'manhwa' : 'manga';

  const toggleWatched = async () => {
    if (!checkAuthAndPrompt()) return;
    const next = !isWatched;
    setIsWatched(next);

    try {
      const arr = JSON.parse(localStorage.getItem('ani_manga_watched_ids') || '[]');
      const updated = next ? [...arr, mangaId] : arr.filter((id: any) => id !== mangaId);
      localStorage.setItem('ani_manga_watched_ids', JSON.stringify(updated));
    } catch {}

    try {
      await toggleUserReaction(mangaId, currentMediaType, 'watched', { title: englishTitle, posterPath: posterImage });
      dispatchWatchlistUpdated();
    } catch (e) {
      console.error('Failed to toggle watched reaction:', e);
    }
  };

  const toggleLike = async () => {
    if (!checkAuthAndPrompt()) return;
    const next = !isLiked;
    setIsLiked(next);
    if (next) setIsDisliked(false);

    try {
      const liked = JSON.parse(localStorage.getItem('ani_manga_liked_ids') || '[]');
      const updatedLiked = next ? [...liked, mangaId] : liked.filter((id: any) => id !== mangaId);
      localStorage.setItem('ani_manga_liked_ids', JSON.stringify(updatedLiked));
      if (next) {
        const disliked = JSON.parse(localStorage.getItem('ani_manga_disliked_ids') || '[]');
        localStorage.setItem('ani_manga_disliked_ids', JSON.stringify(disliked.filter((id: any) => id !== mangaId)));
      }
    } catch {}

    try {
      await toggleUserReaction(mangaId, currentMediaType, 'liked', { title: englishTitle, posterPath: posterImage });
      dispatchWatchlistUpdated();
    } catch (e) {
      console.error('Failed to toggle like reaction:', e);
    }
  };

  const toggleDislike = async () => {
    if (!checkAuthAndPrompt()) return;
    const next = !isDisliked;
    setIsDisliked(next);
    if (next) setIsLiked(false);

    try {
      const disliked = JSON.parse(localStorage.getItem('ani_manga_disliked_ids') || '[]');
      const updatedDisliked = next ? [...disliked, mangaId] : disliked.filter((id: any) => id !== mangaId);
      localStorage.setItem('ani_manga_disliked_ids', JSON.stringify(updatedDisliked));
      if (next) {
        const liked = JSON.parse(localStorage.getItem('ani_manga_liked_ids') || '[]');
        localStorage.setItem('ani_manga_liked_ids', JSON.stringify(liked.filter((id: any) => id !== mangaId)));
      }
    } catch {}

    try {
      await toggleUserReaction(mangaId, currentMediaType, 'disliked', { title: englishTitle, posterPath: posterImage });
      dispatchWatchlistUpdated();
    } catch (e) {
      console.error('Failed to toggle dislike reaction:', e);
    }
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: englishTitle, text: `Check out ${englishTitle} on Anime Nation India!`, url });
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    } catch {}
  };

  const scrollToChapters = () => {
    if (typeof document !== 'undefined') {
      const el = document.getElementById('chapters-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <article className="relative w-full pb-8">
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 lg:gap-8">
        {/* ── ANIWAVES CLEAN 210x315 POSTER (No overlaid badges) ── */}
        <div className="relative w-[180px] sm:w-[210px] flex-shrink-0">
          <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[4px] border border-[#f3e9d6]/12 shadow-[0_20px_50px_rgba(0,0,0,0.7)] bg-[#19171b]">
            <img
              src={posterImage}
              alt={englishTitle}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* ── ANIWAVES EDITORIAL INFO & ACTIONS ── */}
        <div className="flex-1 flex flex-col items-center sm:items-start text-center sm:text-left min-w-0">
          {/* Eyebrow */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 mb-1.5 text-[11px] font-black uppercase tracking-[0.16em] text-[#d9a93f]">
            <span>{typeBadge}</span>
            <span className="text-[#a8a096]">·</span>
            <Link href={categoryHref} className="text-[#a8a096] hover:text-[#f3ede3] transition-colors">
              {typeBadge}
            </Link>
            {isPublishing && (
              <>
                <span className="text-[#a8a096]">·</span>
                <span className="inline-flex items-center gap-1 text-emerald-400">
                  <Radio size={11} className="animate-pulse" /> RELEASING
                </span>
              </>
            )}
          </div>

          {/* Main Editorial Title */}
          <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[42px] font-black tracking-tight text-[#f3ede3] leading-[1.08] mb-2">
            {englishTitle}
          </h1>

          {/* Aniwaves .detail-facts */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1 text-xs sm:text-[13px] font-semibold text-[#d9d1c5] mb-3.5">
            <span className={isPublishing ? 'text-emerald-400 font-bold' : 'text-[#f3ede3] font-bold'}>
              {isPublishing ? 'RELEASING' : 'FINISHED'}
            </span>
            {yearPublished && (
              <>
                <span className="text-[#6e6760]">·</span>
                <span>{yearPublished}</span>
              </>
            )}
            {scoreDisplay && (
              <>
                <span className="text-[#6e6760]">·</span>
                <span className="inline-flex items-center gap-1 text-[#f3ede3] font-bold">
                  ★ {scoreDisplay} <span className="text-[#a8a096] font-medium">AniList</span>
                </span>
              </>
            )}
            {chapters && (
              <>
                <span className="text-[#6e6760]">·</span>
                <span>{chapters} chapters</span>
              </>
            )}
          </div>

          {/* Full Unclamped Synopsis */}
          <p className="max-w-3xl text-xs sm:text-[13.5px] leading-[1.68] text-[#d9d1c5] whitespace-pre-line mb-4">
            {synopsis}
          </p>

          {/* Aniwaves Rectangular Genre Tags */}
          {genres.length > 0 && (
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 mb-5">
              {genres.slice(0, 8).map((g: any, i: number) => {
                const name = typeof g === 'string' ? g : g.name;
                return (
                  <Link
                    key={`${name}-${i}`}
                    href={`${categoryHref}/popular?genre=${encodeURIComponent(name)}`}
                    className="bg-[#19171b] hover:bg-[#211e23] text-[#d9d1c5] hover:text-[#f3ede3] text-[11px] font-semibold px-3 py-1 rounded-[4px] border border-[#f3e9d6]/15 hover:border-[#d9a93f]/50 transition-colors"
                  >
                    {name}
                  </Link>
                );
              })}
            </div>
          )}

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 w-full">
            {/* 1. Primary Aniwaves Red CTA: Where to read */}
            <button
              onClick={scrollToChapters}
              className="h-[44px] inline-flex items-center gap-2 bg-[#e8402a] hover:bg-[#bf2f1c] text-white font-bold px-5 rounded-[6px] text-xs sm:text-[13px] tracking-wide transition-colors cursor-pointer"
            >
              <span>Where to read</span>
            </button>

            {/* 2. Add to Reading List (Watchlist) */}
            <WatchlistDropdown
              animeId={mangaId}
              title={englishTitle}
              image={posterImage}
              type={isNovel ? 'Novel' : isManhwa ? 'Manhwa' : 'Manga'}
            />

            {/* 3. Add to Custom Folder */}
            <button
              onClick={() => setIsListModalOpen(true)}
              className="h-[44px] flex items-center gap-2 bg-[#19171b] hover:bg-[#211e23] border border-[#f3e9d6]/15 text-[#d9d1c5] hover:text-white font-bold px-3.5 rounded-[6px] text-xs transition-all cursor-pointer"
            >
              <ListPlus size={15} className="text-[#d9a93f]" />
              <span className="hidden sm:inline">Folder</span>
            </button>

              {/* 4. Mark as Read Toggle */}
              <button
                onClick={toggleWatched}
                className={`flex items-center gap-2 border px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all active:scale-95 cursor-pointer ${
                  isWatched
                    ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                    : 'border-white/10 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white'
                }`}
                title={isWatched ? 'Marked as Read' : 'Mark as Read'}
              >
                <Eye size={15} className={isWatched ? 'text-emerald-400' : ''} />
                <span className="hidden sm:inline">{isWatched ? 'Read' : 'Mark Read'}</span>
              </button>

              {/* 5. Like */}
              <button
                onClick={toggleLike}
                className={`p-3 rounded-2xl border transition-all active:scale-95 cursor-pointer ${
                  isLiked
                    ? 'border-[#ff4dd2]/60 bg-[#ff4dd2]/20 text-[#ff4dd2] shadow-[0_0_15px_rgba(255,77,210,0.25)]'
                    : 'border-white/10 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white'
                }`}
                title="Like this title"
              >
                <ThumbsUp size={15} className={isLiked ? 'fill-[#ff4dd2]' : ''} />
              </button>

              {/* 6. Dislike */}
              <button
                onClick={toggleDislike}
                className={`p-3 rounded-2xl border transition-all active:scale-95 cursor-pointer ${
                  isDisliked
                    ? 'border-rose-500/60 bg-rose-500/20 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.25)]'
                    : 'border-white/10 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white'
                }`}
                title="Dislike this title"
              >
                <ThumbsDown size={15} className={isDisliked ? 'fill-rose-400' : ''} />
              </button>

              {/* 7. Share */}
              <button
                onClick={handleShare}
                className="p-3 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all active:scale-95 cursor-pointer"
                title="Share this title"
              >
                {copiedShare ? <Check size={15} className="text-emerald-400" /> : <Share2 size={15} />}
              </button>

              {/* 8. Rating Modal */}
              <button
                onClick={() => setIsRatingModalOpen(true)}
                className={`flex items-center gap-1.5 px-4 py-3 rounded-2xl border text-xs font-bold uppercase tracking-wider transition-all active:scale-95 cursor-pointer ${
                  userRating
                    ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                    : 'border-white/10 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white'
                }`}
                title="Rate this title"
              >
                <Star size={15} className={userRating ? 'fill-amber-400 text-amber-400' : 'text-amber-400'} />
                <span>{userRating ? `${userRating}/10` : 'Rate'}</span>
              </button>

              {/* 9. AniList External Link (Aniwaves Parity) */}
              {(extraInfo?.id || manga?.idAnilist || manga?.anilistId) && (
                <a
                  href={`https://anilist.co/manga/${extraInfo?.id || manga?.idAnilist || manga?.anilistId}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold uppercase tracking-wider text-gray-300 hover:text-white transition-all"
                >
                  <span>AniList ↗</span>
                </a>
              )}
            </div>

          </div>
        </div>

      {/* Modals */}
      <RatingModal
        isOpen={isRatingModalOpen}
        onClose={() => setIsRatingModalOpen(false)}
        animeId={mangaId}
        animeTitle={englishTitle}
        animeImage={posterImage}
        currentRating={userRating}
        onRatingUpdated={(newScore) => setUserRating(newScore)}
      />

      <CustomListModal
        isOpen={isListModalOpen}
        onClose={() => setIsListModalOpen(false)}
        anime={{
          mal_id: mangaId,
          title: englishTitle,
          image: posterImage,
          format: typeBadge,
          score: malScore ?? undefined,
        }}
      />
    </article>
  );
}
