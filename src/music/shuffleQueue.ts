import type { Genre, Track } from "./types";

export type ShuffleBags = Record<Genre, string[]>;

export const createShuffleBags = (): ShuffleBags => ({
  kpop: [],
  bollywood: [],
  bangla: [],
});

function shuffled(ids: string[]) {
  const result = [...ids];
  for (let index = result.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

export function takeNextShuffledTrack(
  tracks: Track[],
  bags: ShuffleBags,
  failed: Set<string>,
  genre: Genre,
  currentId?: string,
) {
  let bag = bags[genre].filter((id) => id !== currentId && !failed.has(id));
  if (!bag.length) {
    bag = shuffled(
      tracks
        .filter((track) => track.genre === genre && track.id !== currentId && !failed.has(track.id))
        .map((track) => track.id),
    );
  }

  const nextId = bag.pop();
  bags[genre] = bag;
  return tracks.find((track) => track.id === nextId)
    ?? tracks.find((track) => track.genre === genre && !failed.has(track.id));
}

export function hasPlayableAlternative(tracks: Track[], failed: Set<string>, track: Track) {
  return tracks.some(
    (candidate) => candidate.genre === track.genre
      && candidate.id !== track.id
      && !failed.has(candidate.id),
  );
}
