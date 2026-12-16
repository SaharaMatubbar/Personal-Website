import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import catalogueData from "./catalogue.json";
import { getTrackAudio } from "./audioCache";
import type { Genre, Track } from "./types";
type PlayerState = "collapsed" | "compact" | "expanded";
type Music = {
  tracks: Track[];
  track: Track;
  genre: Genre;
  playing: boolean;
  playerVisible: boolean;
  ready: boolean;
  volume: number;
  progress: number;
  duration: number;
  loading: boolean;
  error: string;
  view: PlayerState;
  queue: Track[];
  favorites: string[];
  recent: string[];
  shuffle: boolean;
  repeat: "off" | "track" | "collection";
  setGenre: (g: Genre) => void;
  select: (t: Track) => void;
  toggle: () => void;
  closePlayer: () => void;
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
const tracks = (catalogueData as Track[]).filter((track) => track.verified);
const C = createContext<Music | null>(null);
export function MusicProvider({ children }: { children: React.ReactNode }) {
  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem("sahara-vinyl") || "{}");
    } catch {
      return {};
    }
  })();
  const [genre, setGenreState] = useState<Genre>(saved.genre || "kpop"),
    [track, setTrack] = useState<Track>(
      () => tracks.find((t) => t.id === saved.track) || tracks[0],
    ),
    [playing, setPlaying] = useState(false),
    [playerVisible, setPlayerVisible] = useState(false),
    [ready, setReady] = useState(false),
    [volume, setVolumeState] = useState(saved.volume ?? 70),
    [progress, setProgress] = useState<number>(saved.progress || 0),
    [duration, setDuration] = useState(0),
    [loading, setLoading] = useState(false),
    [error, setError] = useState(""),
    [view, setView] = useState<PlayerState>(saved.view || "collapsed"),
    [queue, setQueue] = useState<Track[]>([]),
    [favorites, setFavorites] = useState<string[]>(saved.favorites || []),
    [recent, setRecent] = useState<string[]>(saved.recent || []),
    [shuffle, setShuffle] = useState(!!saved.shuffle),
    [repeat, setRepeat] = useState<"off" | "track" | "collection">(
      saved.repeat || "off",
    );
  const selected = useRef(track),
    shuffleBags = useRef<Record<Genre, string[]>>({ kpop: [], bollywood: [], bangla: [] }),
    audio = useRef<HTMLAudioElement | null>(null),
    objectUrl = useRef(""),
    test = useRef(new URLSearchParams(location.search).has("musicTest"));
  if (!audio.current && typeof Audio !== "undefined") audio.current = new Audio();
  useEffect(() => {
    selected.current = track;
  }, [track]);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    const player = audio.current;
    if (!player || test.current || !playerVisible) return;
    const controller = new AbortController();
    let disposed = false;
    setLoading(true);
    setError("");
    getTrackAudio(track.id, track.officialUrl, controller.signal)
      .then((blob) => {
        if (disposed) return;
        if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
        objectUrl.current = URL.createObjectURL(blob);
        player.src = objectUrl.current;
        player.volume = volume / 100;
        setLoading(false);
        if (playing) player.play().catch(() => setPlaying(false));
      })
      .catch((reason: unknown) => {
        if (disposed || controller.signal.aborted) return;
        setLoading(false);
        setPlaying(false);
        setError(reason instanceof Error ? reason.message : "Unable to load audio.");
      });
    return () => {
      disposed = true;
      controller.abort();
    };
  }, [track, playerVisible]);
  useEffect(() => {
    const player = audio.current;
    if (!player || test.current) return;
    player.volume = volume / 100;
  }, [volume]);
  useEffect(() => {
    const player = audio.current;
    if (!player || test.current || loading || !player.src) return;
    if (playing) player.play().catch(() => setPlaying(false));
    else player.pause();
  }, [playing, loading]);
  useEffect(() => {
    const player = audio.current;
    if (!player || test.current) return;
    const update = () => setProgress(player.currentTime || 0);
    const metadata = () => setDuration(Number.isFinite(player.duration) ? player.duration : 0);
    const ended = () => next();
    player.addEventListener("timeupdate", update);
    player.addEventListener("loadedmetadata", metadata);
    player.addEventListener("ended", ended);
    return () => {
      player.removeEventListener("timeupdate", update);
      player.removeEventListener("loadedmetadata", metadata);
      player.removeEventListener("ended", ended);
      player.pause();
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    };
  }, []);
  useEffect(() => {
    const id = setInterval(() => {
      if (test.current) {
        if (playing) setProgress((p) => p + 0.25);
      }
    }, 250);
    return () => clearInterval(id);
  }, [playing]);
  useEffect(() => {
    localStorage.setItem(
      "sahara-vinyl",
      JSON.stringify({
        genre,
        track: track.id,
        volume,
        progress,
        view,
        favorites,
        recent,
        shuffle,
        repeat,
      }),
    );
  }, [
    genre,
    track,
    volume,
    progress,
    view,
    favorites,
    recent,
    shuffle,
    repeat,
  ]);
  const genreTracks = useMemo(
    () => tracks.filter((t) => t.genre === genre),
    [genre],
  );
  const choose = (t: Track) => {
    setTrack(t);
    setGenreState(t.genre);
    setProgress(0);
    setRecent((r) => [t.id, ...r.filter((x) => x !== t.id)].slice(0, 12));
    setPlayerVisible(true);
    setPlaying(true);
  };
  const shuffledTrack = (targetGenre: Genre, currentId?: string) => {
    let bag = shuffleBags.current[targetGenre].filter((id) => id !== currentId);
    if (!bag.length) {
      bag = tracks
        .filter((candidate) => candidate.genre === targetGenre && candidate.id !== currentId)
        .map((candidate) => candidate.id);
      for (let index = bag.length - 1; index > 0; index--) {
        const swap = Math.floor(Math.random() * (index + 1));
        [bag[index], bag[swap]] = [bag[swap], bag[index]];
      }
    }
    const id = bag.pop();
    shuffleBags.current[targetGenre] = bag;
    return tracks.find((candidate) => candidate.id === id)
      || tracks.find((candidate) => candidate.genre === targetGenre)!;
  };
  const next = () => {
    if (repeat === "track") {
      choose(selected.current);
      return;
    }
    if (queue.length) {
      const [first, ...rest] = queue;
      setQueue(rest);
      choose(first);
      return;
    }
    choose(shuffledTrack(selected.current.genre, selected.current.id));
  };
  const previous = () => {
    const list = tracks.filter((t) => t.genre === track.genre),
      i = list.findIndex((t) => t.id === track.id);
    choose(list[(i - 1 + list.length) % list.length]);
  };
  const toggle = () => {
    if (!ready) return;
    setPlayerVisible(true);
    setPlaying((value) => !value);
  };
  const closePlayer = () => {
    setPlaying(false);
    setPlayerVisible(false);
  };
  const setGenre = (g: Genre) => {
    setGenreState(g);
    shuffleBags.current[g] = [];
    choose(shuffledTrack(g));
  };
  const seek = (n: number) => {
    if (audio.current && !test.current) audio.current.currentTime = n;
    setProgress(n);
  };
  const setVolume = (n: number) => {
    setVolumeState(n);
  };
  const value = {
    tracks,
    track,
    genre,
    playing,
    playerVisible,
    ready,
    volume,
    progress,
    duration,
    loading,
    error,
    view,
    queue,
    favorites,
    recent,
    shuffle,
    repeat,
    setGenre,
    select: choose,
    toggle,
    closePlayer,
    next,
    previous,
    seek,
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
  const x = useContext(C);
  if (!x) throw Error("MusicProvider missing");
  return x;
};
