 
export const revalidate = 86400; // 24-hour Edge CDN cache
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { getCharacterDetailsJikan } from '@/lib/api';
import { sanitizeDescription } from '@/lib/sanitize';
import Link from 'next/link';
import { Heart, Mic, Tv } from 'lucide-react';
import ReadMoreText from '@/components/ReadMoreText';
import type { Metadata } from 'next';

const getCachedCharacterDetails = cache(async (id: string) => {
  return getCharacterDetailsJikan(id);
});

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  try {
    const character = await getCachedCharacterDetails(id);
    if (!character) throw new Error("Character not found");
    
    const rawName = character.name;
    const name =
      typeof rawName === 'string'
        ? rawName
        : rawName?.full || rawName?.native || 'Anime Character';
    const rawAbout = character.about || character.description || `Learn more about ${name}'s voice actors, anime appearances, and profile.`;
    const cleanDesc = sanitizeDescription(rawAbout).replace(/\s+/g, ' ').slice(0, 160);
    const image = character.images?.jpg?.image_url || character.image || '/ani-logo.png';
    
    return {
      title: `${name} - Character Profile | Anime Nation India`,
      description: cleanDesc,
      openGraph: {
        title: `${name} - Character Details | Anime Nation India`,
        description: cleanDesc,
        images: [{ url: image, alt: name }],
        type: 'profile',
      },
      twitter: {
        card: 'summary_large_image',
        title: `${name} - Anime Nation India`,
        description: cleanDesc,
        images: [image],
      },
    };
  } catch {
    return {
      title: 'Anime Character Profile - Anime Nation India',
      description: 'Explore popular anime character details, voice actors, and appearances.',
    };
  }
}

