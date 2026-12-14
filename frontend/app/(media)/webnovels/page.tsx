import { Metadata } from 'next';
import ReadCategoryPage from '@/components/ReadCategoryPage';
import { READ_CATEGORY_CONFIGS } from '@/lib/reading-categories';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'Web Novels | Anime Nation India',
  description: 'Discover Korean, Japanese, and Chinese web novels behind major manhwa and anime hits on Anime Nation India.',
};

export default async function WebNovelsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  return <ReadCategoryPage config={READ_CATEGORY_CONFIGS.webnovel} searchParams={sp} />;
}
