'use client';

import { useState } from 'react';
import { EventWall } from './EventWall';
import { JourneyTimeline, type JourneyItem } from './JourneyTimeline';
import type { EventEntry } from '../lib/content';

// Switches the Events page between the wall of event cards and the Journey timeline.
export function EventsView({ events, journey }: { events: EventEntry[]; journey: JourneyItem[] }) {
  const [view, setView] = useState<'wall' | 'timeline'>('wall');

  return (
    <>
      <div className="chips" role="group" aria-label="Events view">
        <button
          type="button"
          className={view === 'wall' ? 'btn btn-primary chip' : 'btn chip'}
          aria-pressed={view === 'wall'}
          onClick={() => setView('wall')}
        >
          Wall
        </button>
        <button
          type="button"
          className={view === 'timeline' ? 'btn btn-primary chip' : 'btn chip'}
          aria-pressed={view === 'timeline'}
          onClick={() => setView('timeline')}
        >
          Timeline
        </button>
      </div>
      {view === 'wall' ? <EventWall events={events} /> : <JourneyTimeline items={journey} />}
    </>
  );
}
