 
export const revalidate = 86400; // 24-hour Edge CDN cache
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { getPersonDetailsJikan } from '@/lib/api';
import { sanitizeDescription } from '@/lib/sanitize';
import Link from 'next/link';
import { Heart, Mic, Briefcase, Globe } from 'lucide-react';
import ReadMoreText from '@/components/ReadMoreText';
import type { Metadata } from 'next';

const getCachedPersonDetails = cache(async (id: string) => {
  return getPersonDetailsJikan(id);
});

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  try {
    const person = await getCachedPersonDetails(id);
    if (!person) throw new Error("Person not found");
    
    const name =
      (typeof person.name === 'string'
        ? person.name
        : person.name?.full || person.name?.native) || 'Staff Member';
    const rawAbout = person.about || person.description || `Learn more about ${name}'s voice acting roles, anime staff positions, and biography.`;
    const cleanDesc = sanitizeDescription(rawAbout).replace(/\s+/g, ' ').slice(0, 160);
    const image =
      (typeof person.image === 'string' ? person.image : person.image?.large) ||
      person.images?.jpg?.image_url ||
      '/ani-logo.png';
    
    return {
      title: `${name} - Voice Actor & Staff Profile | Anime Nation India`,
      description: cleanDesc,
      openGraph: {
        title: `${name} - Voice Actor & Staff Profile | Anime Nation India`,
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
      title: 'Voice Actor & Staff Profile - Anime Nation India',
      description: 'Explore popular voice actors (seiyuu), anime staff members, and biographies.',
    };
  }
}

