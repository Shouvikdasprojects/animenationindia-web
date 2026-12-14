export const revalidate = 1800;
import { Metadata } from 'next';
import ReadCategoryPage, { ReadCategoryConfig } from '@/components/ReadCategoryPage';

export const metadata: Metadata = {
  title: 'Chinese Manhua | Anime Nation India',
  description: 'Explore Chinese Manhua — Cultivation, Xianxia, Wuxia, and Fantasy Martial Arts on Anime Nation India.',
};

const MANHUA_CONFIG: ReadCategoryConfig = {
  key: 'manhua',
  basePath: '/manhua',
  title: 'Chinese Manhua',
  subtitle: 'Cultivation & Xianxia Epics',
  flag: '🇨🇳',
  badge: 'CHINESE MANHUA',
  badgeColor: 'text-amber-400',
  description: 'Discover Cultivation, Xianxia, Wuxia, and action-packed Chinese full-color manhua series.',
  placeholder: 'Search Chinese Manhua (e.g. Tales of Demons and Gods, Martial Peak, Magic Emperor)...',
  trending: ['Martial Peak', 'Tales of Demons and Gods', 'Magic Emperor', 'Battle Through the Heavens', 'Apotheosis', 'Soul Land'],
};

export default async function ManhuaPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; genre?: string; sort?: string; status?: string; year?: string; page?: string }>;
}) {
  const resolved = await searchParams;
  return <ReadCategoryPage config={MANHUA_CONFIG} searchParams={resolved} />;
}
