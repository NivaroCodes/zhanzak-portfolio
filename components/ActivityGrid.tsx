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
import {
  WEEKS,
  buildWeekRows,
  computeStats,
  createLevelScale,
  formatDate,
  monthLabels,
  streakPositions,
  type ContributionData,
} from '../lib/githubStats';

const PROFILE_URL = 'https://github.com/NivaroCodes';
const COLUMN_DELAY = 12; // ms between two columns of the intro
const TOOLTIP_GAP = 8; // px between a cell and its tooltip
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// The layout effect places the tooltip before it is painted. The server has no layout.
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const plural = (count: number, word: string) => `${count.toLocaleString('en-US')} ${word}${count === 1 ? '' : 's'}`;

export function ActivityGrid({ data }: { data: ContributionData }) {
  const { days, generatedAt } = data;
  const updated = generatedAt?.slice(0, 10) ?? null;
  const hasData = updated !== null && days.length > 0;

  const model = useMemo(() => {
    const rows = buildWeekRows(days);
    return {
      rows,
      months: monthLabels(rows),
      level: createLevelScale(days),
      streaks: streakPositions(days),
      // The streaks are counted as of the day of the last update, not the day of the visit.
      // Without an update date there is no data to show, so any valid date will do.
      stats: computeStats(days, updated ?? '1970-01-01'),
      byDate: new Map(days.map((day) => [day.date, day])),
    };
  }, [days, updated]);

  const boardRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const skipFocusOpen = useRef(false);

  const lastDate = days.reduce((last, day) => (day.date > last ? day.date : last), '');
  const [cursor, setCursor] = useState(lastDate); // the one cell that Tab can reach
  const [open, setOpen] = useState<string | null>(null); // the cell with the tooltip
  // Set after mount: the page is built ahead of time, so only the browser knows today.
  const [today, setToday] = useState('');

  useEffect(() => setToday(new Date().toISOString().slice(0, 10)), []);

  // On a narrow screen the grid scrolls, and starts at the newest week.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (scroller) scroller.scrollLeft = scroller.scrollWidth;
  }, []);

  // The columns fade in the first time the grid enters the viewport.
  useEffect(() => {
    const grid = gridRef.current;
    const scroller = scrollerRef.current;
    if (!grid || !scroller || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // 365 animations at once are too heavy for most touch devices, so they get the finished grid.
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    grid.classList.add('is-armed');
    // The scroller is observed, because the grid itself can be much wider than the screen.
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

  // Places the tooltip above its cell, inside the board. Small screens use a bottom sheet, set by the CSS.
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

  // Closes the tooltip. If the focus was inside it, the focus goes back to the cell.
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

  // A window listener, so Escape also closes a tooltip that was opened by the pointer.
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
    // Also at an edge, so the page does not scroll under the focus.
    e.preventDefault();
    const next = targets[e.key]();
    if (next) cellFor(next)?.focus();
  };

  // Hides the tooltip when the focus leaves both the cell and the tooltip.
  const onBlur = (e: FocusEvent<HTMLElement>) => {
    if (!tooltipRef.current?.contains(e.relatedTarget)) setOpen(null);
  };

  // When the pointer leaves, the tooltip goes back to the focused cell, if there is one.
  const onPointerLeave = () => {
    const focused = document.activeElement as HTMLElement | null;
    const isCell = focused !== null && (gridRef.current?.contains(focused) ?? false);
    setOpen(isCell && focused.matches(':focus-visible') ? (focused.dataset.date ?? null) : null);
  };

  const openDay = open ? model.byDate.get(open) : undefined;
  const streak = open ? model.streaks.get(open) : undefined;
  const { stats } = model;

  const tiles = [
    { label: 'Total', value: stats.total.toLocaleString('en-US'), note: 'last 12 months' },
    { label: 'Current streak', value: plural(stats.currentStreak, 'day'), note: 'as of last update' },
    { label: 'Longest streak', value: plural(stats.longestStreak, 'day'), note: 'last 12 months' },
    {
      label: 'Busiest day',
      value: stats.busiestDay ? formatDate(stats.busiestDay.date) : '—',
      note: stats.busiestDay ? plural(stats.busiestDay.count, 'contribution') : 'no activity yet',
    },
  ];

  return (
    <section className="block activity">
      <div className="container">
        <PixelTitle
          parts={[{ text: 'COMMIT LOG ' }, { text: '// 12 MONTHS', accent: true }]}
          after={<span className="activity-cursor" aria-hidden="true" />}
        />

        <div className="activity-board" ref={boardRef}>
          <div className="activity-panel">
            {hasData ? (
              <div className="activity-scroller" ref={scrollerRef}>
                <div className="activity-canvas">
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
                    aria-label="GitHub contributions per day, last 12 months. Columns are weeks, rows are weekdays."
                    aria-rowcount={7}
                    aria-colcount={WEEKS}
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
                              aria-colindex={column + 1}
                              aria-label={`${formatDate(day.date)}: ${plural(day.count, 'contribution')}`}
                              aria-describedby={open === day.date ? 'activity-tooltip' : undefined}
                              tabIndex={cursor === day.date ? 0 : -1}
                              // A touch that starts a sideways scroll must not open the sheet.
                              onPointerEnter={(e) => {
                                if (e.pointerType === 'mouse') setOpen(day.date);
                              }}
                              // Enter, Space and taps arrive here. Some browsers do not focus a tapped button.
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
            ) : (
              <p className="activity-notice">No contribution data yet.</p>
            )}
          </div>

          {openDay ? (
            <div
              className="activity-tooltip"
              ref={tooltipRef}
              // Keeps the focus on the cell, so a press here does not close the tooltip before the click.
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
          <a href={PROFILE_URL} target="_blank" rel="noopener noreferrer">
            github.com/NivaroCodes
          </a>
          {updated ? (
            <span>
              Updated <time dateTime={updated}>{formatDate(updated)}</time>
            </span>
          ) : null}
        </p>
      </div>
    </section>
  );
}
