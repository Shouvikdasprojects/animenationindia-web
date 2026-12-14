import { NextResponse } from 'next/server';
import { dataEngine } from '@/lib/data-engine';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [health, trending] = await Promise.all([
      dataEngine.getHealthDetailed(),
      dataEngine.getTopAnime('trending', 2, 1),
    ]);

    const trendingList = Array.isArray(trending?.franchises) ? trending.franchises : [];

    return NextResponse.json({
      status: health?.status || 'healthy',
      engine: 'AnimeNation India Intelligence Engine',
      vaults: health?.vaults || null,
      sampleCount: trendingList.length,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json(
      { status: 'degraded', error: err?.message || 'Health check failed' },
      { status: 500 }
    );
  }
}
