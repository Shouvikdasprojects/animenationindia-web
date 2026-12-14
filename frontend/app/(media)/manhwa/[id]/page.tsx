export const revalidate = 86400;
import { Metadata } from 'next';
import ReadDetailsContainer from '@/components/ReadDetailsContainer';
import ReadCategoryPage from '@/components/ReadCategoryPage';
import { getMangaFullDetails } from '@/lib/api';
import { isReadingCategorySlug, READ_CATEGORY_CONFIGS, ANIWAVES_CATEGORY_TABS } from '@/lib/reading-categories';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  if (isReadingCategorySlug(id)) {
    const tab = ANIWAVES_CATEGORY_TABS.find((t) => t.key === id.toLowerCase());
    return {
      title: `${tab?.label || 'Catalogue'} Manhwa | Anime Nation India`,
      description: 'Browse Korean Manhwa and Webtoons by category and genre on Anime Nation India.',
    };
  }
  try {
    const manga = await getMangaFullDetails(id);
    const title = manga?.title_english || manga?.title?.english || manga?.title?.romaji || 'Korean Manhwa';
    return {
      title: `${title} - Manhwa Details | Anime Nation India`,
      description: String(manga?.synopsis || 'Explore Korean manhwa details and official publishers on Anime Nation India.').replace(/<[^>]*>/g, '').slice(0, 160),
    };
  } catch {
    return { title: 'Korean Manhwa Details | Anime Nation India' };
  }
}

export default async function ManhwaDetailOrCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { id } = await params;
  if (isReadingCategorySlug(id)) {
    const sp = await searchParams;
    return <ReadCategoryPage config={READ_CATEGORY_CONFIGS.manhwa} searchParams={{ ...sp, cat: id.toLowerCase() }} />;
  }
  return <ReadDetailsContainer id={id} categoryHint="manhwa" />;
}