export default async function CharacterDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const character = await getCachedCharacterDetails(id);

  if (!character) {
    return (
      <div className="container mx-auto px-4 py-36 text-center text-[#a0a0a0] min-h-[70vh] flex flex-col items-center justify-center">
        <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-3">Character Not Found</h1>
        <p className="text-gray-400 text-sm mb-6 max-w-md">The requested character details could not be retrieved. They might not exist in the database yet.</p>
        <div className="flex items-center gap-4">
          <Link href="/characters" className="bg-[#ff4dd2] hover:bg-[#e03cb7] text-black font-bold px-5 py-2.5 rounded-xl text-sm transition-all shadow-lg shadow-[#ff4dd2]/20">
            Browse Top Characters
          </Link>
          <Link href="/" className="bg-white/10 hover:bg-white/15 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-all border border-white/10">
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  const rawName = character.name;
  const name =
    typeof rawName === 'string'
      ? rawName
      : rawName?.full || rawName?.native || 'Anime Character';

  if (/^\d+$/.test(id)) {
    const base = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const targetSlug = character.slug || (base ? `${base}-${id}` : '');
    if (targetSlug && targetSlug !== id) {
      redirect(`/characters/${targetSlug}`);
    }
  }
  const image = character.images?.jpg?.image_url || character.images?.webp?.image_url || character.image || '/placeholder-poster.png';
  const about = sanitizeDescription(character.about || character.description || "No details available.");
  const likes = (character.favorites || character.favourites || 0) > 1000
    ? `${((character.favorites || character.favourites) / 1000).toFixed(1)}k+`
    : (character.favorites || character.favourites || 0);

  const nicknames = character.nicknames || [];
  const animeography = character.anime || [];
  const voices = character.voices || [];

  return (
    <main className="min-h-screen bg-[#121114] text-[#f3ede3] pt-24 lg:pt-28 pb-20">
      {/* Flush-Left Aniwaves Breadcrumb */}
      <nav aria-label="Breadcrumb" className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-2 pb-5 flex items-center gap-2 text-xs font-medium text-[#a8a096]">
        <Link href="/home" className="hover:text-[#f3ede3] transition-colors">Home</Link>
        <span>/</span>
        <Link href="/characters" className="hover:text-[#f3ede3] transition-colors">Characters</Link>
        <span>/</span>
        <span className="text-[#f3ede3] truncate max-w-[260px]">{name}</span>
      </nav>

      <div className="container mx-auto px-4 sm:px-8 w-full max-w-[1440px]">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-10">
          {/* Left Column - Profile */}
          <div className="w-full lg:w-[260px] shrink-0">
            <div className="relative w-full aspect-[3/4] rounded-[6px] overflow-hidden border border-[#f3e9d6]/12 shadow-[0_20px_50px_rgba(0,0,0,0.7)] bg-[#19171b] group">
              {image && (
                <img src={image} alt={name} loading="lazy" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
            </div>
            
            <div className="mt-5 flex flex-col gap-3 bg-[#19171b] border border-[#f3e9d6]/12 p-4 rounded-[8px]">
              <div className="flex justify-between items-center text-xs">
                <span className="text-[#a8a096]">Favorites</span>
                <span className="text-[#d9a93f] font-bold flex items-center gap-1">
                  <Heart size={13} className="fill-[#e8402a] text-[#e8402a]" /> {likes}
                </span>
              </div>
              {character.name_kanji && (
                <div className="flex justify-between items-center text-xs border-t border-[#f3e9d6]/10 pt-2.5">
                  <span className="text-[#a8a096]">Japanese Name</span>
                  <span className="text-[#f3ede3] font-semibold">{character.name_kanji}</span>
                </div>
              )}
              {character.details?.gender && (
                <div className="flex justify-between items-center text-xs border-t border-[#f3e9d6]/10 pt-2.5">
                  <span className="text-[#a8a096]">Gender</span>
                  <span className="text-[#f3ede3] font-semibold">{character.details.gender}</span>
                </div>
              )}
              {character.details?.age && (
                <div className="flex justify-between items-center text-xs border-t border-[#f3e9d6]/10 pt-2.5">
                  <span className="text-[#a8a096]">Age</span>
                  <span className="text-[#f3ede3] font-semibold">{character.details.age}</span>
                </div>
              )}
              {nicknames.length > 0 && (
                <div className="flex flex-col gap-1 text-xs border-t border-[#f3e9d6]/10 pt-2.5">
                  <span className="text-[#a8a096]">Nicknames</span>
                  <span className="text-[#d9d1c5] leading-relaxed">{nicknames.join(', ')}</span>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Details */}
          <div className="flex-1 flex flex-col gap-8 min-w-0">
            <div>
              <span className="text-[11px] font-black uppercase tracking-[0.16em] text-[#d9a93f]">
                CHARACTER PROFILE
              </span>
              <h1 className="font-editorial text-3xl lg:text-5xl font-black text-[#f3ede3] mt-1 mb-4">{name}</h1>
              <div className="bg-[#19171b] border border-[#f3e9d6]/12 p-5 sm:p-6 rounded-[8px] text-[#d9d1c5] text-sm leading-relaxed">
                <ReadMoreText text={about} />
              </div>
            </div>

            {/* Appearances */}
            {animeography.length > 0 && (
              <div>
                <h3 className="font-editorial text-xl font-black text-[#f3ede3] mb-4 flex items-center gap-2">
                  <Tv size={18} className="text-[#d9a93f]" /> Appearances ({animeography.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {animeography.slice(0, 14).map((item: any, idx: number) => {
                    const fmt = String(item.anime?.format || '').toUpperCase();
                    const slugOrId = item.anime?.slug || item.anime?.mal_id || item.anime?.id;
                    const href = !slugOrId
                      ? '#'
                      : fmt === 'NOVEL' || fmt === 'LIGHT_NOVEL' || fmt === 'LIGHT NOVEL'
                      ? `/novels/${slugOrId}`
                      : fmt === 'MANGA' || fmt === 'ONE_SHOT'
                      ? `/manga/${slugOrId}`
                      : fmt === 'MANHWA'
                      ? `/manhwa/${slugOrId}`
                      : fmt === 'MANHUA'
                      ? `/manhua/${slugOrId}`
                      : `/series/anime/${slugOrId}`;
                    return (
                      <Link 
                        key={idx} 
                        href={href} 
                        className="bg-[#19171b] border border-[#f3e9d6]/10 p-3 rounded-[6px] flex items-center gap-3 hover:border-[#d9a93f]/50 hover:bg-[#211e23] transition-all group"
                      >
                        <div className="relative w-12 h-16 rounded-[4px] overflow-hidden shrink-0 bg-[#211e23]">
                          <img src={item.anime?.images?.jpg?.image_url || '/placeholder-poster.png'} alt={item.anime?.title || ''} loading="lazy" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform" />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs font-bold text-[#f3ede3] group-hover:text-[#d9a93f] line-clamp-1 transition-colors">{item.anime?.title || 'Unknown Title'}</span>
                          <span className="text-[10px] text-[#a8a096] uppercase font-semibold mt-0.5">
                            {item.role || 'Main'} Role{fmt ? ` · ${fmt}` : ''}{item.anime?.year ? ` · ${item.anime.year}` : ''}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Voice Actors */}
            {voices.length > 0 && (
              <div>
                <h3 className="font-editorial text-xl font-black text-[#f3ede3] mb-4 flex items-center gap-2">
                  <Mic size={18} className="text-[#d9a93f]" /> Voice Actors ({voices.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {voices.slice(0, 10).map((v: any, idx: number) => {
                    const personId = v.person?.mal_id || v.person?.id;
                    const vaName = v.person?.name || 'Staff';
                    const vaBase = String(vaName).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
                    const vaSlug = v.person?.slug || (vaBase && personId ? `${vaBase}-${personId}` : personId);
                    const vaLink = vaSlug ? `/staff/${vaSlug}` : null;
                    
                    const innerContent = (
                      <>
                        <div className="relative w-12 h-12 rounded-full overflow-hidden shrink-0 border border-[#f3e9d6]/15 bg-[#211e23]">
                          <img src={v.person?.images?.jpg?.image_url || '/placeholder.png'} alt={v.person?.name || ''} loading="lazy" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform" />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs font-bold text-[#f3ede3] group-hover:text-[#d9a93f] transition-colors line-clamp-1">{v.person?.name || 'Unknown VA'}</span>
                          <span className="text-[10px] text-[#d9a93f] uppercase font-semibold">{v.language || 'Japanese'}</span>
                        </div>
                      </>
                    );

                    return vaLink ? (
                      <Link key={idx} href={vaLink} className="bg-[#19171b] border border-[#f3e9d6]/10 p-3 rounded-[6px] flex items-center gap-3 hover:border-[#d9a93f]/50 hover:bg-[#211e23] transition-all group cursor-pointer">
                        {innerContent}
                      </Link>
                    ) : (
                      <div key={idx} className="bg-[#19171b] border border-[#f3e9d6]/10 p-3 rounded-[6px] flex items-center gap-3">
                        {innerContent}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
