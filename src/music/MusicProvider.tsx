import { createContext, useContext, useEffect, useRef, useState } from "react";
import catalogueData from "./catalogue.json";
import type { Genre, Track } from "./types";
type PlayerState = "collapsed" | "compact" | "expanded";
type Music = {
  tracks: Track[];
  track: Track;
  genre: Genre;
  playing: boolean;
  ready: boolean;
  volume: number;
  progress: number;
  duration: number;
  view: PlayerState;
  queue: Track[];
  favorites: string[];
  recent: string[];
  shuffle: boolean;
  repeat: "off" | "track" | "collection";
  setGenre: (g: Genre) => void;
  select: (t: Track) => void;
  toggle: () => void;
  next: () => void;
  previous: () => void;
  seek: (n: number) => void;
  setVolume: (n: number) => void;
  setView: (v: PlayerState) => void;
  toggleFavorite: (id: string) => void;
  setShuffle: (v: boolean) => void;
  cycleRepeat: () => void;
  addQueue: (t: Track) => void;
};
const tracks = catalogueData as Track[],
  C = createContext<Music | null>(null);
export function MusicProvider({ children }: { children: React.ReactNode }) {
  const saved = (() => {
      try {
        return JSON.parse(localStorage.getItem("sahara-vinyl") || "{}");
      } catch {
        return {};
      }
    })(),
    test = useRef(new URLSearchParams(location.search).has("musicTest")),
    [genre, setGenreState] = useState<Genre>(saved.genre || "kpop"),
    [track, setTrack] = useState<Track>(
      () => tracks.find((t) => t.id === saved.track) || tracks[0],
    ),
    [playing, setPlaying] = useState(false),
    [progress, setProgress] = useState(0),
    [queue, setQueue] = useState<Track[]>([]),
    [favorites, setFavorites] = useState<string[]>(saved.favorites || []),
    [recent, setRecent] = useState<string[]>(saved.recent || []),
    [shuffle, setShuffle] = useState(!!saved.shuffle),
    [repeat, setRepeat] = useState<"off" | "track" | "collection">(
      saved.repeat || "off",
    ),
    [volume, setVolume] = useState(saved.volume ?? 70),
    [view, setView] = useState<PlayerState>("collapsed");
  useEffect(() => {
    if (!test.current || !playing) return;
    const timer = setInterval(() => setProgress((p) => p + 0.25), 250);
    return () => clearInterval(timer);
  }, [playing]);
  useEffect(() => {
    localStorage.setItem(
      "sahara-vinyl",
      JSON.stringify({
        genre,
        track: track.id,
        favorites,
        recent,
        shuffle,
        repeat,
        volume,
      }),
    );
  }, [genre, track, favorites, recent, shuffle, repeat, volume]);
  const choose = (t: Track) => {
      setTrack(t);
      setGenreState(t.genre);
      setProgress(0);
      setRecent((r) => [t.id, ...r.filter((x) => x !== t.id)].slice(0, 12));
    },
    next = () => {
      const list = tracks.filter((t) => t.genre === genre),
        i = list.findIndex((t) => t.id === track.id);
      choose(list[(i + 1) % list.length]);
    },
    previous = () => {
      const list = tracks.filter((t) => t.genre === genre),
        i = list.findIndex((t) => t.id === track.id);
      choose(list[(i - 1 + list.length) % list.length]);
    },
    toggle = () => {
      if (test.current) {
        setPlaying((p) => !p);
        return;
      }
      window.open(track.officialUrl, "_blank", "noopener,noreferrer");
    },
    setGenre = (g: Genre) => choose(tracks.find((t) => t.genre === g)!);
  const value = {
    tracks,
    track,
    genre,
    playing,
    ready: true,
    volume,
    progress,
    duration: 0,
    view,
    queue,
    favorites,
    recent,
    shuffle,
    repeat,
    setGenre,
    select: choose,
    toggle,
    next,
    previous,
    seek: (_n: number) => {},
    setVolume,
    setView,
    toggleFavorite: (id: string) =>
      setFavorites((f) =>
        f.includes(id) ? f.filter((x) => x !== id) : [...f, id],
      ),
    setShuffle,
    cycleRepeat: () =>
      setRepeat((r) =>
        r === "off" ? "track" : r === "track" ? "collection" : "off",
      ),
    addQueue: (t: Track) => setQueue((q) => [...q, t]),
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}
export const useMusic = () => {
  const value = useContext(C);
  if (!value) throw Error("MusicProvider missing");
  return value;
};
