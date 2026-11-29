'use client';

import { useRef } from 'react';
import type { EventPhoto } from '../lib/content';
import { useRevealOnce } from '../lib/useRevealOnce';

// Photos in polaroid frames. On entering the view, each one slides in as pixels, and then turns sharp.
// Below 640px this is a strip that scrolls sideways, so it can take the keyboard focus.
export function EventPhotos({ photos }: { photos: EventPhoto[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useRevealOnce(ref, 0.2);

  return (
    <div className="photo-strip" ref={ref} role="region" aria-label="Event photos" tabIndex={0}>
      <ul>
        {photos.map((photo) => (
          <li className="photo" data-reveal-item="" key={photo.src}>
            <div className="polaroid">
              <div className="polaroid-art" style={{ aspectRatio: `${photo.width} / ${photo.height}` }}>
                <img
                  className="polaroid-pixel"
                  src={photo.src.replace(/\.webp$/, '-pixel.webp')}
                  alt=""
                  width={24}
                  height={Math.round((24 * photo.height) / photo.width)}
                />
                {/* Small screens get a 720px copy (scripts/make-event-photos.mjs). */}
                <picture>
                  <source media="(max-width: 820px)" srcSet={photo.src.replace(/\.webp$/, '-720.webp')} />
                  <img
                    className="polaroid-full"
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    loading="lazy"
                  />
                </picture>
                <span className="polaroid-scan" aria-hidden="true" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
