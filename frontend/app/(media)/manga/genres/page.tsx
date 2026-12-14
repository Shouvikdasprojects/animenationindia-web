import MediumGenresPage from '@/components/MediumGenresPage';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Japanese Manga Genres | Anime Nation India',
};

export default function MangaGenresPage() {
  return <MediumGenresPage medium="manga" title="Japanese Manga" basePath="/manga" accentClass="text-sky-400" />;
}
