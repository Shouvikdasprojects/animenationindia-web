'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Grid3X3, List, Mic2 } from 'lucide-react';

interface AnimeCharactersCastProps {
  characters: any[];
}

function toNameIdSlug(
  name: string,
  id: string | number | undefined | null,
  existingSlug?: string
): string | null {
  if (existingSlug && typeof existingSlug === 'string' && existingSlug.trim()) {
    return existingSlug.trim();
  }
  if (!id) return null;
  const base = String(name || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base ? `${base}-${id}` : String(id);
}

function pickImageUrl(img: any): string | null {
  if (typeof img === 'string' && img.trim().startsWith('http')) return img.trim();
  if (img && typeof img === 'object') {
    const candidates = [
      img.large,
      img.medium,
      img.extraLarge,
      img.jpg?.image_url,
      img.webp?.image_url,
      img.image_url,
    ];
    for (const c of candidates) {
      if (typeof c === 'string' && c.trim().startsWith('http')) return c.trim();
    }
  }
  return null;
}

export default function AnimeCharactersCast({ characters }: AnimeCharactersCastProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'pair'>('pair');
  const [showAll, setShowAll] = useState(false);

  if (!characters || characters.length === 0) return null;

  const displayed = showAll ? characters : characters.slice(0, 12);

  const getCharDetails = (char: any) => {
    const node = char.node || char.character || char;

    const charId =
      char.characterId ||
      node?.characterId ||
      node?.id ||
      node?.mal_id ||
      char.id ||
      char.malId ||
      null;

    const charName =
      node?.name?.full ||
      node?.name?.native ||
      node?.name?.romaji ||
      (typeof node?.name === 'string' ? node.name : null) ||
      'Unknown';

    const charImage =
      pickImageUrl(char.image) ||
      pickImageUrl(node?.image) ||
      pickImageUrl(node?.images) ||
      null;

    const rawRole =
      char.role ||
      (Array.isArray(char.animeAppearances) ? char.animeAppearances[0]?.role : null) ||
      'SUPPORTING';
    const role = String(rawRole).toUpperCase();

    const charSlug = toNameIdSlug(charName, charId, char.slug || node?.slug);
    const charHref = charSlug ? `/characters/${charSlug}` : null;

    const rawVAs = Array.isArray(char.voiceActors)
      ? char.voiceActors
      : Array.isArray(char.voice_actors)
      ? char.voice_actors
      : [];
    const seiyuu =
      rawVAs.find((va: any) => String(va?.language || '').toUpperCase() === 'JAPANESE') ||
      rawVAs[0] ||
      char.primaryVoiceActor ||
      null;

    const vaPerson = seiyuu?.person || seiyuu;
    const vaId =
      seiyuu?.actorId ||
      seiyuu?.id ||
      seiyuu?.malId ||
      vaPerson?.mal_id ||
      vaPerson?.id ||
      null;

    const vaName =
      seiyuu?.name?.full ||
      seiyuu?.name?.native ||
      (typeof vaPerson?.name === 'string' ? vaPerson.name : null) ||
      null;

    const vaImage =
      pickImageUrl(seiyuu?.image) ||
      pickImageUrl(vaPerson?.image) ||
      pickImageUrl(vaPerson?.images) ||
      null;

    const vaLanguage = seiyuu?.language || 'Japanese';
    const vaSlug = vaName ? toNameIdSlug(vaName, vaId, seiyuu?.slug) : null;
    const vaHref = vaSlug ? `/staff/${vaSlug}` : null;

    return {
      charName,
      charImage,
      charHref,
      role,
      vaName,
      vaImage,
      vaLanguage,
      vaHref,
    };
  };

  return (
    <section className="pt-2">
      {/* Aniwaves Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 mb-5 border-b border-[#f3e9d6]/10">
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-center pr-3 border-r-2 border-[#e8402a] leading-none">
            <span className="text-[10px] font-black tracking-[0.14em] text-[#d9a93f]">
              CAST
            </span>
          </div>
          <div>
            <h2 className="font-editorial text-xl sm:text-2xl font-black text-[#f3ede3] leading-tight">
              Characters &amp; Voice Cast (Seiyuu)
            </h2>
            <p className="text-xs text-[#a8a096] mt-0.5">
              Click any character or voice actor to view full biography, roles &amp; filmography
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <div className="flex items-center bg-[#19171b] border border-[#f3e9d6]/12 rounded-[4px] overflow-hidden">
            <button
              type="button"
              onClick={() => setViewMode('pair')}
              className={`p-2 transition-colors cursor-pointer ${
                viewMode === 'pair'
                  ? 'bg-[#e8402a] text-white'
                  : 'text-[#a8a096] hover:text-[#f3ede3]'
              }`}
              title="Cast Pair View"
              aria-label="List view"
            >
              <List size={15} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-2 transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#e8402a] text-white'
                  : 'text-[#a8a096] hover:text-[#f3ede3]'
              }`}
              title="Grid View"
              aria-label="Grid view"
            >
              <Grid3X3 size={15} />
            </button>
          </div>

          {characters.length > 12 && (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="px-3 py-1.5 rounded-[4px] bg-[#19171b] border border-[#f3e9d6]/12 hover:border-[#d9a93f]/55 text-xs font-bold text-[#d9a93f] transition-colors cursor-pointer"
            >
              {showAll ? 'Show Less' : `View All (${characters.length})`}
            </button>
          )}
        </div>
      </div>

      {/* GRID VIEW */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {displayed.map((char: any, idx: number) => {
            const { charName, charImage, charHref, role, vaName, vaHref } = getCharDetails(char);
            const isMain = role === 'MAIN';

            return (
              <div
                key={`${charHref || charName}-${idx}`}
                className="group rounded-[6px] border border-[#f3e9d6]/10 bg-[#19171b] hover:border-[#d9a93f]/55 p-2.5 transition-all flex flex-col gap-2"
              >
                {charHref ? (
                  <Link href={charHref} className="block relative w-full aspect-[3/4] rounded-[4px] overflow-hidden bg-[#121114]">
                    <span
                      className={`absolute top-1.5 left-1.5 z-10 px-1.5 py-0.5 rounded-[2px] text-[9px] font-black uppercase tracking-wider leading-none ${
                        isMain
                          ? 'bg-[#e8402a] text-white'
                          : 'bg-[#121114]/85 text-[#c6beb3] border border-[#f3e9d6]/15'
                      }`}
                    >
                      {isMain ? 'MAIN' : 'SUP'}
                    </span>
                    {charImage ? (
                      <img
                        src={charImage}
                        alt={charName}
                        loading="lazy"
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-3xl font-black text-[#d9a93f]/40 select-none">
                        {charName.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </Link>
                ) : (
                  <div className="relative w-full aspect-[3/4] rounded-[4px] overflow-hidden bg-[#121114]">
                    {charImage ? (
                      <img src={charImage} alt={charName} loading="lazy" className="w-full h-full object-cover object-top" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-3xl font-black text-[#d9a93f]/40">
                        {charName.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                )}

                {charHref ? (
                  <Link
                    href={charHref}
                    className="text-xs font-bold text-[#f3ede3] group-hover:text-[#d9a93f] transition-colors line-clamp-1"
                  >
                    {charName}
                  </Link>
                ) : (
                  <p className="text-xs font-bold text-[#f3ede3] line-clamp-1">{charName}</p>
                )}

                {vaName && (
                  vaHref ? (
                    <Link
                      href={vaHref}
                      className="flex items-center gap-1 text-[11px] text-[#a8a096] hover:text-[#d9a93f] transition-colors"
                    >
                      <Mic2 size={10} className="shrink-0 text-[#d9a93f]" />
                      <span className="line-clamp-1">{vaName}</span>
                    </Link>
                  ) : (
                    <div className="flex items-center gap-1 text-[11px] text-[#a8a096]">
                      <Mic2 size={10} className="shrink-0 text-[#d9a93f]" />
                      <span className="line-clamp-1">{vaName}</span>
                    </div>
                  )
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* CAST PAIR VIEW */}
      {viewMode === 'pair' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {displayed.map((char: any, idx: number) => {
            const { charName, charImage, charHref, role, vaName, vaImage, vaLanguage, vaHref } =
              getCharDetails(char);
            const isMain = role === 'MAIN';

            const charInner = (
              <>
                <div className="w-12 h-16 rounded-[4px] overflow-hidden bg-[#121114] border border-[#f3e9d6]/10 shrink-0">
                  {charImage ? (
                    <img
                      src={charImage}
                      alt={charName}
                      loading="lazy"
                      className="w-full h-full object-cover object-top group-hover/char:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-sm font-black text-[#d9a93f]/50">
                      {charName.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#f3ede3] group-hover/char:text-[#d9a93f] transition-colors line-clamp-1">
                    {charName}
                  </p>
                  <span
                    className={`inline-block mt-1 text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-[2px] ${
                      isMain
                        ? 'bg-[#e8402a] text-white'
                        : 'bg-[#121114] text-[#a8a096] border border-[#f3e9d6]/10'
                    }`}
                  >
                    {role === 'SUPPORTING' ? 'SUPPORTING' : role}
                  </span>
                </div>
              </>
            );

            const vaInner = (
              <>
                <div className="min-w-0 text-right">
                  <p className="text-xs font-bold text-[#f3ede3] group-hover/va:text-[#d9a93f] transition-colors line-clamp-1">
                    {vaName}
                  </p>
                  <span className="text-[10px] font-semibold text-[#d9a93f]">
                    {vaLanguage} VA
                  </span>
                </div>
                <div className="w-12 h-16 rounded-[4px] overflow-hidden bg-[#121114] border border-[#f3e9d6]/12 shrink-0">
                  {vaImage ? (
                    <img
                      src={vaImage}
                      alt={vaName || 'Voice Actor'}
                      loading="lazy"
                      className="w-full h-full object-cover object-top group-hover/va:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-sm font-black text-[#d9a93f]/50">
                      {vaName ? vaName.charAt(0).toUpperCase() : '?'}
                    </div>
                  )}
                </div>
              </>
            );

            return (
              <div
                key={`${charHref || charName}-${idx}`}
                className="flex items-center gap-3 p-2.5 rounded-[6px] bg-[#19171b] border border-[#f3e9d6]/10 hover:border-[#d9a93f]/45 transition-colors"
              >
                {/* Character Side (Clickable) */}
                {charHref ? (
                  <Link
                    href={charHref}
                    className="group/char flex items-center gap-3 flex-1 min-w-0"
                  >
                    {charInner}
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 flex-1 min-w-0">{charInner}</div>
                )}

                {/* Subtle Divider */}
                <div className="w-px h-10 bg-[#f3e9d6]/10 shrink-0" />

                {/* Seiyuu Side (Clickable) */}
                {vaName ? (
                  vaHref ? (
                    <Link
                      href={vaHref}
                      className="group/va flex items-center gap-3 flex-1 min-w-0 justify-end"
                    >
                      {vaInner}
                    </Link>
                  ) : (
                    <div className="flex items-center gap-3 flex-1 min-w-0 justify-end">
                      {vaInner}
                    </div>
                  )
                ) : (
                  <div className="flex-1 text-right text-[10px] text-[#6f6860] italic pr-2">
                    VA TBA
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
