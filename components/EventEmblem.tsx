import type { EventEntry } from '../lib/content';
import { PixelIcon } from '../lib/pixelIcon';
import { EVENT_MASKS } from '../lib/pixelMasks';

// Decorative: the event title beside it names the event.
export function EventEmblem({ event, size }: { event: EventEntry; size: number }) {
  return (
    <PixelIcon
      className="event-emblem"
      mask={EVENT_MASKS[event.emblem]}
      colors={{ '#': event.colour, a: event.accent, w: '#ffffff' }}
      size={size}
    />
  );
}
