// Writes lib/github-contributions.json from GitHub (GraphQL with GITHUB_TOKEN, or public HTML fallback).
// "npm run build" runs it first via prebuild.
// It never fails the build: on error, the existing lib/github-contributions.json stays as it is.

import { rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const LOGIN = 'NivaroCodes';
const START_YEAR = 2025;
const TIMEOUT_MS = 15000;
const TARGET = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'lib', 'github-contributions.json');

const QUERY = `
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

const token = (process.env.GITHUB_TOKEN ?? '').trim();

function keepOldFile(reason) {
  const safe = token ? reason.split(token).join('[token]') : reason;
  console.warn(`Warning: ${safe.replace(/\.?$/, '.')} Kept the existing lib/github-contributions.json.`);
}

async function fetchYearGraphQL(year) {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'contributions-build-script',
    },
    body: JSON.stringify({
      query: QUERY,
      variables: { login: LOGIN, from: `${year}-01-01T00:00:00Z`, to: `${year}-12-31T23:59:59Z` },
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`GitHub answered with HTTP ${response.status}.`);

  const body = await response.json();
  if (body.errors?.length) throw new Error(`GitHub returned an error: ${body.errors[0].message}`);

  const calendar = body.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar) throw new Error(`GitHub returned no contribution calendar for ${LOGIN}.`);

  const days = calendar.weeks
    .flatMap((week) => week.contributionDays)
    .map((day) => ({ date: day.date, count: day.contributionCount }))
    .filter((day) => day.date.startsWith(`${year}-`))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    year,
    totalContributions: Number.isInteger(calendar.totalContributions)
      ? calendar.totalContributions
      : days.reduce((sum, day) => sum + day.count, 0),
    days,
  };
}

async function fetchYearPublicHtml(year) {
  const url = `https://github.com/users/${LOGIN}/contributions?from=${year}-01-01&to=${year}-12-31`;
  const response = await fetch(url, {
    headers: { 'User-Agent': 'contributions-build-script', Accept: 'text/html' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`GitHub contributions HTML HTTP ${response.status}.`);

  const html = await response.text();
  const countsById = new Map();
  for (const match of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/g)) {
    const numMatch = match[2].trim().match(/^(\d+)\s+contribution/);
    countsById.set(match[1], numMatch ? Number(numMatch[1]) : 0);
  }

  const days = [];
  for (const match of html.matchAll(/<td\b[^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g)) {
    const date = match[1];
    if (!date.startsWith(`${year}-`)) continue;
    const idMatch = match[0].match(/\bid="([^"]+)"/);
    days.push({ date, count: idMatch ? (countsById.get(idMatch[1]) ?? 0) : 0 });
  }

  days.sort((a, b) => a.date.localeCompare(b.date));
  if (!days.length) throw new Error(`No contribution days parsed for ${year}.`);

  return {
    year,
    totalContributions: days.reduce((sum, day) => sum + day.count, 0),
    days,
  };
}

async function fetchAll(now) {
  const currentYear = Math.max(START_YEAR, now.getUTCFullYear());
  const years = Array.from({ length: currentYear - START_YEAR + 1 }, (_, i) => currentYear - i);

  const entries = await Promise.all(
    years.map(async (year) => {
      if (token) {
        try {
          return await fetchYearGraphQL(year);
        } catch {
          // Fallback to public HTML if token fails.
        }
      }
      return fetchYearPublicHtml(year);
    }),
  );

  const byYear = {};
  for (const entry of entries) {
    byYear[String(entry.year)] = entry;
  }

  return { generatedAt: now.toISOString(), years, byYear };
}

const temp = `${TARGET}.tmp`;
try {
  const data = await fetchAll(new Date());
  await writeFile(temp, `${JSON.stringify(data, null, 2)}\n`);
  await rename(temp, TARGET);
  const summary = data.years.map((y) => `${y}: ${data.byYear[String(y)].totalContributions}`).join(', ');
  console.log(`Wrote contributions (${summary}) to lib/github-contributions.json.`);
} catch (error) {
  await rm(temp, { force: true }).catch(() => {});
  keepOldFile(`could not update the GitHub contributions. ${error instanceof Error ? error.message : String(error)}`);
}
