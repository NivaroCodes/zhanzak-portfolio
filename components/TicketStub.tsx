'use client';

import { useRef } from 'react';
import Image from 'next/image';
import type { EventEntry } from '../lib/content';
import { formatEventDate } from '../lib/eventDate';
import { useRevealOnce } from '../lib/useRevealOnce';

// A ticket stub with the cropped ticket and an English label. A short scan line uncovers it on enter.
export function TicketStub({ event, ticket }: { event: EventEntry; ticket: NonNullable<EventEntry['ticket']> }) {
  const ref = useRef<HTMLDivElement>(null);
  useRevealOnce(ref, 0.6);

  return (
    <div className="ticket" ref={ref}>
      <div className="ticket-art" data-reveal-item="">
        <Image src={ticket.image} alt={ticket.alt} width={ticket.width} height={ticket.height} unoptimized />
        <span className="ticket-cover" aria-hidden="true" />
        <span className="ticket-scan" aria-hidden="true" />
      </div>
      <p className="ticket-label">
        <span className="ticket-status">{ticket.status}</span>
        <time dateTime={event.date}>{formatEventDate(event.date)}</time>
      </p>
    </div>
  );
}
