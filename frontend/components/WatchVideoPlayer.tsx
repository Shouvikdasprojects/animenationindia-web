'use client';

import { useState, useEffect } from 'react';
import {
  Play,
  SkipForward,
  ShieldAlert,
  ExternalLink,
  Lightbulb,
  RotateCcw,
  ChevronRight,
  Film,
} from 'lucide-react';
import type { TMDBProvider } from '../lib/tmdb-api';

interface WatchVideoPlayerProps {
  title: string;
  episodeNumber: number;
  episodeTitle?: string;
  totalEpisodes?: number;
  trailerYoutubeId?: string | null;
  openingVideoUrl?: string | null;
  openingTitle?: string | null;
  posterUrl?: string;
  backdropUrl?: string;
  watchProvidersIndia?: TMDBProvider[];
  watchProvidersGlobal?: TMDBProvider[];
  onEnded: () => void;
  lightsOff: boolean;
  setLightsOff: (val: boolean) => void;
}

const DEFAULT_PLATFORMS = [
  {
    name: 'Crunchyroll',
    buildUrl: (q: string) => `https://www.crunchyroll.com/search?q=${encodeURIComponent(q)}`,
    badge: 'Official Simuldub & Sub',
  },
  {
    name: 'Netflix',
    buildUrl: (q: string) => `https://www.netflix.com/search?q=${encodeURIComponent(q)}`,
    badge: 'HD Licensed Stream',
  },
  {
    name: 'Prime Video',
    buildUrl: (q: string) => `https://www.primevideo.com/search/ref=atv_nb_sr?phrase=${encodeURIComponent(q)}`,
    badge: 'Official Catalog',
  },
  {
    name: 'Ani-One Asia',
    buildUrl: (q: string) => `https://www.youtube.com/@AniOneAsia/search?query=${encodeURIComponent(q)}`,
    badge: 'Free Official YouTube',
  },
];

