const CACHE_NAME = "sahara-vinyl-audio-v1";
const EXTRACTION_ENDPOINT = import.meta.env.DEV
  ? "/api/audio/extract"
  : new URL("api/audio/extract.php", document.baseURI).toString();

function cacheKey(trackId: string) {
  return new Request(`${location.origin}/__vinyl_audio__/${encodeURIComponent(trackId)}`);
}

export class UnavailableTrackError extends Error {}

export async function getTrackAudio(
  trackId: string,
  sourceUrl: string,
  signal?: AbortSignal,
): Promise<Blob> {
  const cache = await window.caches?.open(CACHE_NAME).catch(() => undefined);
  const key = cacheKey(trackId);
  const cached = await cache?.match(key).catch(() => undefined);
  if (cached?.headers.get("Content-Type")?.startsWith("audio/")) return cached.blob();

  const response = await fetch(EXTRACTION_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ trackId, url: sourceUrl }),
    signal,
  });

  if (!response.ok) {
    const message = await response.text();
    if (response.status === 502 && message === "This track is unavailable.") throw new UnavailableTrackError(message);
    throw new Error(message || `Audio extraction failed (${response.status})`);
  }

  if (!response.headers.get("Content-Type")?.startsWith("audio/")) throw new Error("Audio service unavailable.");
  const audio = await response.blob();
  if (!audio.size) throw new Error("The audio service returned an empty file.");
  void cache?.put(
    key,
    new Response(audio, {
      headers: { "Content-Type": audio.type || "audio/mpeg" },
    }),
  ).catch(() => { /* Playback works even when browser storage is full. */ });
  return audio;
}
