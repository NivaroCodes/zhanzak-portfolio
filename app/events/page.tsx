import type { Metadata } from 'next';
import { EventsView } from '../../components/EventsView';
import type { JourneyItem } from '../../components/JourneyTimeline';
import { certificates, events } from '../../lib/content';

export const metadata: Metadata = {
  title: 'Events — Zhanzak Muhammed',
};

export default function EventsPage() {
  // The newest event comes first. ISO dates sort as text.
  const sorted = [...events].sort((a, b) => b.date.localeCompare(a.date));

  const journey: JourneyItem[] = [
    ...events.map((event) => ({
      key: `event-${event.slug}`,
      date: event.date,
      title: event.title,
      kind: 'Event' as const,
      meta: event.location,
      href: `/events/${event.slug}`,
    })),
    ...certificates.flatMap((cert) =>
      cert.startDate
        ? [
            {
              key: `hackathon-${cert.title}`,
              date: cert.startDate,
              title: cert.event,
              kind: 'Hackathon' as const,
              meta: cert.dates ?? '',
              href: '/hall-of-fame',
            },
          ]
        : [],
    ),
  ].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="container page-wrap">
      <h1 className="block-title page-title">Events</h1>
      <EventsView events={sorted} journey={journey} />
    </div>
  );
}
