'use client';

import { useState, useEffect } from 'react';

export interface GenreGroupState {
  coreGenres: string[];
  themes: string[];
  demographics: string[];
  total: number;
}

const DEFAULT_CORE = [
  'Action',
  'Adventure',
  'Comedy',
  'Drama',
  'Fantasy',
  'Horror',
  'Mystery',
  'Romance',
  'Sci-Fi',
  'Slice of Life',
  'Sports',
  'Supernatural',
  'Thriller',
  'Psychological',
];

const DEFAULT_THEMES = ['Mecha', 'Isekai'];

let cachedGroups: GenreGroupState | null = null;
let pendingPromise: Promise<GenreGroupState> | null = null;

async function fetchGroupedGenres(): Promise<GenreGroupState> {
  if (cachedGroups) return cachedGroups;
  if (pendingPromise) return pendingPromise;

  const base = (process.env.NEXT_PUBLIC_ANINEXUS_URL || 'https://ani-nexus.onrender.com').replace(
    /\/+$/,
    ''
  );

  pendingPromise = fetch(`${base}/api/v1/genres`)
    .then((r) => (r.ok ? r.json() : null))
    .then((json) => {
      const list: any[] = Array.isArray(json?.data?.genres)
        ? json.data.genres
        : Array.isArray(json?.data)
        ? json.data
        : [];
      const safe = list.filter((g) => {
        const name = String(g?.name || '').toLowerCase();
        const type = String(g?.type || '').toLowerCase();
        return name && type !== 'adult' && !['hentai', 'ecchi', 'erotica', 'rx'].includes(name);
      });
      const coreGenres = safe.filter((g) => String(g.type).toLowerCase() === 'genre').map((g) => String(g.name));
      const themes = safe.filter((g) => String(g.type).toLowerCase() === 'theme').map((g) => String(g.name));
      const demographics = safe
        .filter((g) => String(g.type).toLowerCase() === 'demographic')
        .map((g) => String(g.name));

      const result: GenreGroupState = {
        coreGenres: coreGenres.length > 0 ? coreGenres : DEFAULT_CORE,
        themes: themes.length > 0 ? themes : DEFAULT_THEMES,
        demographics,
        total: (coreGenres.length || DEFAULT_CORE.length) + (themes.length || DEFAULT_THEMES.length) + demographics.length,
      };
      cachedGroups = result;
      return result;
    })
    .catch(() => ({
      coreGenres: DEFAULT_CORE,
      themes: DEFAULT_THEMES,
      demographics: [],
      total: DEFAULT_CORE.length + DEFAULT_THEMES.length,
    }))
    .finally(() => {
      pendingPromise = null;
    });

  return pendingPromise;
}

export function useAniNexusGenres(): GenreGroupState {
  const [state, setState] = useState<GenreGroupState>(
    cachedGroups || {
      coreGenres: DEFAULT_CORE,
      themes: DEFAULT_THEMES,
      demographics: [],
      total: DEFAULT_CORE.length + DEFAULT_THEMES.length,
    }
  );

  useEffect(() => {
    let active = true;
    fetchGroupedGenres().then((res) => {
      if (active) setState(res);
    });
    return () => {
      active = false;
    };
  }, []);

  return state;
}
