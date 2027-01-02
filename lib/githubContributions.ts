import type { ContributionData, ContributionDay, YearContributions } from './githubStats';

export const GITHUB_LOGIN = 'NivaroCodes';
export const START_YEAR = 2025;
const TIMEOUT_MS = 12_000;

const GRAPHQL_QUERY = `
  query ($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount } }
        }
      }
    }
  }
`;

export function getAvailableYears(now = new Date()): number[] {
  const currentYear = Math.max(START_YEAR, now.getUTCFullYear());
  return Array.from({ length: currentYear - START_YEAR + 1 }, (_, i) => currentYear - i);
}

async function fetchYearGraphQL(year: number, token: string): Promise<YearContributions> {
  const from = `${year}-01-01T00:00:00Z`;
  const to = `${year}-12-31T23:59:59Z`;

  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'zhanzak-portfolio-contributions',
    },
    body: JSON.stringify({ query: GRAPHQL_QUERY, variables: { login: GITHUB_LOGIN, from, to } }),
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!response.ok) throw new Error(`GitHub GraphQL HTTP ${response.status}`);
  const body = await response.json();
  if (body.errors?.length) throw new Error(body.errors[0].message);

  const calendar = body.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar) throw new Error(`No contribution calendar for ${GITHUB_LOGIN}`);

  const days: ContributionDay[] = calendar.weeks
    .flatMap((week: { contributionDays: { date: string; contributionCount: number }[] }) => week.contributionDays)
    .map((day: { date: string; contributionCount: number }) => ({ date: day.date, count: day.contributionCount }))
    .filter((day: ContributionDay) => day.date.startsWith(`${year}-`))
    .sort((a: ContributionDay, b: ContributionDay) => a.date.localeCompare(b.date));

  return {
    year,
    totalContributions: Number.isInteger(calendar.totalContributions)
      ? calendar.totalContributions
      : days.reduce((sum, day) => sum + day.count, 0),
    days,
  };
}

export function parseContributionsHtml(html: string, year: number): YearContributions {
  const countsById = new Map<string, number>();
  const tipRegex = /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/g;
  for (const match of html.matchAll(tipRegex)) {
    const id = match[1];
    const text = match[2].trim();
    const numMatch = text.match(/^(\d+)\s+contribution/);
    countsById.set(id, numMatch ? Number(numMatch[1]) : 0);
  }

  const days: ContributionDay[] = [];
  const cellRegex = /<td\b[^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g;
  for (const match of html.matchAll(cellRegex)) {
    const tag = match[0];
    const date = match[1];
    if (!date.startsWith(`${year}-`)) continue;
    const idMatch = tag.match(/\bid="([^"]+)"/);
    const count = idMatch ? (countsById.get(idMatch[1]) ?? 0) : 0;
    days.push({ date, count });
  }

  days.sort((a, b) => a.date.localeCompare(b.date));
  if (!days.length) throw new Error(`No contribution cells parsed for ${year}`);

  const totalContributions = days.reduce((sum, day) => sum + day.count, 0);
  return { year, totalContributions, days };
}

async function fetchYearPublicHtml(year: number): Promise<YearContributions> {
  const url = `https://github.com/users/${GITHUB_LOGIN}/contributions?from=${year}-01-01&to=${year}-12-31`;
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'zhanzak-portfolio-contributions',
      Accept: 'text/html',
    },
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!response.ok) throw new Error(`GitHub contributions HTML HTTP ${response.status}`);
  const html = await response.text();
  return parseContributionsHtml(html, year);
}

export async function fetchYearContributions(year: number, token = ''): Promise<YearContributions> {
  const trimmed = token.trim();
  if (trimmed) {
    try {
      return await fetchYearGraphQL(year, trimmed);
    } catch {
      // Fall back to public contributions HTML if token is expired or rate-limited.
    }
  }
  return fetchYearPublicHtml(year);
}

export async function fetchAllContributions(token = ''): Promise<ContributionData> {
  const now = new Date();
  const years = getAvailableYears(now);
  const results = await Promise.all(years.map((year) => fetchYearContributions(year, token)));

  const byYear: Record<string, YearContributions> = {};
  for (const entry of results) {
    byYear[String(entry.year)] = entry;
  }

  return {
    generatedAt: now.toISOString(),
    years,
    byYear,
  };
}
