import { TransitionLink as Link } from './PageTransition';
import { formatEventDate } from '../lib/eventDate';

export type JourneyItem = {
  key: string;
  date: string; // ISO
  title: string;
  kind: 'Event' | 'Hackathon';
  meta: string;
  href: string;
};

// One vertical line with a dot for each event or hackathon, newest first. A year label starts each new year.
export function JourneyTimeline({ items }: { items: JourneyItem[] }) {
  let previousYear = '';

  return (
    <ol className="journey" aria-label="Timeline of events and hackathons">
      {items.map((item) => {
        const year = item.date.slice(0, 4);
        const showYear = year !== previousYear;
        previousYear = year;

        return (
          <li className="journey-item" key={item.key}>
            {showYear ? <p className="journey-year pixel">{year}</p> : null}
            <div className="journey-row">
              <time dateTime={item.date}>{formatEventDate(item.date)}</time>
              <span className={`tag journey-kind journey-kind--${item.kind.toLowerCase()}`}>{item.kind}</span>
            </div>
            <Link className="journey-title" href={item.href}>
              {item.title}
            </Link>
            {item.meta ? <p className="journey-meta">{item.meta}</p> : null}
          </li>
        );
      })}
    </ol>
  );
}
