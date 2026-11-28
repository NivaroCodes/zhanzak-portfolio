import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { EventEmblem } from '../../../components/EventEmblem';
import { EventPhotos } from '../../../components/EventPhotos';
import { TicketStub } from '../../../components/TicketStub';
import { events } from '../../../lib/content';
import { formatEventDate } from '../../../lib/eventDate';

type Props = { params: Promise<{ slug: string }> };

const findEvent = (slug: string) => events.find((e) => e.slug === slug);

export function generateStaticParams() {
  return events.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const event = findEvent((await params).slug);
  return { title: `${event?.title ?? 'Page not found'} — Zhanzak Muhammed` };
}

export default async function EventPage({ params }: Props) {
  const event = findEvent((await params).slug);
  if (!event) notFound();

  return (
    <article className="container page-wrap detail">
      <Link className="back-link" href="/events">
        ← All events
      </Link>
      <header className="detail-head">
        <div className="event-title-row">
          <span className="event-emblem-tile" style={{ borderColor: event.colour }}>
            <EventEmblem event={event} size={64} />
          </span>
          <h1 className="event-title">{event.title}</h1>
        </div>
        <ul className="event-chips">
          <li className="tag">
            <time dateTime={event.date}>{formatEventDate(event.date)}</time>
          </li>
          {event.time ? <li className="tag">{event.time}</li> : null}
          {event.duration ? <li className="tag">{event.duration}</li> : null}
          <li className="tag">{event.location}</li>
          <li className="tag">{event.role}</li>
          {event.admission ? <li className="tag">Admission: {event.admission.toLowerCase()}</li> : null}
        </ul>
        {event.speaker ? (
          <p className="event-speaker">
            Speaker: {event.speaker.name}, {event.speaker.role}
          </p>
        ) : null}
      </header>

      <section className="event-section event-text" aria-labelledby="summary-title">
        <h2 className="sub-title" id="summary-title">
          Summary
        </h2>
        <p>{event.summary}</p>
      </section>

      {event.highlights.length ? (
        <section className="event-section event-text" aria-labelledby="highlights-title">
          <h2 className="sub-title" id="highlights-title">
            Highlights
          </h2>
          <ul>
            {event.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {event.posts.length ? (
        <section className="event-section event-text" aria-labelledby="posts-title">
          <h2 className="sub-title" id="posts-title">
            Posts
          </h2>
          <div className="event-posts">
            {event.posts.map((post) => (
              <p className="event-post" key={post}>
                {post}
              </p>
            ))}
          </div>
        </section>
      ) : null}

      {event.program.length ? (
        <section className="event-section event-text" aria-labelledby="programme-title">
          <h2 className="sub-title" id="programme-title">
            Programme
          </h2>
          <ol className="event-programme">
            {event.program.map((session) => (
              <li key={session.time}>
                <span className="event-programme-time">{session.time}</span>
                <span>{session.title}</span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {event.photos.length ? (
        <section className="event-section" aria-labelledby="photos-title">
          <h2 className="sub-title" id="photos-title">
            Photos
          </h2>
          <EventPhotos photos={event.photos} />
        </section>
      ) : null}

      {event.ticket ? (
        <section className="event-section" aria-labelledby="ticket-title">
          <h2 className="sub-title" id="ticket-title">
            Ticket
          </h2>
          <TicketStub event={event} ticket={event.ticket} />
        </section>
      ) : null}
    </article>
  );
}
