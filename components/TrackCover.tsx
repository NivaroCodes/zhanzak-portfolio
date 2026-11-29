import { useState, type CSSProperties } from 'react';
import { PixelTile } from './ProjectCover';
import type { Track } from '../lib/content';

type Props = {
  track: Track;
  url: string | null | undefined; // undefined while loading, null for the pixel tile
  className?: string;
  style?: CSSProperties;
};

// The cover of a track in a pixel frame. The title is always beside it in text, so it is decorative.
export function TrackCover({ track, url, className = '', style }: Props) {
  const [broken, setBroken] = useState(false);
  const ready = url !== undefined;

  return (
    <span className={`track-cover ${className}`.trim()} data-ready={ready} style={style} aria-hidden="true">
      {!ready ? null : url && !broken ? (
        // A plain img: the address is only known in the browser, and Spotify serves it at 300px.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" width={300} height={300} draggable={false} onError={() => setBroken(true)} />
      ) : (
        // The slug picks the colour and the pattern of the tile, so each track keeps its own.
        <PixelTile slug={track.kind === 'spotify' ? track.spotifyTrackId : track.src} title={track.title} />
      )}
    </span>
  );
}
