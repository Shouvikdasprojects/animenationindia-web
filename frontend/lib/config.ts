// lib/config.ts
export const BACKEND_URL =
  process.env.NEXT_PUBLIC_ANINEXUS_URL || 'https://ani-nexus.onrender.com';

export const ANI_BACKEND_URL =
  (process.env.NEXT_PUBLIC_BACKEND_URL || '').replace(/\/+$/, '');
