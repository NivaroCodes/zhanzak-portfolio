'use client';

import { useEffect, useRef, type RefObject } from 'react';

const ORIGIN = 'https://open.spotify.com';
const END_SLACK_MS = 250; // a position this close to the duration is the end
const NEAR_END_MS = 1500; // for a player that jumps back to 0 before it reports the full duration

type PlaybackState = {
  position: number; // ms
  duration: number; // ms, 0 while the track loads
  isPaused: boolean;
  isBuffering: boolean;
};

/**
 * Calls onEnd when the track in the Spotify player inside "containerRef" ends.
 *
 * The player posts the same "ready" and "playback_update" messages that the Spotify iFrame API
 * listens to. The API itself cannot be used here: createController() replaces an element with its
 * own iframe, so it cannot attach to the iframe of <SpotifyEmbed>. This reads the messages of
 * that iframe instead, and answers "ready" the same way the API does.
 */
export function useSpotifyEnd(
  containerRef: RefObject<HTMLElement | null>,
  trackId: string | null, // the Spotify ID in the open player, or null with no player
  onEnd: () => void,
) {
  const callback = useRef(onEnd);

  useEffect(() => {
    callback.current = onEnd;
  });

  useEffect(() => {
    if (!trackId) return;
    let previous: PlaybackState | null = null;
    let ended = false;

    const onMessage = (e: MessageEvent) => {
      if (e.origin !== ORIGIN) return;
      const frame = containerRef.current?.querySelector<HTMLIFrameElement>('iframe.track-embed');
      if (!frame || e.source !== frame.contentWindow) return;

      if (e.data?.type === 'ready') {
        frame.contentWindow?.postMessage({ command: 'load_complete_ack' }, ORIGIN);
        return;
      }
      if (e.data?.type !== 'playback_update') return;
      const state = e.data.payload as PlaybackState | undefined;
      if (!state || !(state.duration > 0)) return;

      const atEnd = state.position >= state.duration - END_SLACK_MS;
      const rewound =
        state.isPaused &&
        state.position === 0 &&
        previous !== null &&
        !previous.isPaused &&
        previous.position >= previous.duration - NEAR_END_MS;
      previous = state;

      if (atEnd || rewound) {
        // The player repeats its last update, so one end is reported once.
        if (!ended) {
          ended = true;
          callback.current();
        }
      } else if (state.position > 0) {
        ended = false; // the track plays again
      }
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [containerRef, trackId]);
}