export default async function PersonDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const person = await getCachedPersonDetails(id);

  if (!person) {
    return (
      <div className="container mx-auto px-4 py-36 text-center text-[#a0a0a0] min-h-[70vh] flex flex-col items-center justify-center">
        <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-3">Staff Member Not Found</h1>
        <p className="text-gray-400 text-sm mb-6 max-w-md">The requested voice actor or staff details could not be retrieved. They might not exist in the database yet.</p>
        <div className="flex items-center gap-4">
          <Link href="/staff" className="bg-[#ff4dd2] hover:bg-[#e03cb7] text-black font-bold px-5 py-2.5 rounded-xl text-sm transition-all shadow-lg shadow-[#ff4dd2]/20">
            Browse Top Staff
          </Link>
          <Link href="/" className="bg-white/10 hover:bg-white/15 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-all border border-white/10">
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  const name =
    (typeof person.name === 'string'
      ? person.name
      : person.name?.full || person.name?.native) || 'Staff Member';

  if (/^\d+$/.test(id)) {
    const base = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const targetSlug = person.slug || (base ? `${base}-${id}` : '');
    if (targetSlug && targetSlug !== id) {
      redirect(`/staff/${targetSlug}`);
    }
  }
  const image =
    (typeof person.image === 'string' ? person.image : person.image?.large) ||
    person.images?.jpg?.image_url ||
    person.images?.webp?.image_url ||
    '/placeholder-poster.png';
  const about = sanitizeDescription(person.about || person.description || "No biography available.");
  const rawFav = Number(person.favorites ?? person.favourites ?? 0);
  const likes = rawFav > 1000 ? `${(rawFav / 1000).toFixed(1)}k+` : rawFav;

  const animeStaff = person.anime || [];
  const voiceRoles = person.voices || [];

  return (
    <main className="min-h-screen bg-[#121114] text-[#f3ede3] pt-24 lg:pt-28 pb-20">
      {/* Flush-Left Aniwaves Breadcrumb */}
      <nav aria-label="Breadcrumb" className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-2 pb-5 flex items-center gap-2 text-xs font-medium text-[#a8a096]">
        <Link href="/home" className="hover:text-[#f3ede3] transition-colors">Home</Link>
        <span>/</span>
        <Link href="/staff" className="hover:text-[#f3ede3] transition-colors">Staff</Link>
        <span>/</span>
        <span className="text-[#f3ede3] truncate max-w-[260px]">{name}</span>
      </nav>

      <div className="container mx-auto px-4 sm:px-8 w-full max-w-[1440px]">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-10">
          
          {/* Left Column - Profile Image & Quick Info */}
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
              {person.name?.native && (
                <div className="flex justify-between items-center text-sm border-t border-white/5 pt-3">
                  <span className="text-gray-400">Native Name</span>
                  <span className="text-gray-300 font-semibold">{person.name.native}</span>
                </div>
              )}
              {Array.isArray(person.details?.primaryOccupations) && person.details.primaryOccupations.length > 0 && (
                <div className="flex justify-between items-start gap-3 text-sm border-t border-white/5 pt-3">
                  <span className="text-gray-400 shrink-0">Occupations</span>
                  <span className="text-gray-300 font-semibold text-right">{person.details.primaryOccupations.join(', ')}</span>
                </div>
              )}
              {person.details?.homeTown && (
                <div className="flex justify-between items-center text-sm border-t border-white/5 pt-3">
                  <span className="text-gray-400">Hometown</span>
                  <span className="text-gray-300 font-semibold text-right">{person.details.homeTown}</span>
                </div>
              )}
              {Array.isArray(person.details?.yearsActive) && person.details.yearsActive.length > 0 && (
                <div className="flex justify-between items-center text-sm border-t border-white/5 pt-3">
                  <span className="text-gray-400">Years Active</span>
                  <span className="text-gray-300 font-semibold">
                    {person.details.yearsActive.length === 1 ? `${person.details.yearsActive[0]}–Present` : person.details.yearsActive.join('–')}
                  </span>
                </div>
              )}
              {person.given_name && (
                <div className="flex justify-between items-center text-sm border-t border-white/5 pt-3">
                  <span className="text-gray-400">Given Name</span>
                  <span className="text-gray-300 font-semibold">{person.given_name}</span>
                </div>
              )}
              {person.family_name && (
                <div className="flex justify-between items-center text-sm border-t border-white/5 pt-3">
                  <span className="text-gray-400">Family Name</span>
                  <span className="text-gray-300 font-semibold">{person.family_name}</span>
                </div>
              )}
              {person.birthday && (
                <div className="flex justify-between items-center text-sm border-t border-white/5 pt-3">
                  <span className="text-gray-400">Birthday</span>
                  <span className="text-gray-300 font-semibold">{new Date(person.birthday).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                </div>
              )}
              {person.website_url && (
                <div className="flex justify-between items-center text-sm border-t border-white/5 pt-3">
                  <span className="text-gray-400">Website</span>
                  <a href={person.website_url} target="_blank" rel="noopener noreferrer" className="text-[#ff4dd2] hover:underline text-xs flex items-center gap-1 font-semibold">
                    <Globe size={12} /> Link
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Details */}
          <div className="flex-1 flex flex-col gap-8 min-w-0">
            <div>
              <span className="text-[11px] font-black uppercase tracking-[0.16em] text-[#d9a93f]">
                CREATOR &amp; STAFF PROFILE
              </span>
              <h1 className="font-editorial text-3xl lg:text-5xl font-black text-[#f3ede3] mt-1 mb-4">{name}</h1>
              <div className="bg-[#19171b] border border-[#f3e9d6]/12 p-5 sm:p-6 rounded-[8px]">
                <ReadMoreText text={about} />
              </div>
            </div>

            {/* Voice Roles */}
            {voiceRoles.length > 0 && (
              <div>
                <h3 className="font-editorial text-xl font-black text-[#f3ede3] mb-4 flex items-center gap-2">
                  <Mic size={18} className="text-[#d9a93f]" /> Voice Acting Roles ({voiceRoles.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {voiceRoles.slice(0, 12).map((item: any, idx: number) => (
                    <div key={idx} className="bg-[#19171b] border border-[#f3e9d6]/10 p-3 rounded-[6px] flex items-center justify-between hover:border-[#d9a93f]/50 transition-all group">
                      <Link href={`/characters/${item.character.mal_id}`} className="flex items-center gap-3">
                        <div className="relative w-12 h-12 rounded-full overflow-hidden shrink-0 border border-[#f3e9d6]/15 bg-[#211e23]">
                          <img src={item.character.images?.jpg?.image_url || '/placeholder-poster.png'} alt={item.character.name} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-[#f3ede3] group-hover:text-[#d9a93f] line-clamp-1">{item.character.name}</span>
                          <span className="text-[10px] text-[#a8a096] uppercase font-semibold">{item.role} Role</span>
                        </div>
                      </Link>
                      
                      {item.anime && (
                        <Link href={`/series/anime/${item.anime.mal_id}`} className="text-right text-[10px] text-[#a8a096] hover:text-[#f3ede3] line-clamp-1 max-w-[120px]">
                          {item.anime.title}
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Anime Staff Positions */}
            {animeStaff.length > 0 && (
              <div>
                <h3 className="font-editorial text-xl font-black text-[#f3ede3] mb-4 flex items-center gap-2">
                  <Briefcase size={18} className="text-[#d9a93f]" /> Staff &amp; Creator Works ({animeStaff.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {animeStaff.slice(0, 14).map((item: any, idx: number) => {
                    const fmt = String(item.anime?.format || '').toUpperCase();
                    const slugOrId = item.anime?.slug || item.anime?.mal_id || item.anime?.id;
                    const href =
                      fmt === 'NOVEL' || fmt === 'LIGHT_NOVEL' || fmt === 'LIGHT NOVEL'
                        ? `/novels/${slugOrId}`
                        : fmt === 'MANGA' || fmt === 'ONE_SHOT'
                        ? `/manga/${slugOrId}`
                        : fmt === 'MANHWA'
                        ? `/manhwa/${slugOrId}`
                        : fmt === 'MANHUA'
                        ? `/manhua/${slugOrId}`
                        : `/series/anime/${slugOrId}`;
                    const imgUrl = item.anime?.images?.jpg?.image_url;
                    return (
                      <Link key={idx} href={href} className="bg-[#19171b] border border-[#f3e9d6]/10 p-3 rounded-[6px] flex items-center gap-3 hover:border-[#d9a93f]/50 hover:bg-[#211e23] transition-all group">
                        <div className="relative w-12 h-16 rounded-[4px] overflow-hidden shrink-0 bg-[#211e23] border border-[#f3e9d6]/10 flex flex-col items-center justify-center text-center">
                          {imgUrl ? (
                            <img src={imgUrl} alt={item.anime.title} loading="lazy" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform" />
                          ) : (
                            <>
                              <span className="text-[9px] font-black text-[#d9a93f] tracking-wider">{fmt || 'WORK'}</span>
                              {item.anime?.year && <span className="text-[9px] text-[#a8a096] font-bold mt-0.5">{item.anime.year}</span>}
                            </>
                          )}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs font-bold text-[#f3ede3] group-hover:text-[#d9a93f] line-clamp-1">{item.anime.title}</span>
                          <span className="text-[10px] text-[#a8a096] font-semibold line-clamp-1">
                            {item.position}{item.anime?.year ? ` · ${item.anime.year}` : ''}
                          </span>
                        </div>
                      </Link>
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
