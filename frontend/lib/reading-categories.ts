import type { ReadCategoryConfig } from '@/components/ReadCategoryPage';

export const ANIWAVES_CATEGORY_TABS = [
  { key: 'latest', label: 'Latest' },
  { key: 'airing', label: 'Airing now' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'popular', label: 'Popular' },
  { key: 'trending', label: 'Trending' },
  { key: 'top-rated', label: 'Top rated' },
  { key: 'completed', label: 'Completed' },
  { key: 'favourites', label: 'Favourites' },
] as const;

export const ANIWAVES_CATEGORY_SET = new Set<string>(
  ANIWAVES_CATEGORY_TABS.map((t) => t.key)
);

export function isReadingCategorySlug(slug: string): boolean {
  return ANIWAVES_CATEGORY_SET.has(slug.toLowerCase());
}

export const READ_CATEGORY_CONFIGS: Record<'manga' | 'manhwa' | 'manhua' | 'novel' | 'webnovel', ReadCategoryConfig> = {
  manga: {
    key: 'manga',
    basePath: '/manga',
    title: 'Japanese Manga',
    subtitle: 'Shonen Jump, Seinen & Classic Tankobon',
    flag: 'JP',
    badge: 'Manga Vault',
    badgeColor: 'text-sky-400 bg-sky-500/15 border-sky-500/30',
    description: 'Explore officially licensed Japanese manga series, character archives, and anime adaptations.',
    placeholder: 'Search Japanese Manga (e.g. Chainsaw Man, Berserk, One Piece)...',
    trending: ['Chainsaw Man', 'Berserk', 'Vagabond', 'One Piece', 'Jujutsu Kaisen', 'Blue Lock'],
  },
  manhwa: {
    key: 'manhwa',
    basePath: '/manhwa',
    title: 'Korean Manhwa',
    subtitle: 'Full-Color Webtoons, Hunter Gates & Murim',
    flag: 'KR',
    badge: 'Manhwa Vault',
    badgeColor: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
    description: 'Dive into Korean Webtoons, Hunter-system action, Murim epics, and official reading platforms.',
    placeholder: 'Search Korean Manhwa (e.g. Solo Leveling, Lookism, Omniscient Reader)...',
    trending: ['Solo Leveling', 'Omniscient Reader', 'Lookism', 'Tower of God', 'Bastard', 'Wind Breaker'],
  },
  manhua: {
    key: 'manhua',
    basePath: '/manhua',
    title: 'Chinese Manhua',
    subtitle: 'Cultivation, Martial Arts & Donghua Origins',
    flag: 'CN',
    badge: 'Manhua Vault',
    badgeColor: 'text-amber-400 bg-amber-500/15 border-amber-500/30',
    description: 'Discover Chinese cultivation, martial arts, xianxia, and fantasy manhua series.',
    placeholder: 'Search Chinese Manhua (e.g. Tales of Demons and Gods, Martial Peak)...',
    trending: ['Tales of Demons and Gods', 'Martial Peak', 'Soul Land', 'Battle Through the Heavens'],
  },
  novel: {
    key: 'novel',
    basePath: '/novels',
    title: 'Light Novels',
    subtitle: 'Original Source Novels & Isekai Epics',
    flag: 'LN',
    badge: 'Novel Vault',
    badgeColor: 'text-purple-400 bg-purple-500/15 border-purple-500/30',
    description: 'Explore the original Japanese, Korean, and Chinese light novels behind major anime hits.',
    placeholder: 'Search Light Novels (e.g. Mushoku Tensei, Overlord, Re:Zero)...',
    trending: ['Mushoku Tensei', 'Overlord', 'Re:Zero', 'Classroom of the Elite', 'That Time I Got Reincarnated as a Slime'],
  },
  webnovel: {
    key: 'webnovel',
    basePath: '/webnovels',
    title: 'Web Novels',
    subtitle: 'Original Korean, Japanese & Chinese Web Fiction',
    flag: 'WN',
    badge: 'Web Novel Vault',
    badgeColor: 'text-fuchsia-400 bg-fuchsia-500/15 border-fuchsia-500/30',
    description: 'Discover hit web novels and serialized fantasy fiction behind major manhwa and anime adaptations.',
    placeholder: 'Search Web Novels (e.g. Solo Leveling, Omniscient Reader, Shadow Slave)...',
    trending: ['Omniscient Reader', 'Solo Leveling', 'Lord of the Mysteries', 'The Beginning After the End', 'Reverend Insanity'],
  },
};
