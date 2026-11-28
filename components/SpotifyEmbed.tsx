import type { RefObject } from 'react';

type Props = {
  title: string;
  spotifyTrackId: string;
  hostRef: RefObject<HTMLDivElement | null>; // the Spotify controller puts its iframe here
  failed: boolean; // the controller script did not load
  blocked: boolean; // the track did not start
};

export function SpotifyEmbed({ title, spotifyTrackId, hostRef, failed, blocked }: Props) {
  return (
    <div>
      <div className="track-embed-slot">
        <div ref={hostRef} />
        {failed ? (
          <iframe
            className="track-embed"
            src={`https://open.spotify.com/embed/track/${spotifyTrackId}`}
            title={`Spotify player: ${title}`}
            width="100%"
            height="152"
            allow="autoplay; encrypted-media; clipboard-write; fullscreen; picture-in-picture"
          />
        ) : null}
      </div>
      <p className="track-note" role="status">
        {blocked ? 'Press play in the Spotify player below.' : null}
      </p>
    </div>
  );
}
