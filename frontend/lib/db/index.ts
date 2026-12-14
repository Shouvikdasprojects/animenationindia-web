import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl && process.env.NODE_ENV === 'production') {
  console.warn('[DB] DATABASE_URL is not configured in environment variables.');
}

// Neon HTTP Client for Cloudflare Workers Free Tier
const sql = neon(dbUrl || 'postgresql://localhost/aninexus_build_placeholder');

export const db = drizzle(sql, { schema });
