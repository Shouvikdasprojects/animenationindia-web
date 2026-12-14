import MediumGenresPage from '@/components/MediumGenresPage';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Chinese Manhua Genres | Anime Nation India',
};

export default function ManhuaGenresPage() {
  return <MediumGenresPage medium="manhua" title="Chinese Manhua" basePath="/manhua" accentClass="text-amber-400" />;
}
