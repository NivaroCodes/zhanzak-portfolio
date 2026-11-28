// Writes lib/github-contributions.json from the GitHub GraphQL API. "npm run build" runs it first.
// Run by hand: set GITHUB_TOKEN, then node scripts/fetch-github-contributions.mjs
// It never fails the build: without a token, or after an error, the old file stays as it is.
// The token is read from the environment only. It is never printed or written to a file.

import { rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const LOGIN = 'NivaroCodes';
const DAYS = 365;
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
  // Some errors repeat the request headers, so the token is removed from every message.
  const safe = token ? reason.split(token).join('[token]') : reason;
  console.warn(`Warning: ${safe.replace(/\.?$/, '.')} Kept the existing lib/github-contributions.json.`);
}

async function fetchContributions(now) {
  // Today and the 364 days before it, in UTC.
  const from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - (DAYS - 1)));

  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'contributions-build-script',
    },
    body: JSON.stringify({ query: QUERY, variables: { login: LOGIN, from: from.toISOString(), to: now.toISOString() } }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`GitHub answered with HTTP ${response.status}.`);

  const body = await response.json();
  if (body.errors?.length) throw new Error(`GitHub returned an error: ${body.errors[0].message}`);

  const calendar = body.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar) throw new Error(`GitHub returned no contribution calendar for ${LOGIN}.`);

  const first = from.toISOString().slice(0, 10);
  const last = now.toISOString().slice(0, 10);
  // Only these two fields are copied, so nothing else from the answer can reach the file.
  const days = calendar.weeks
    .flatMap((week) => week.contributionDays)
    .map((day) => ({ date: day.date, count: day.contributionCount }))
    .filter((day) => day.date >= first && day.date <= last);

  const valid = days.every((day) => /^\d{4}-\d{2}-\d{2}$/.test(day.date) && Number.isInteger(day.count));
  if (!days.length || !valid || !Number.isInteger(calendar.totalContributions)) {
    throw new Error('GitHub returned data in an unexpected shape.');
  }

  return { generatedAt: now.toISOString(), totalContributions: calendar.totalContributions, days };
}

if (!token) {
  keepOldFile('GITHUB_TOKEN is not set.');
} else {
  // A temporary file first, so a failed write cannot leave half a JSON file behind.
  const temp = `${TARGET}.tmp`;
  try {
    const data = await fetchContributions(new Date());
    await writeFile(temp, `${JSON.stringify(data, null, 2)}\n`);
    await rename(temp, TARGET);
    console.log(`Wrote ${data.days.length} days (${data.totalContributions} contributions) to lib/github-contributions.json.`);
  } catch (error) {
    await rm(temp, { force: true }).catch(() => {});
    keepOldFile(`could not update the GitHub contributions. ${error instanceof Error ? error.message : String(error)}`);
  }
}
