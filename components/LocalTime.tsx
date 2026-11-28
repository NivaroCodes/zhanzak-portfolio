'use client';

import { useEffect, useState } from 'react';
import { profile } from '../lib/content';

// The time where the owner is, whatever the timezone of the visitor.
function createFormatter(timeZone: string) {
  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const zone = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'shortOffset' });

  return (date: Date) => {
    // "GMT+5" becomes "UTC+5". A zero offset is just "GMT".
    const name = zone.formatToParts(date).find((part) => part.type === 'timeZoneName')?.value ?? 'GMT';
    const offset = name === 'GMT' ? 'UTC+0' : name.replace('GMT', 'UTC');
    return `Local time: ${clock.format(date)} (${offset})`;
  };
}

export function LocalTime() {
  // Empty until mounted, so the server and the client render the same HTML.
  const [text, setText] = useState('');

  useEffect(() => {
    const format = createFormatter(profile.timezone);
    let timer = 0;
    // Each update is planned for the start of the next second, so no second is skipped.
    const update = () => {
      setText(format(new Date()));
      timer = window.setTimeout(update, 1000 - (Date.now() % 1000));
    };
    update();
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <p className="local-time" suppressHydrationWarning>
      {text}
    </p>
  );
}
