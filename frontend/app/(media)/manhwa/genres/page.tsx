import MediumGenresPage from '@/components/MediumGenresPage';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Korean Manhwa Genres | Anime Nation India',
};

export default function ManhwaGenresPage() {
  return <MediumGenresPage medium="manhwa" title="Korean Manhwa" basePath="/manhwa" accentClass="text-emerald-400" />;
}