export default function WatchVideoPlayer({
  title,
  episodeNumber,
  episodeTitle,
  totalEpisodes = 1,
  trailerYoutubeId = null,
  openingVideoUrl = null,
  openingTitle = null,
  posterUrl = '/placeholder-poster.png',
  backdropUrl = '',
  watchProvidersIndia = [],
  watchProvidersGlobal = [],
  onEnded,
  lightsOff,
  setLightsOff,
}: WatchVideoPlayerProps) {
  const hasPreview = Boolean(trailerYoutubeId || openingVideoUrl);
  const [stage, setStage] = useState<'preview' | 'compliance'>(
    hasPreview ? 'preview' : 'compliance'
  );
  const [previewMode, setPreviewMode] = useState<'trailer' | 'op'>(
    trailerYoutubeId ? 'trailer' : 'op'
  );
  const [isTrailerPlaying, setIsTrailerPlaying] = useState<boolean>(hasPreview);

  useEffect(() => {
    if (trailerYoutubeId || openingVideoUrl) {
      setStage('preview');
      setPreviewMode(trailerYoutubeId ? 'trailer' : 'op');
      setIsTrailerPlaying(true);
    } else {
      setStage('compliance');
      setIsTrailerPlaying(false);
    }
  }, [episodeNumber, trailerYoutubeId, openingVideoUrl]);

  const bgImage = backdropUrl || posterUrl;
  const officialProviders =
    watchProvidersIndia.length > 0 ? watchProvidersIndia : watchProvidersGlobal;

  const getProviderUrl = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('crunchyroll')) {
      return `https://www.crunchyroll.com/search?q=${encodeURIComponent(title)}`;
    }
    if (lower.includes('netflix')) {
      return `https://www.netflix.com/search?q=${encodeURIComponent(title)}`;
    }
    if (lower.includes('amazon') || lower.includes('prime')) {
      return `https://www.primevideo.com/search/ref=atv_nb_sr?phrase=${encodeURIComponent(title)}`;
    }
    if (lower.includes('disney') || lower.includes('hotstar') || lower.includes('hulu')) {
      return `https://www.hotstar.com/in/explore?search_query=${encodeURIComponent(title)}`;
    }
    if (lower.includes('bilibili')) {
      return `https://www.bilibili.tv/en/search-result?q=${encodeURIComponent(title)}`;
    }
    return `https://www.google.com/search?q=${encodeURIComponent(`watch ${title} ${name} official`)}`;
  };

  return (
    <div
      className={`relative w-full aspect-video rounded-3xl overflow-hidden border border-white/10 bg-[#07070c] shadow-[0_20px_60px_rgba(0,0,0,0.8)] ${
        lightsOff ? 'z-50 ring-2 ring-[#ff4dd2]/40' : ''
      }`}
    >
      {/* Top Floating Control Bar */}
      <div className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 bg-black/75 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-full">
          <span className="w-2 h-2 rounded-full bg-[#ff4dd2] animate-pulse" />
          <span className="text-[11px] font-black uppercase tracking-wider text-white">
            EP {episodeNumber}
          </span>
          {episodeTitle && (
            <span className="text-[11px] text-gray-300 font-medium hidden sm:inline line-clamp-1 max-w-[260px]">
              • {episodeTitle}
            </span>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          {stage === 'preview' && trailerYoutubeId && openingVideoUrl && (
            <div className="flex items-center bg-black/80 border border-white/15 rounded-full p-0.5">
              <button
                type="button"
                onClick={() => setPreviewMode('trailer')}
                className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase transition-all cursor-pointer ${
                  previewMode === 'trailer' ? 'bg-[#ff4dd2] text-black' : 'text-gray-300 hover:text-white'
                }`}
              >
                Trailer
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('op')}
                className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase transition-all cursor-pointer ${
                  previewMode === 'op' ? 'bg-[#ff4dd2] text-black' : 'text-gray-300 hover:text-white'
                }`}
              >
                OP Theme
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setLightsOff(!lightsOff)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
              lightsOff
                ? 'bg-[#ff4dd2] text-black border-[#ff4dd2]'
                : 'bg-black/75 text-gray-200 border-white/10 hover:border-white/30'
            }`}
            title="Toggle Cinema Lights"
          >
            <Lightbulb size={13} />
            <span className="hidden sm:inline">{lightsOff ? 'Lights On' : 'Lights Off'}</span>
          </button>

          {stage === 'preview' && (
            <button
              type="button"
              onClick={() => {
                setIsTrailerPlaying(false);
                setStage('compliance');
              }}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#ff4dd2] hover:bg-[#ff6fe0] text-black text-xs font-black uppercase tracking-wider shadow-[0_0_20px_rgba(255,77,210,0.45)] transition-all cursor-pointer"
            >
              <span>Skip Trailer</span>
              <SkipForward size={14} />
            </button>
          )}
        </div>
      </div>

      {/* STAGE 1: Official Trailer / Opening Preview */}
      {stage === 'preview' && (trailerYoutubeId || openingVideoUrl) ? (
        <div className="relative w-full h-full bg-black">
          {previewMode === 'op' && openingVideoUrl ? (
            <video
              key={`${openingVideoUrl}-${episodeNumber}`}
              src={openingVideoUrl}
              controls
              autoPlay
              playsInline
              onEnded={() => setStage('compliance')}
              className="w-full h-full object-contain bg-black"
            />
          ) : isTrailerPlaying && trailerYoutubeId ? (
            <iframe
              key={`${trailerYoutubeId}-${episodeNumber}`}
              src={`https://www.youtube.com/embed/${trailerYoutubeId}?autoplay=1&rel=0&modestbranding=1`}
              title={`${title} Official Trailer`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : (
            <div className="relative w-full h-full flex items-center justify-center">
              {bgImage && (
                <img
                  src={bgImage}
                  alt={title}
                  className="absolute inset-0 w-full h-full object-cover opacity-40"
                />
              )}
              <button
                type="button"
                onClick={() => setIsTrailerPlaying(true)}
                className="relative z-10 flex items-center gap-3 px-6 py-3.5 rounded-full bg-[#ff4dd2] text-black font-black text-sm uppercase tracking-wider shadow-xl hover:scale-105 transition-transform cursor-pointer"
              >
                <Play size={18} fill="currentColor" />
                {openingTitle && previewMode === 'op' ? `Play OP: ${openingTitle}` : 'Play Official Trailer'}
              </button>
            </div>
          )}

          {/* Bottom-right Skip button for easy one-click skip */}
          <button
            type="button"
            onClick={() => {
              setIsTrailerPlaying(false);
              setStage('compliance');
            }}
            className="absolute bottom-14 right-4 z-30 flex items-center gap-2 px-4 py-2 rounded-xl bg-black/85 hover:bg-[#ff4dd2] text-white hover:text-black border border-white/20 hover:border-[#ff4dd2] text-xs font-black uppercase tracking-wider backdrop-blur-md transition-all cursor-pointer shadow-lg"
          >
            <span>Skip Preview</span>
            <SkipForward size={14} />
          </button>
        </div>
      ) : (
        /* STAGE 2: Streaming Off Compliance Screen + Official OTT Links */
        <div className="relative w-full h-full flex items-center justify-center p-5 sm:p-8 overflow-y-auto">
          {bgImage && (
            <img
              src={bgImage}
              alt={title}
              className="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm scale-105"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#040407] via-[#070812]/85 to-[#040407]/90" />

          <div className="relative z-10 max-w-2xl w-full flex flex-col items-center text-center gap-4">
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-[11px] font-black uppercase tracking-widest">
              <ShieldAlert size={14} />
              <span>Streaming Currently OFF</span>
            </div>

            <div>
              <h2 className="text-lg sm:text-2xl font-black text-white tracking-tight">
                No Official Streaming License for Direct Playback
              </h2>
              <p className="text-xs sm:text-sm text-gray-300 mt-1.5 max-w-xl mx-auto leading-relaxed">
                Anime Nation India is an informational guide and does not host or stream pirated episodes. Watch{' '}
                <span className="text-white font-bold">{title}</span> (Episode {episodeNumber}) legally on official licensed platforms:
              </p>
            </div>

            {/* Official OTT Platform Grid */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 w-full mt-1">
              {officialProviders.length > 0
                ? officialProviders.slice(0, 5).map((p) => (
                    <a
                      key={p.name}
                      href={getProviderUrl(p.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-[#ff4dd2]/20 border border-white/15 hover:border-[#ff4dd2]/50 text-white text-xs font-bold transition-all"
                    >
                      {p.logoUrl && (
                        <img
                          src={p.logoUrl}
                          alt={p.name}
                          className="w-5 h-5 rounded-md object-cover"
                        />
                      )}
                      <span>{p.name}</span>
                      <ExternalLink size={12} className="text-[#ff4dd2]" />
                    </a>
                  ))
                : DEFAULT_PLATFORMS.map((p) => (
                    <a
                      key={p.name}
                      href={p.buildUrl(title)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-[#ff4dd2]/20 border border-white/15 hover:border-[#ff4dd2]/50 text-white text-xs font-bold transition-all"
                    >
                      <span>{p.name}</span>
                      <span className="text-[10px] text-gray-400 hidden sm:inline">
                        ({p.badge})
                      </span>
                      <ExternalLink size={12} className="text-[#ff4dd2]" />
                    </a>
                  ))}
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-center gap-3 mt-1">
              {(trailerYoutubeId || openingVideoUrl) && (
                <button
                  type="button"
                  onClick={() => {
                    setStage('preview');
                    setIsTrailerPlaying(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-xs font-bold text-gray-200 transition-all cursor-pointer"
                >
                  <RotateCcw size={13} className="text-[#ff4dd2]" />
                  <span>{trailerYoutubeId ? 'Watch Official Trailer' : 'Watch Opening (OP)'}</span>
                </button>
              )}

              {episodeNumber < totalEpisodes && (
                <button
                  type="button"
                  onClick={onEnded}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ff4dd2]/15 hover:bg-[#ff4dd2]/25 border border-[#ff4dd2]/40 text-xs font-bold text-[#ff4dd2] transition-all cursor-pointer"
                >
                  <span>Next Episode (EP {episodeNumber + 1})</span>
                  <ChevronRight size={14} />
                </button>
              )}

              {!trailerYoutubeId && (
                <span className="inline-flex items-center gap-1.5 text-[11px] text-gray-500">
                  <Film size={12} /> No trailer indexed for this title
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
