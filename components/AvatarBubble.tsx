'use client';

import { useEffect, useState } from 'react';

// Short lines that rotate in a speech bubble above the avatar. Edit them freely.
const PHRASES = ['Ready to ship.', 'Pixels first, then code.', 'Building AI, one step at a time.'];

export function AvatarBubble() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % PHRASES.length), 4000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <p className="avatar-bubble" key={index}>
      {PHRASES[index]}
    </p>
  );
}
