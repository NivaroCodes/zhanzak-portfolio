// Pure functions over the data in lib/github-contributions.json and /api/contributions.
// A date is a "YYYY-MM-DD" string. All date math is in UTC, so every machine gets the same result.

export type ContributionDay = { date: string; count: number };

export type YearContributions = {
  year: number;
  totalContributions: number;
  days: ContributionDay[];
};

export type ContributionData = {
  generatedAt: string | null;
  years: number[];
  byYear: Record<string, YearContributions>;
  totalContributions?: number;
  days?: ContributionDay[];
};

export type StreakPosition = { position: number; length: number };

export type GitHubStats = {
  total: number;
  activeDays: number;
  currentStreak: number;
  longestStreak: number;
  busiestDay: ContributionDay | null;
};

export const WEEKS = 53;
const DAY_MS = 86_400_000;

const toTime = (date: string) => Date.parse(`${date}T00:00:00Z`);

export const addDays = (date: string, amount: number) =>
  new Date(toTime(date) + amount * DAY_MS).toISOString().slice(0, 10);

// 0 is Sunday, as in the GitHub calendar.
export const weekday = (date: string) => new Date(toTime(date)).getUTCDay();

const sortByDate = (days: readonly ContributionDay[]) => [...days].sort((a, b) => a.date.localeCompare(b.date));

export function totalContributions(days: readonly ContributionDay[]): number {
  return days.reduce((sum, day) => sum + day.count, 0);
}

// Every run of consecutive days with at least one contribution. A missing date ends a run.
function findStreaks(days: readonly ContributionDay[]): string[][] {
  const streaks: string[][] = [];
  let run: string[] = [];
  for (const day of sortByDate(days)) {
    if (run.length && (day.count <= 0 || addDays(run[run.length - 1], 1) !== day.date)) {
      streaks.push(run);
      run = [];
    }
    if (day.count > 0) run.push(day.date);
  }
  if (run.length) streaks.push(run);
  return streaks;
}

export function longestStreak(days: readonly ContributionDay[]): number {
  return findStreaks(days).reduce((best, run) => Math.max(best, run.length), 0);
}

// The streak that ends today or yesterday. "Yesterday" counts, because today is not over yet.
export function currentStreak(days: readonly ContributionDay[], today: string): number {
  const upToToday = days.filter((day) => day.date <= today);
  const yesterday = addDays(today, -1);
  const run = findStreaks(upToToday).find((dates) => {
    const end = dates[dates.length - 1];
    return end === today || end === yesterday;
  });
  return run?.length ?? 0;
}

// For each day in a streak: its place in the streak, from 1, and the length of the streak.
export function streakPositions(days: readonly ContributionDay[]): Map<string, StreakPosition> {
  return new Map(
    findStreaks(days).flatMap((run) =>
      run.map((date, i): [string, StreakPosition] => [date, { position: i + 1, length: run.length }]),
    ),
  );
}

// The earliest day wins a tie. Null if no day has a contribution.
export function busiestDay(days: readonly ContributionDay[]): ContributionDay | null {
  return sortByDate(days).reduce<ContributionDay | null>(
    (best, day) => (day.count > (best?.count ?? 0) ? day : best),
    null,
  );
}

export function computeStats(days: readonly ContributionDay[], today: string): GitHubStats {
  return {
    total: totalContributions(days),
    activeDays: days.filter((day) => day.count > 0).length,
    currentStreak: currentStreak(days, today),
    longestStreak: longestStreak(days),
    busiestDay: busiestDay(days),
  };
}

// Returns a function from a count to a colour level: 0 for no activity, then 1 to 4.
// The limits are the quartiles of the active days, so one very busy day does not flatten the others.
export function createLevelScale(days: readonly ContributionDay[]): (count: number) => number {
  const active = days
    .map((day) => day.count)
    .filter((count) => count > 0)
    .sort((a, b) => a - b);
  const limits = [0.25, 0.5, 0.75].map((share) => active[Math.max(0, Math.ceil(active.length * share) - 1)] ?? 0);
  return (count) => (count <= 0 ? 0 : 1 + limits.filter((limit) => count > limit).length);
}

// 7 rows (Sunday to Saturday) by 53 (or 54) columns (weeks). A null cell has no day in the data.
export function buildWeekRows(days: readonly ContributionDay[]): (ContributionDay | null)[][] {
  const sorted = sortByDate(days);
  if (!sorted.length) {
    return Array.from({ length: 7 }, () => Array<ContributionDay | null>(WEEKS).fill(null));
  }

  const first = sorted[0].date;
  const last = sorted[sorted.length - 1].date;
  const start = addDays(first, -weekday(first));
  const cols = Math.max(WEEKS, Math.floor((toTime(last) - toTime(start)) / (7 * DAY_MS)) + 1);
  const rows = Array.from({ length: 7 }, () => Array<ContributionDay | null>(cols).fill(null));

  for (const day of sorted) {
    const offset = Math.round((toTime(day.date) - toTime(start)) / DAY_MS);
    if (offset >= 0) {
      const col = Math.floor(offset / 7);
      if (col < cols) rows[offset % 7][col] = day;
    }
  }
  return rows;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const monthName = (date: string) => MONTHS[Number(date.slice(5, 7)) - 1];

// "2026-11-28" becomes "Nov 28, 2026".
export const formatDate = (date: string) => `${monthName(date)} ${Number(date.slice(8, 10))}, ${date.slice(0, 4)}`;

// A label goes above the first column of each month.
export function monthLabels(rows: (ContributionDay | null)[][]): { column: number; text: string }[] {
  const cols = rows[0]?.length ?? WEEKS;
  const labels: { column: number; text: string }[] = [];
  let previous = '';
  for (let column = 0; column < cols; column++) {
    const first = rows.map((row) => row[column]).find((day) => day !== null);
    if (!first) continue;
    const month = first.date.slice(0, 7);
    if (month !== previous) labels.push({ column, text: monthName(first.date) });
    previous = month;
  }
  // A short first or last month would print its label over its neighbour, or past the grid.
  return labels.filter((label, i) => {
    const next = labels[i + 1];
    return label.column <= cols - 3 && (!next || next.column - label.column >= 3);
  });
}
