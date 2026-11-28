import { useEffect, useState } from 'react';
import type { Track } from './content';

// Track covers come from Spotify's oEmbed endpoint at runtime. No image is stored in the project.

const TIMEOUT_MS = 8000; // a request that hangs ends with the pixel tile

// One entry per Spotify ID, kept in memory until the page is reloaded. Failures are kept too.
const cache = new Map<string, Promise<string | null>>();

// Resolves only when the image itself loads, so a blocked image CDN also gives the pixel tile.
function preload(url: string) {
  return new Promise<string | null>((resolve) => {
    const image = new Image();
    const timer = window.setTimeout(() => resolve(null), TIMEOUT_MS);
    const done = (result: string | null) => {
      window.clearTimeout(timer);
      resolve(result);
    };
    image.onload = () => done(url);
    image.onerror = () => done(null);
    image.src = url;
  });
}

async function request(trackId: string): Promise<string | null> {
  const abort = new AbortController();
  const timer = window.setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`https://open.spotify.com/oembed?url=https://open.spotify.com/track/${trackId}`, {
      signal: abort.signal,
    });
    if (!response.ok) return null;
    const data: { thumbnail_url?: unknown } = await response.json();
    const url = data.thumbnail_url;
    return typeof url === 'string' && url ? await preload(url) : null;
  } catch {
    return null; // network error, CORS block, timeout or bad JSON
  } finally {
    window.clearTimeout(timer);
  }
}

function loadCover(track: Track): Promise<string | null> {
  if (track.kind !== 'spotify') return Promise.resolve(null);
  let result = cache.get(track.spotifyTrackId);
  if (!result) {
    result = request(track.spotifyTrackId);
    cache.set(track.spotifyTrackId, result);
  }
  return result;
}

// null until every request has ended, so the covers can appear in one even stagger.
// Then one entry per track: the image URL, or null for the pixel tile.
export function useCovers(tracks: Track[]): (string | null)[] | null {
  const [covers, setCovers] = useState<(string | null)[] | null>(null);

  useEffect(() => {
    let active = true;
    void Promise.all(tracks.map(loadCover)).then((result) => {
      if (active) setCovers(result);
    });
    return () => {
      active = false;
    };
  }, [tracks]);

  return covers;
}
