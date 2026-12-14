'use client';

import Link from 'next/link';
import { Users, PenTool } from 'lucide-react';

interface MangaCharactersCastProps {
  characters: any[];
  authors?: any[];
}

function toNameIdSlug(name: string, id: string | number, existingSlug?: string): string {
  if (existingSlug) return existingSlug;
  const base = String(name || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base ? `${base}-${id}` : String(id);
}

export default function MangaCharactersCast({
  characters = [],
  authors = [],
}: MangaCharactersCastProps) {
  if (characters.length === 0 && authors.length === 0) return null;

  return (
    <section className="pt-2 border-t border-[#f3e9d6]/10">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5 pt-4">
        <div className="p-2 rounded-[6px] bg-[#19171b] text-[#d9a93f] border border-[#f3e9d6]/12 flex-shrink-0">
          <Users size={18} />
        </div>
        <div>
          <h2 className="font-editorial text-lg md:text-xl font-black text-[#f3ede3]">
            Characters &amp; Creators
          </h2>
          <p className="text-xs text-[#a8a096] mt-0.5">
            Click any character or creator to view full profile, roles &amp; filmography
          </p>
        </div>
      </div>

      {/* Creators & Staff Row (clickable -> /staff/[id]) */}
      {authors.length > 0 && (
        <div className="mb-6">
          <h3 className="text-[11px] font-black uppercase text-[#a8a096] tracking-wider mb-3 flex items-center gap-1.5">
            <PenTool size={12} className="text-[#d9a93f]" /> Creators &amp; Staff
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {authors.slice(0, 9).map((author: any, idx: number) => {
              const staffId = author.id || author.mal_id || author.staffId;
              const name = author.name || 'Creator';
              const role = author.role || 'Creator';
              const content = (
                <>
                  <div className="w-9 h-9 rounded-[6px] bg-[#211e23] border border-[#f3e9d6]/12 flex items-center justify-center text-[#d9a93f] font-black text-xs shrink-0">
                    {name[0] || 'C'}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#f3ede3] group-hover:text-[#d9a93f] transition-colors truncate">
                      {name}
                    </p>
                    <p className="text-[10px] text-[#a8a096] truncate">{role}</p>
                  </div>
                </>
              );

              if (staffId) {
                return (
                  <Link
                    key={`${staffId}-${idx}`}
                    href={`/staff/${toNameIdSlug(name, staffId, author.slug)}`}
                    className="group flex items-center gap-3 p-2.5 rounded-[6px] bg-[#19171b] border border-[#f3e9d6]/10 hover:border-[#d9a93f]/50 transition-all"
                  >
                    {content}
                  </Link>
                );
              }

              return (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-2.5 rounded-[6px] bg-[#19171b] border border-[#f3e9d6]/10"
                >
                  {content}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Characters Grid (clickable -> /character/[id]) */}
      {characters.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
          {characters.slice(0, 12).map((char: any, i: number) => {
            const charId =
              char.characterId ||
              char.id ||
              char.mal_id ||
              char.character?.mal_id ||
              char.node?.id;
            const charName =
              (typeof char.name === 'string' && char.name) ||
              char.character?.name ||
              char.name?.full ||
              char.node?.name?.full ||
              'Character';
            const charRole = char.role || 'MAIN';
            const charImage =
              (typeof char.image === 'string' && char.image) ||
              char.character?.images?.webp?.image_url ||
              char.character?.images?.jpg?.image_url ||
              char.image?.large ||
              char.node?.image?.large ||
              '/placeholder-poster.png';

            const isMain = charRole.toUpperCase() === 'MAIN';

            const cardInner = (
              <>
                <div className="relative aspect-[3/4] w-full rounded-[4px] overflow-hidden bg-[#211e23] mb-2">
                  <img
                    src={charImage}
                    alt={charName}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span
                    className={`absolute top-1.5 left-1.5 text-[9px] font-black px-2 py-0.5 rounded-[4px] ${
                      isMain
                        ? 'bg-[#e8402a] text-white'
                        : 'bg-black/75 text-[#d9d1c5] border border-white/10'
                    }`}
                  >
                    {charRole}
                  </span>
                </div>
                <p className="text-xs font-bold text-[#f3ede3] group-hover:text-[#d9a93f] transition-colors truncate">
                  {charName}
                </p>
              </>
            );

            if (charId) {
              return (
                <Link
                  key={`${charId}-${i}`}
                  href={`/characters/${toNameIdSlug(charName, charId, char.slug)}`}
                  className="group flex flex-col rounded-[6px] border border-[#f3e9d6]/10 bg-[#19171b] p-2 hover:border-[#d9a93f]/50 transition-all"
                >
                  {cardInner}
                </Link>
              );
            }

            return (
              <div
                key={i}
                className="group flex flex-col rounded-[6px] border border-[#f3e9d6]/10 bg-[#19171b] p-2"
              >
                {cardInner}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
