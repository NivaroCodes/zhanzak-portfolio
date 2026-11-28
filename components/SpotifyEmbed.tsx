const SPOTIFY_PLACEHOLDER = 'REPLACE_WITH_SPOTIFY_TRACK_ID';

export function SpotifyEmbed({ title, spotifyTrackId }: { title: string; spotifyTrackId: string }) {
  return (
    <div>
      <iframe
        className="track-embed"
        src={`https://open.spotify.com/embed/track/${spotifyTrackId}`}
        title={`Spotify player: ${title}`}
        width="100%"
        height="152"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      />
      {spotifyTrackId === SPOTIFY_PLACEHOLDER ? (
        <p className="track-note">[Placeholder] Add a real Spotify track ID in lib/content.ts.</p>
      ) : null}
    </div>
  );
}
