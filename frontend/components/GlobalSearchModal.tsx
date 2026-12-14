'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, Loader2, Star, Sparkles, ArrowRight, BookOpen, User, Newspaper, Film } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface UnifiedResult {
  anime: any[];
  manga: any[];
  characters: any[];
  news: any[];
}

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function GlobalSearchModal({ isOpen, onClose }: GlobalSearchModalProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [data, setData] = useState<UnifiedResult>({ anime: [], manga: [], characters: [], news: [] });
  const [activeTab, setActiveTab] = useState<'all' | 'anime' | 'manga' | 'characters' | 'news'>('all');
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setData({ anime: [], manga: [], characters: [], news: [] });
      setActiveTab('all');
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!query.trim()) {
      setData({ anime: [], manga: [], characters: [], news: [] });
      setLoading(false);
      return;
    }

    setLoading(true);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    debounceTimer.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/unified?q=${encodeURIComponent(query.trim())}`);
        if (res.ok) {
          const json = await res.json();
          setData({
            anime: json.anime || [],
            manga: json.manga || [],
            characters: json.characters || [],
            news: json.news || [],
          });
        }
      } catch (err) {
        console.error('Unified search failed:', err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [query]);

  const navigateTo = (href: string) => {
    onClose();
    router.push(href);
  };

  const totalCount =
    data.anime.length + data.manga.length + data.characters.length + data.news.length;

  const showAnime = activeTab === 'all' || activeTab === 'anime';
  const showManga = activeTab === 'all' || activeTab === 'manga';
  const showChars = activeTab === 'all' || activeTab === 'characters';
  const showNews = activeTab === 'all' || activeTab === 'news';

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-16 sm:pt-24 px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#050716]/85 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.18 }}
            className="relative w-full max-w-3xl bg-[#0d0e1c] border border-white/15 rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.9)] overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10">
              <Search size={20} className="text-[#ff4dd2] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && query.trim()) {
                    navigateTo(`/search?q=${encodeURIComponent(query.trim())}`);
                  }
                }}
                placeholder="Search Anime, Manga, Manhwa, Novels, Characters, News..."
                className="w-full bg-transparent text-white placeholder-gray-400 text-sm sm:text-base outline-none"
              />
              {loading ? (
                <Loader2 size={18} className="text-[#ff4dd2] animate-spin shrink-0" />
              ) : query ? (
                <button onClick={() => setQuery('')} className="text-gray-400 hover:text-white">
                  <X size={18} />
                </button>
              ) : null}
            </div>

            {query.trim() && (
              <div className="flex items-center gap-2 px-4 py-2 border-b border-white/5 overflow-x-auto text-xs">
                {(
                  [
                    { id: 'all', label: `All (${totalCount})` },
                    { id: 'anime', label: `Anime (${data.anime.length})` },
                    { id: 'manga', label: `Manga & Novels (${data.manga.length})` },
                    { id: 'characters', label: `Characters (${data.characters.length})` },
                    { id: 'news', label: `News (${data.news.length})` },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id)}
                    className={`px-3 py-1 rounded-full font-semibold whitespace-nowrap transition-colors ${
                      activeTab === t.id
                        ? 'bg-[#ff4dd2] text-white'
                        : 'bg-white/5 text-gray-400 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            )}

            <div className="max-h-[65vh] overflow-y-auto p-3 space-y-4">
              {!query.trim() ? (
                <div className="py-10 text-center text-gray-400 text-sm">
                  <Sparkles size={24} className="mx-auto mb-2 text-[#ff4dd2]" />
                  Search 14,500+ Anime, 106,000+ Manga &amp; Novels, 181,000+ Characters &amp; News
                </div>
              ) : !loading && totalCount === 0 ? (
                <div className="py-10 text-center text-gray-400 text-sm">
                  No results found for &quot;{query}&quot;
                </div>
              ) : (
                <>
                  {showAnime && data.anime.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-400 px-2 mb-2">
                        <Film size={13} className="text-[#ff4dd2]" /> Anime
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {data.anime.slice(0, activeTab === 'anime' ? 12 : 4).map((item) => (
                          <button
                            key={`a-${item.id}`}
                            onClick={() => navigateTo(item.href)}
                            className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 text-left transition-colors"
                          >
                            <img src={item.poster} alt={item.title} className="w-10 h-14 rounded-lg object-cover shrink-0 bg-black/40" />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-white truncate">{item.title}</p>
                              <p className="text-xs text-gray-400 flex items-center gap-2">
                                <span>{item.format}</span>
                                {item.score && (
                                  <span className="text-amber-400 flex items-center gap-0.5">
                                    <Star size={10} className="fill-amber-400" /> {Number(item.score).toFixed(1)}
                                  </span>
                                )}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {showManga && data.manga.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-400 px-2 mb-2">
                        <BookOpen size={13} className="text-sky-400" /> Manga, Manhwa &amp; Novels
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {data.manga.slice(0, activeTab === 'manga' ? 12 : 4).map((item) => (
                          <button
                            key={`m-${item.id}`}
                            onClick={() => navigateTo(item.href)}
                            className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 text-left transition-colors"
                          >
                            <img src={item.poster} alt={item.title} className="w-10 h-14 rounded-lg object-cover shrink-0 bg-black/40" />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-white truncate">{item.title}</p>
                              <p className="text-xs text-sky-400">{item.format}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {showChars && data.characters.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-400 px-2 mb-2">
                        <User size={13} className="text-emerald-400" /> Characters
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {data.characters.slice(0, activeTab === 'characters' ? 8 : 4).map((c) => (
                          <button
                            key={`c-${c.id}`}
                            onClick={() => navigateTo(c.href)}
                            className="flex items-center gap-2 p-2 rounded-xl hover:bg-white/5 text-left transition-colors"
                          >
                            <img src={c.image} alt={c.name} className="w-9 h-9 rounded-full object-cover shrink-0 bg-black/40" />
                            <p className="text-xs font-semibold text-white truncate">{c.name}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {showNews && data.news.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-400 px-2 mb-2">
                        <Newspaper size={13} className="text-amber-400" /> News &amp; Articles
                      </div>
                      <div className="space-y-1">
                        {data.news.slice(0, activeTab === 'news' ? 6 : 3).map((n) => (
                          <button
                            key={`n-${n.id}`}
                            onClick={() => navigateTo(n.href)}
                            className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 text-left transition-colors"
                          >
                            <img src={n.image} alt={n.title} className="w-14 h-9 rounded object-cover shrink-0 bg-black/40" />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-white line-clamp-1">{n.title}</p>
                              <p className="text-[11px] text-gray-400">{n.date}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {query.trim() && (
              <div className="border-t border-white/10 px-4 py-2.5 flex items-center justify-between text-xs text-gray-400">
                <span>Press Enter for full search page</span>
                <button
                  onClick={() => navigateTo(`/search?q=${encodeURIComponent(query.trim())}`)}
                  className="inline-flex items-center gap-1 text-[#ff4dd2] font-semibold hover:underline"
                >
                  View all results <ArrowRight size={13} />
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
