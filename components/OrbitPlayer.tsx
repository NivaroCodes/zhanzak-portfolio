'use client';

import { useEffect, useRef, useState } from 'react';
import { Equalizer, type EqualizerMode } from './Equalizer';
import { OrbitSystem, type Selection } from './OrbitSystem';
import { SpotifyEmbed } from './SpotifyEmbed';
import { StarField } from './StarField';
import { TopFive } from './TopFive';
import { TrackPanel } from './TrackPanel';
import { VinylCore } from './VinylCore';
import { tracks } from '../lib/content';
import { usePlayback } from '../lib/usePlayback';
import { useSpotifyPlayer } from '../lib/spotifyController';

// The player is on the page from the start, so it needs a first track.
const firstSpotifyTrack = tracks.flatMap((item) => (item.kind === 'spotify' ? [item] : []))[0];

export function OrbitPlayer() {
  const sectionRef = useRef<HTMLElement>(null);
  // Values that change every frame, shared between the layers without rendering React.
  const spinRef = useRef(0);
  const levelRef = useRef(0);
  const [selection, setSelection] = useState<Selection>({ index: 0, request: 0 });
  // Playback has its own state, because selecting a track does not change what plays.
  const [embedIndex, setEmbedIndex] = useState<number | null>(null); // the track that plays in the Spotify player
  const [fileIndex, setFileIndex] = useState<number | null>(null); // the last file that was started
  const { status, play, stop, getAnalyser } = usePlayback();
  const track = tracks[selection.index];
  const embedTrack = embedIndex === null ? null : tracks[embedIndex];
  const spotifyHostRef = useRef<HTMLDivElement>(null);
  const [endCount, setEndCount] = useState(0); // the record flies home when this grows
  const spotify = useSpotifyPlayer(spotifyHostRef, firstSpotifyTrack, {
    // Also covers a press on the play button inside the Spotify player.
    onPlaying: (trackId) => {
      stop();
      setEmbedIndex(tracks.findIndex((item) => item.kind === 'spotify' && item.spotifyTrackId === trackId));
    },
    onStopped: () => setEmbedIndex(null),
    onEnd: () => setEndCount((n) => n + 1),
  });
  const { pause: pauseSpotify } = spotify;

  const fileActive = status === 'playing' || status === 'loading';
  const playingIndex = embedIndex ?? (fileActive ? fileIndex : null);

  // The media keys can resume a paused file. Only one track may play, so the Spotify player pauses.
  useEffect(() => {
    if (status !== 'playing') return;
    pauseSpotify();
    setEmbedIndex(null);
  }, [status, pauseSpotify]);

  const select = (index: number) => setSelection((s) => ({ index, request: s.request + 1 }));

  // Replaces the track that plays now. Call it only from a click handler, and keep it synchronous:
  // the browser lets a track start because of that click.
  const start = (index: number) => {
    const next = tracks[index];
    if (next.kind === 'spotify') {
      stop();
      spotify.play(next);
      setEmbedIndex(index);
    } else {
      pauseSpotify();
      setEmbedIndex(null);
      setFileIndex(index);
      void play(String(next.id), next.src);
    }
  };

  const toggle = () => {
    if (track.kind === 'spotify' && embedIndex === selection.index) {
      pauseSpotify();
      setEmbedIndex(null);
    } else if (track.kind === 'file' && selection.index === fileIndex && fileActive) {
      stop();
    } else {
      start(selection.index);
    }
  };

  const selectAndStart = (index: number) => {
    select(index);
    start(index);
  };

  // The core follows the track that plays. With nothing playing, it shows the selected track.
  const equalizer: EqualizerMode =
    status === 'playing' ? 'live' : embedTrack || (!fileActive && track.kind === 'spotify') ? 'idle' : 'rest';
  const playing = embedIndex !== null || status === 'playing';

  return (
    <>
      <section ref={sectionRef} className="orbit-player" aria-label="Orbit player">
        <StarField spinRef={spinRef} />

        <div className="orbit-system">
          <OrbitSystem
            tracks={tracks}
            selection={selection}
            onSelect={select}
            playingIndex={playingIndex}
            sectionRef={sectionRef}
            spinRef={spinRef}
            levelRef={levelRef}
          >
            <Equalizer mode={equalizer} getAnalyser={getAnalyser} levelRef={levelRef} />
            <VinylCore playing={playing} />
          </OrbitSystem>

          {/* Hidden until it gets keyboard focus, so the focus is never invisible. */}
          <ul className="track-list sr-only" aria-label="All tracks">
            {tracks.map((item, i) => (
              <li key={item.id}>
                <button type="button" aria-current={i === selection.index ? 'true' : undefined} onClick={() => select(i)}>
                  Select {item.title} by {item.artist}
                </button>
              </li>
            ))}
          </ul>
          <p className="orbit-help">Drag or scroll over the orbits to turn them. Pick a satellite to select its track.</p>
        </div>

        <div className="track-panel">
          <TrackPanel
            key={track.id}
            track={track}
            orbit={selection.index + 1}
            // The loading and error messages belong to one file, so other panels do not show them.
            status={selection.index === fileIndex ? status : 'idle'}
            embedOpen={embedIndex === selection.index}
            animate={selection.request > 0}
            onToggle={toggle}
          />
          {playingIndex !== null && playingIndex !== selection.index ? (
            <p className="now-playing">
              Now playing: <strong>{tracks[playingIndex].title}</strong>
            </p>
          ) : null}
          {/* Outside the panel above: that one is new for every track, and a new iframe stops the music. */}
          {firstSpotifyTrack ? (
            <SpotifyEmbed
              title={spotify.track.title}
              spotifyTrackId={spotify.track.spotifyTrackId}
              hostRef={spotifyHostRef}
              failed={spotify.failed}
              blocked={spotify.blocked}
            />
          ) : null}
          <p className="sr-only" role="status">
            Selected: {track.title} by {track.artist}
          </p>
        </div>
      </section>

      <TopFive
        tracks={tracks}
        selectedIndex={selection.index}
        onSelect={selectAndStart}
        playing={playing}
        playingIndex={playingIndex}
        orbitRef={sectionRef}
        endCount={endCount}
      />
    </>
  );
}
