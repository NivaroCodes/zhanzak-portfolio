import { NextRequest, NextResponse } from 'next/server';
import { fetchAllContributions, fetchYearContributions, START_YEAR } from '../../../lib/githubContributions';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const token = process.env.GITHUB_TOKEN ?? '';
  const yearParam = request.nextUrl.searchParams.get('year');

  try {
    if (yearParam !== null) {
      const year = Number(yearParam);
      const maxYear = new Date().getUTCFullYear();
      if (!Number.isInteger(year) || year < START_YEAR || year > maxYear) {
        return NextResponse.json({ error: 'Invalid year' }, { status: 400 });
      }
      const data = await fetchYearContributions(year, token);
      return NextResponse.json(
        { generatedAt: new Date().toISOString(), ...data },
        { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60' } },
      );
    }

    const data = await fetchAllContributions(token);
    return NextResponse.json(data, {
      headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch contributions';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
