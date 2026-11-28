import type { Metadata } from 'next';
import { EventWall } from '../../components/EventWall';
import { events } from '../../lib/content';

export const metadata: Metadata = {
  title: 'Events — Zhanzak Muhammed',
};

export default function EventsPage() {
  // The newest event comes first. ISO dates sort as text.
  const sorted = [...events].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="container page-wrap">
      <h1 className="block-title page-title">Events</h1>
      <EventWall events={sorted} />
    </div>
  );
}
