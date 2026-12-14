import { NextResponse } from 'next/server';
import { getArticles } from '@/lib/articles';

export const revalidate = 600;

export async function GET() {
  try {
    const articles = await getArticles({ limit: 6 });
    return NextResponse.json({ articles: Array.isArray(articles) ? articles : [] });
  } catch {
    return NextResponse.json({ articles: [] }, { status: 200 });
  }
}
