'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export type AudioStatus = 'idle' | 'loading' | 'playing' | 'error';

type Graph = { context: AudioContext; element: HTMLAudioElement; analyser: AnalyserNode };

// One audio element and one analyser for all "file" tracks, so only one file can ever play.
export function usePlayback() {
  const [status, setStatus] = useState<AudioStatus>('idle');
  const graphRef = useRef<Graph | null>(null);
  const loadedId = useRef<string | null>(null);
  // Grows on every play and stop, so a late answer from an old play() call is ignored.
  const request = useRef(0);

  // Browsers allow audio only after a user gesture, so call this from a click.
  const createGraph = (): Graph => {
    const element = new Audio();
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.75;
    context.createMediaElementSource(element).connect(analyser);
    analyser.connect(context.destination);

    // These also cover the media keys and the end of the track.
    element.addEventListener('playing', () => setStatus('playing'));
    element.addEventListener('pause', () => {
      if (element.paused) setStatus((s) => (s === 'playing' ? 'idle' : s));
    });
    element.addEventListener('error', () => {
      if (element.getAttribute('src')) setStatus('error');
    });

    return { context, element, analyser };
  };

  const play = useCallback(async (id: string, src: string) => {
    const graph = (graphRef.current ??= createGraph());
    const current = ++request.current;
    setStatus('loading');
    void graph.context.resume();
    // A new track starts from the beginning. The same track resumes where it paused.
    if (loadedId.current !== id || graph.element.error) {
      loadedId.current = id;
      graph.element.src = src;
    }
    try {
      await graph.element.play();
      if (current === request.current) setStatus('playing');
    } catch {
      if (current === request.current) setStatus('error');
    }
  }, []);

  const stop = useCallback(() => {
    request.current += 1;
    graphRef.current?.element.pause();
    setStatus('idle');
  }, []);

  const getAnalyser = useCallback(() => graphRef.current?.analyser ?? null, []);

  // Leaving the page stops the music and frees the audio device.
  useEffect(
    () => () => {
      const graph = graphRef.current;
      if (!graph) return;
      graph.element.pause();
      graph.element.removeAttribute('src');
      void graph.context.close();
      graphRef.current = null;
      loadedId.current = null;
    },
    [],
  );

  return { status, play, stop, getAnalyser };
}
