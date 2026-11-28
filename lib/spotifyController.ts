'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

const API_SRC = 'https://open.spotify.com/embed/iframe-api/v1';
const API_TIMEOUT_MS = 10000;
const START_TIMEOUT_MS = 1500; // with no playback by then, the user is asked to press play in the player
const EMBED_HEIGHT = 152;
const END_SLACK_MS = 250; // a position this close to the duration is the end
const NEAR_END_MS = 1500; // for a player that jumps back to 0 before it reports the full duration

type PlaybackState = {
  position: number; // ms
  duration: number; // ms, 0 while the track loads
  isPaused: boolean;
  isBuffering: boolean;
};

type SpotifyController = {
  loadUri: (uri: string) => void;
  play: () => void;
  pause: () => void;
  destroy: () => void;
  addListener: (event: 'ready' | 'playback_update', handler: (e: { data: unknown }) => void) => void;
};

type SpotifyIframeApi = {
  createController: (
    element: HTMLElement,
    options: { uri: string; width: string; height: number },
    callback: (controller: SpotifyController) => void,
  ) => void;
};

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyIframeApi) => void;
  }
}

// The script runs once per page load. Later visits to the Music page get the same object.
let apiPromise: Promise<SpotifyIframeApi> | null = null;

function loadSpotifyApi() {
  apiPromise ??= new Promise<SpotifyIframeApi>((resolve, reject) => {
    const script = document.createElement('script');
    const fail = () => {
      window.clearTimeout(timer);
      script.remove();
      apiPromise = null; // the next visit tries again
      reject(new Error('The Spotify IFrame API did not load.'));
    };
    const timer = window.setTimeout(fail, API_TIMEOUT_MS);
    // Set before the script is added: the API calls it when it is ready.
    window.onSpotifyIframeApiReady = (api) => {
      window.clearTimeout(timer);
      resolve(api);
    };
    script.src = API_SRC;
    script.async = true;
    script.onerror = fail;
    document.body.appendChild(script);
  });
  return apiPromise;
}

export type SpotifyTrack = { title: string; spotifyTrackId: string; durationSeconds: number | null };

type Handlers = {
  onPlaying: (trackId: string) => void;
  onStopped: () => void; // paused, or the browser did not let the track start
  onEnd: () => void;
};

/**
 * Controls the one Spotify player of the Music page. The controller puts its iframe into "hostRef".
 *
 * "play" must be called directly from a click handler. The controller has to exist before the click,
 * so it is created when the page mounts.
 */
export function useSpotifyPlayer(hostRef: RefObject<HTMLDivElement | null>, initial: SpotifyTrack, handlers: Handlers) {
  const [failed, setFailed] = useState(false); // no API: <SpotifyEmbed> shows a plain iframe
  const [blocked, setBlocked] = useState(false);
  const [track, setTrack] = useState(initial); // the track in the player

  const controllerRef = useRef<SpotifyController | null>(null);
  const trackRef = useRef(initial);
  const latest = useRef(handlers);
  const loading = useRef(true); // until the new player page is ready, updates belong to the old one
  const playing = useRef(false);
  const ended = useRef(false);
  const previous = useRef<PlaybackState | null>(null);
  const hasEvents = useRef(false); // true after the first playback_update
  const startTimer = useRef(0);
  const durationTimer = useRef(0);

  useEffect(() => {
    latest.current = handlers;
  });

  const clearTimers = useCallback(() => {
    window.clearTimeout(startTimer.current);
    window.clearTimeout(durationTimer.current);
  }, []);

  const frame = useCallback(
    () => hostRef.current?.parentElement?.querySelector<HTMLIFrameElement>('iframe') ?? null,
    [hostRef],
  );

  const onUpdate = useCallback((state: PlaybackState | undefined) => {
    if (loading.current || !state) return;
    hasEvents.current = true;
    window.clearTimeout(durationTimer.current); // the events report the end
    if (!(state.duration > 0)) return;

    const last = previous.current;
    const atEnd = state.position >= state.duration - END_SLACK_MS;
    const rewound =
      state.isPaused &&
      state.position === 0 &&
      last !== null &&
      !last.isPaused &&
      last.position >= last.duration - NEAR_END_MS;
    previous.current = state;

    if (atEnd || rewound) {
      // The player repeats its last update, so one end is reported once.
      if (!ended.current) {
        ended.current = true;
        latest.current.onEnd();
      }
    } else if (state.position > 0) {
      ended.current = false; // the track plays again
    }

    if (state.isBuffering) return;
    if (!state.isPaused && state.position > 0) {
      window.clearTimeout(startTimer.current);
      setBlocked(false);
      if (!playing.current) {
        playing.current = true;
        latest.current.onPlaying(trackRef.current.spotifyTrackId);
      }
    } else if (state.isPaused && playing.current) {
      playing.current = false;
      latest.current.onStopped();
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    let controller: SpotifyController | null = null;

    loadSpotifyApi().then(
      (api) => {
        const host = hostRef.current;
        if (cancelled || !host) return;
        // createController replaces its element, so it gets one that React does not manage.
        const target = document.createElement('div');
        host.replaceChildren(target);
        // A track that was picked while the script loaded is the first one in the player.
        const first = trackRef.current;
        loading.current = true;
        api.createController(
          target,
          { uri: `spotify:track:${first.spotifyTrackId}`, width: '100%', height: EMBED_HEIGHT },
          (created) => {
            if (cancelled) {
              created.destroy();
              return;
            }
            controller = created;
            controllerRef.current = created;
            const iframe = host.querySelector('iframe');
            if (iframe) {
              iframe.className = 'track-embed';
              iframe.title = `Spotify player: ${trackRef.current.title}`;
              // The API sets "lazy". A player that is off screen must still load the clicked track.
              iframe.loading = 'eager';
              // Without these two, the player cannot start from a click on this page.
              iframe.allow = 'autoplay; encrypted-media; clipboard-write; fullscreen; picture-in-picture';
            }
            created.addListener('ready', () => {
              loading.current = false;
            });
            created.addListener('playback_update', (e) => onUpdate(e.data as PlaybackState | undefined));
          },
        );
      },
      () => {
        if (!cancelled) setFailed(true);
      },
    );

    return () => {
      cancelled = true;
      clearTimers();
      controllerRef.current = null;
      controller?.destroy();
    };
  }, [hostRef, onUpdate, clearTimers]);

  const play = useCallback(
    (next: SpotifyTrack) => {
      clearTimers();
      trackRef.current = next;
      setTrack(next);
      setBlocked(false);
      playing.current = false;
      ended.current = false;
      previous.current = null;

      // No await and no timer before play(): both calls belong to the click.
      const controller = controllerRef.current;
      if (controller) {
        loading.current = true;
        controller.loadUri(`spotify:track:${next.spotifyTrackId}`);
        controller.play();
        const iframe = frame();
        if (iframe) iframe.title = `Spotify player: ${next.title}`;
      }

      startTimer.current = window.setTimeout(() => {
        setBlocked(true);
        latest.current.onStopped();
        frame()?.focus();
      }, START_TIMEOUT_MS);

      // The fallback for a player that sends no events. The first event cancels it.
      if (!hasEvents.current && next.durationSeconds !== null) {
        durationTimer.current = window.setTimeout(() => latest.current.onEnd(), next.durationSeconds * 1000);
      }
    },
    [clearTimers, frame],
  );

  const pause = useCallback(() => {
    clearTimers();
    setBlocked(false);
    playing.current = false;
    controllerRef.current?.pause();
  }, [clearTimers]);

  return { play, pause, failed, blocked, track };
}
