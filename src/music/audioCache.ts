const CACHE_NAME = "sahara-vinyl-audio-v1";
const EXTRACTION_ENDPOINT = import.meta.env.DEV
  ? "/api/audio/extract"
  : new URL("api/audio/extract.php", document.baseURI).toString();

function cacheKey(trackId: string) {
  return new Request(`${location.origin}/__vinyl_audio__/${encodeURIComponent(trackId)}`);
}

export async function getTrackAudio(
  trackId: string,
  sourceUrl: string,
  signal?: AbortSignal,
): Promise<Blob> {
  const cache = await caches.open(CACHE_NAME);
  const key = cacheKey(trackId);
  const cached = await cache.match(key);
  if (cached) return cached.blob();

  const response = await fetch(EXTRACTION_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ trackId, url: sourceUrl }),
    signal,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Audio extraction failed (${response.status})`);
  }

  const audio = await response.blob();
  if (!audio.size) throw new Error("The audio service returned an empty file.");
  await cache.put(
    key,
    new Response(audio, {
      headers: { "Content-Type": audio.type || "audio/mpeg" },
    }),
  );
  return audio;
}
