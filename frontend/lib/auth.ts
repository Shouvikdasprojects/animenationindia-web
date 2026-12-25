import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from '@/lib/db';
import * as schema from '@/lib/db/schema';

const baseURL = process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

const extraTrustedOrigins = (process.env.TRUSTED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const trustedOrigins = Array.from(
  new Set([
    baseURL,
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'https://animenationindia.online',
    'https://www.animenationindia.online',
    'https://animenationindia.animenationindia-global.workers.dev',
    'https://animenationindia.vercel.app',
    ...extraTrustedOrigins,
  ])
);

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema,
  }),
  secret: process.env.BETTER_AUTH_SECRET || process.env.AUTH_SECRET || '',
  baseURL,
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days session
    updateAge: 60 * 60 * 24,
  },
  advanced: {
    defaultCookieAttributes: {
      sameSite: 'lax' as const,
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
    },
    ipAddress: {
      ipAddressHeaders: ['cf-connecting-ip', 'x-forwarded-for', 'x-real-ip'],
      trustedProxies: ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16', '127.0.0.1'],
    },
  },
});
