'use client';

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
} from 'react';
import { PixelTitle } from './PixelTitle';
import { whenBooted } from '../lib/boot';
import initialContributions from '../lib/github-contributions.json';
import {
  WEEKS,
  buildWeekRows,
  computeStats,
  createLevelScale,
  formatDate,
  monthLabels,
  streakPositions,
  type ContributionData,
  type YearContributions,
} from '../lib/githubStats';

const PROFILE_URL = 'https://github.com/NivaroCodes';
const COLUMN_DELAY = 12; // ms between two columns of the intro
const TOOLTIP_GAP = 8; // px between a cell and its tooltip
const LIVE_REFRESH_MS = 60_000;
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// The layout effect places the tooltip before it is painted. The server has no layout.
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const plural = (count: number, word: string) => `${count.toLocaleString('en-US')} ${word}${count === 1 ? '' : 's'}`;

const EMPTY_DATA: ContributionData = { generatedAt: null, years: [], byYear: {} };

export function ActivityGrid({ data: initialRaw = initialContributions as ContributionData }: { data?: ContributionData | null }) {
  const [liveData, setLiveData] = useState<ContributionData | null>(null);
  const data = liveData ?? (initialRaw && Array.isArray(initialRaw.years) && initialRaw.byYear ? initialRaw : EMPTY_DATA);
  const years = [...data.years].sort((a, b) => b - a);
  const currentYear = years[0] ?? new Date().getUTCFullYear();
  const [pickedYear, setPickedYear] = useState<number | null>(null);
  const selectedYear = pickedYear !== null && data.byYear[String(pickedYear)] ? pickedYear : currentYear;
  const [isLive, setIsLive] = useState(false);

  const activeEntry: YearContributions | undefined = data.byYear[String(selectedYear)] ?? data.byYear[String(currentYear)];
  const days = activeEntry?.days ?? [];
  const updated = data.generatedAt?.slice(0, 10) ?? null;
  const hasData = days.length > 0;
  const isCurrentYear = selectedYear === currentYear;

  // Set after mount: the page is built ahead of time, so only the browser knows today.
  const [today, setToday] = useState('');
  useEffect(() => setToday(new Date().toISOString().slice(0, 10)), []);

  // Hydrate all years from the live API on mount, and keep the current year fresh.
  useEffect(() => {
    let cancelled = false;

    async function refreshAll() {
      try {
        const res = await fetch('/api/contributions', { cache: 'no-store' });
        if (!res.ok) return;
        const fresh = (await res.json()) as ContributionData;
        if (!cancelled && fresh && Array.isArray(fresh.years) && fresh.years.length > 0 && fresh.byYear) {
          setLiveData(fresh);
          setIsLive(true);
        }
      } catch {
        // Keep existing data silently if offline or rate-limited.
      }
    }

    async function refreshCurrentYear() {
      try {
        const res = await fetch(`/api/contributions?year=${currentYear}`, { cache: 'no-store' });
        if (!res.ok) return;
        const fresh = (await res.json()) as YearContributions & { generatedAt?: string };
        if (cancelled || !fresh?.days?.length) return;
        setLiveData((prev) => {
          const base = prev ?? data;
          return {
            ...base,
            generatedAt: fresh.generatedAt ?? new Date().toISOString(),
            byYear: {
              ...base.byYear,
              [String(currentYear)]: {
                year: currentYear,
                totalContributions: fresh.totalContributions,
                days: fresh.days,
              },
            },
          };
        });
        setIsLive(true);
      } catch {
        // Keep existing data silently.
      }
    }

    refreshAll();

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') refreshCurrentYear();
    }, LIVE_REFRESH_MS);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') refreshCurrentYear();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [currentYear]);

  const model = useMemo(() => {
    const rows = buildWeekRows(days);
    const cols = rows[0]?.length ?? WEEKS;
    const statsDate = isCurrentYear ? (today || updated || `${selectedYear}-12-31`) : `${selectedYear}-12-31`;
    return {
      rows,
      cols,
      months: monthLabels(rows),
      level: createLevelScale(days),
      streaks: streakPositions(days),
      stats: computeStats(days, statsDate),
      byDate: new Map(days.map((day) => [day.date, day])),
    };
  }, [days, isCurrentYear, selectedYear, today, updated]);

  const boardRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const skipFocusOpen = useRef(false);

  const defaultCursor =
    isCurrentYear && today && model.byDate.has(today)
      ? today
      : days.reduce((last, day) => (day.date > last ? day.date : last), '');

  const [cursor, setCursor] = useState(defaultCursor);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    setOpen(null);
    setCursor(defaultCursor);
  }, [selectedYear, defaultCursor]);

  // On a narrow screen, scroll to the newest week for current year, or start of year for past years.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollLeft = isCurrentYear ? 0 : 0;
  }, [selectedYear, isCurrentYear]);

  // The columns fade in the first time the grid enters the viewport.
  useEffect(() => {
    const grid = gridRef.current;
    const scroller = scrollerRef.current;
    if (!grid || !scroller || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    grid.classList.add('is-armed');
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          grid.classList.add('is-in');
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    const stopWaiting = whenBooted(() => observer.observe(scroller));

    return () => {
      stopWaiting();
      observer.disconnect();
      grid.classList.remove('is-armed', 'is-in');
    };
  }, []);

  const cellFor = (date: string) => gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${date}"]`) ?? null;

  useIsomorphicLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const board = boardRef.current;
      const tip = tooltipRef.current;
      const cell = cellFor(open);
      if (!board || !tip || !cell) return;
      const frame = board.getBoundingClientRect();
      const box = cell.getBoundingClientRect();
      const centred = box.left - frame.left + box.width / 2 - tip.offsetWidth / 2;
      const x = Math.max(0, Math.min(centred, frame.width - tip.offsetWidth));
      const y = box.top - frame.top - tip.offsetHeight - TOOLTIP_GAP;
      tip.style.setProperty('--tip-x', `${Math.round(x)}px`);
      tip.style.setProperty('--tip-y', `${Math.round(y)}px`);
    };
    place();
    const scroller = scrollerRef.current;
    scroller?.addEventListener('scroll', place, { passive: true });
    window.addEventListener('resize', place);
    return () => {
      scroller?.removeEventListener('scroll', place);
      window.removeEventListener('resize', place);
    };
  }, [open]);

  const close = () => {
    const date = open;
    const hadFocus = tooltipRef.current?.contains(document.activeElement) ?? false;
    setOpen(null);
    if (date && hadFocus) {
      skipFocusOpen.current = true;
      cellFor(date)?.focus();
      skipFocusOpen.current = false;
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const onGridKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const cell = (e.target as HTMLElement).closest<HTMLElement>('[data-date]');
    if (!cell) return;
    const row = Number(cell.dataset.row);
    const column = Number(cell.dataset.column);
    const inRow = model.rows[row].filter((day) => day !== null);
    const targets: Record<string, () => string | undefined> = {
      ArrowLeft: () => model.rows[row][column - 1]?.date,
      ArrowRight: () => model.rows[row][column + 1]?.date,
      ArrowUp: () => model.rows[row - 1]?.[column]?.date,
      ArrowDown: () => model.rows[row + 1]?.[column]?.date,
      Home: () => inRow[0]?.date,
      End: () => inRow[inRow.length - 1]?.date,
    };
    if (!(e.key in targets)) return;
    e.preventDefault();
    const next = targets[e.key]();
    if (next) cellFor(next)?.focus();
  };

  const onBlur = (e: FocusEvent<HTMLElement>) => {
    if (!tooltipRef.current?.contains(e.relatedTarget)) setOpen(null);
  };

  const onPointerLeave = () => {
    const focused = document.activeElement as HTMLElement | null;
    const isCell = focused !== null && (gridRef.current?.contains(focused) ?? false);
    setOpen(isCell && focused.matches(':focus-visible') ? (focused.dataset.date ?? null) : null);
  };

  const openDay = open ? model.byDate.get(open) : undefined;
  const streak = open ? model.streaks.get(open) : undefined;
  const { stats } = model;
  const totalCount = activeEntry?.totalContributions ?? stats.total;

  const tiles = [
    {
      label: 'Total',
      value: totalCount.toLocaleString('en-US'),
      note: isCurrentYear ? `in ${selectedYear} · live` : `in ${selectedYear}`,
    },
    isCurrentYear
      ? { label: 'Current streak', value: plural(stats.currentStreak, 'day'), note: 'as of today' }
      : { label: 'Active days', value: plural(stats.activeDays, 'day'), note: `in ${selectedYear}` },
    { label: 'Longest streak', value: plural(stats.longestStreak, 'day'), note: `in ${selectedYear}` },
    {
      label: 'Busiest day',
      value: stats.busiestDay ? formatDate(stats.busiestDay.date) : '—',
      note: stats.busiestDay ? plural(stats.busiestDay.count, 'contribution') : 'no activity yet',
    },
  ];

  return (
    <section className="block activity">
      <div className="container">
        <div className="activity-head">
          <PixelTitle
            parts={[{ text: 'COMMIT LOG ' }, { text: `// ${selectedYear}`, accent: true }]}
            after={<span className="activity-cursor" aria-hidden="true" />}
          />

          <div className="activity-years" role="tablist" aria-label="Contribution history by year">
            {years.map((year) => {
              const active = year === selectedYear;
              const yearTotal = data.byYear[String(year)]?.totalContributions ?? 0;
              return (
                <button
                  key={year}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`activity-year-btn pixel${active ? ' is-active' : ''}`}
                  onClick={() => setPickedYear(year)}
                  title={`${yearTotal.toLocaleString('en-US')} contributions in ${year}`}
                >
                  {year === currentYear ? <span className="activity-live-dot" aria-hidden="true" /> : null}
                  <span>{year}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="activity-board" ref={boardRef}>
          <div className="activity-panel">
            {hasData ? (
              <>
                <div className="activity-meta">
                  <p className="activity-summary">
                    <strong className="pixel">{totalCount.toLocaleString('en-US')}</strong>{' '}
                    {totalCount === 1 ? 'contribution' : 'contributions'} in {selectedYear}
                    {isCurrentYear && isLive ? <span className="activity-live-tag pixel">LIVE</span> : null}
                  </p>
                  <div className="activity-legend" aria-hidden="true">
                    <span>Less</span>
                    {[0, 1, 2, 3, 4].map((lvl) => (
                      <span key={lvl} className="activity-legend-cell" data-level={lvl} />
                    ))}
                    <span>More</span>
                  </div>
                </div>

                <div className="activity-scroller" ref={scrollerRef}>
                  <div className="activity-canvas" style={{ '--weeks': model.cols } as CSSProperties}>
                    <div className="activity-months pixel" aria-hidden="true">
                      {model.months.map((month) => (
                        <span style={{ gridColumn: `${month.column + 1} / span 3` }} key={month.column}>
                          {month.text}
                        </span>
                      ))}
                    </div>
                    <div
                      className="activity-grid"
                      role="grid"
                      aria-label={`GitHub contributions per day in ${selectedYear}. Columns are weeks, rows are weekdays.`}
                      aria-rowcount={7}
                      aria-colcount={model.cols}
                      ref={gridRef}
                      onKeyDown={onGridKeyDown}
                      onPointerLeave={(e) => {
                        if (e.pointerType === 'mouse') onPointerLeave();
                      }}
                    >
                      {model.rows.map((row, r) => (
                        <div className="activity-row" role="row" aria-label={WEEKDAYS[r]} key={r}>
                          {row.map((day, column) => {
                            const style = { '--delay': `${column * COLUMN_DELAY}ms` } as CSSProperties;
                            if (!day) return <span className="activity-empty" aria-hidden="true" key={column} />;
                            const isFuture = isCurrentYear && today !== '' && day.date > today;
                            return (
                              <button
                                type="button"
                                role="gridcell"
                                className="activity-cell"
                                style={style}
                                data-level={model.level(day.count)}
                                data-date={day.date}
                                data-row={r}
                                data-column={column}
                                data-today={day.date === today ? true : undefined}
                                data-future={isFuture ? true : undefined}
                                aria-colindex={column + 1}
                                aria-label={`${formatDate(day.date)}: ${plural(day.count, 'contribution')}`}
                                aria-describedby={open === day.date ? 'activity-tooltip' : undefined}
                                tabIndex={cursor === day.date ? 0 : -1}
                                onPointerEnter={(e) => {
                                  if (e.pointerType === 'mouse') setOpen(day.date);
                                }}
                                onClick={() => {
                                  setCursor(day.date);
                                  setOpen(day.date);
                                }}
                                onFocus={() => {
                                  setCursor(day.date);
                                  if (!skipFocusOpen.current) setOpen(day.date);
                                }}
                                onBlur={onBlur}
                                key={day.date}
                              />
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <p className="activity-notice">No contribution data yet.</p>
            )}
          </div>

          {openDay ? (
            <div
              className="activity-tooltip"
              ref={tooltipRef}
              onMouseDown={(e) => e.preventDefault()}
              onBlur={onBlur}
            >
              <div role="tooltip" id="activity-tooltip">
                <p className="activity-tooltip-date pixel">{formatDate(openDay.date)}</p>
                <p>{plural(openDay.count, 'contribution')}</p>
                <p>{streak ? `Streak: day ${streak.position} of ${streak.length}` : 'Not in a streak'}</p>
              </div>
              <button type="button" className="activity-close" onClick={close} aria-label="Close day details">
                ✕
              </button>
            </div>
          ) : null}
        </div>

        <dl className="activity-stats">
          {tiles.map((tile) => (
            <div className="activity-tile" key={tile.label}>
              <dt className="pixel">{tile.label}</dt>
              <dd className="activity-value pixel">{hasData ? tile.value : '—'}</dd>
              <dd className="activity-note">{hasData ? tile.note : 'no data yet'}</dd>
            </div>
          ))}
        </dl>

        <p className="activity-footer">
          <a href={`${PROFILE_URL}?tab=overview&from=${selectedYear}-01-01&to=${selectedYear}-12-31`} target="_blank" rel="noopener noreferrer">
            github.com/NivaroCodes ({selectedYear})
          </a>
          {updated ? (
            <span>
              {isLive ? 'Live synced' : 'Updated'} <time dateTime={updated}>{formatDate(updated)}</time>
            </span>
          ) : null}
        </p>
      </div>
    </section>
  );
}
