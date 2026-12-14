export const revalidate = 1800;
import { Metadata } from 'next';
import ReadCategoryPage, { ReadCategoryConfig } from '@/components/ReadCategoryPage';

export const metadata: Metadata = {
  title: 'Light Novels | Anime Nation India',
  description: 'Explore Japanese & Korean Light Novels, Isekai source material, and Fantasy epics on Anime Nation India.',
};

const NOVELS_CONFIG: ReadCategoryConfig = {
  key: 'novel',
  basePath: '/novels',
  title: 'Light Novels',
  subtitle: 'Original Source Literature',
  flag: '📖',
  badge: 'LIGHT NOVELS',
  badgeColor: 'text-[#ff4dd2]',
  description: 'Explore the original Light Novels behind your favorite anime adaptations — Isekai, Mystery, Romance, and Sci-Fi.',
  placeholder: 'Search Light Novels (e.g. Mushoku Tensei, Classroom of the Elite, Overlord, Re:Zero)...',
  trending: ['Mushoku Tensei', 'Classroom of the Elite', 'Re:Zero', 'Overlord', 'That Time I Got Reincarnated as a Slime', '86 EIGHTY-SIX'],
};

export default async function NovelsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; genre?: string; sort?: string; status?: string; year?: string; page?: string }>;
}) {
  const resolved = await searchParams;
  return <ReadCategoryPage config={NOVELS_CONFIG} searchParams={resolved} />;
}
