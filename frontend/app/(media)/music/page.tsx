'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/auth-client';
import { getUserMusicPlaylists } from '@/app/actions/music';
import { DEFAULT_MUSIC_PLAYLISTS, type MusicPlaylistData } from '@/lib/music-shared';
import MusicVaultExplorer from '@/components/MusicVaultExplorer';

export default function MusicVaultPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [playlists, setPlaylists] = useState<MusicPlaylistData[]>(DEFAULT_MUSIC_PLAYLISTS);

  useEffect(() => {
    let active = true;
    getUserMusicPlaylists()
      .then((res) => {
        if (active && Array.isArray(res?.playlists)) {
          setPlaylists(res.playlists);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [session?.user?.id]);

  return (
    <main className="min-h-screen bg-[#050716] pt-28 pb-20 px-4 sm:px-6 max-w-7xl mx-auto">
      <MusicVaultExplorer
        playlists={playlists}
        onPlaylistsUpdate={setPlaylists}
        onBackToWatchlist={() => router.push('/my-list')}
        isAuthenticated={Boolean(session?.user?.id)}
      />
    </main>
  );
}
