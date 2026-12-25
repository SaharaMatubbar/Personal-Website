import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import catalogueData from "./catalogue.json";
import { getTrackAudio, UnavailableTrackError } from "./audioCache";
import { createShuffleBags, hasPlayableAlternative, takeNextShuffledTrack } from "./shuffleQueue";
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
    [repeat, setRepeat] = useState<"off" | "track" | "collection">(
      saved.repeat || "off",
    );
  const selected = useRef(track),
    shuffleBags = useRef(createShuffleBags()),
    failedTracks = useRef(new Set<string>()),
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
    let skipTimer: number | undefined;
    player.pause();
    player.removeAttribute("src");
    player.load();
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
        failedTracks.current.clear();
      })
      .catch((reason: unknown) => {
        if (disposed || controller.signal.aborted) return;
        setLoading(false);
        if (reason instanceof UnavailableTrackError) failedTracks.current.add(track.id);
        const hasAlternative = hasPlayableAlternative(tracks, failedTracks.current, track);
        if (failedTracks.current.has(track.id) && hasAlternative) {
          setError("Skipping an unavailable song…");
          skipTimer = window.setTimeout(() => choose(shuffledTrack(track.genre, track.id)), 250);
        } else {
          failedTracks.current.clear();
          setPlayerVisible(false);
          setPlaying(false);
          setError(reason instanceof Error ? reason.message : "Unable to load audio.");
        }
      });
    return () => {
      disposed = true;
      clearTimeout(skipTimer);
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
    repeat,
  ]);
  const choose = (t: Track) => {
    setTrack(t);
    setGenreState(t.genre);
    setProgress(0);
    setRecent((r) => [t.id, ...r.filter((x) => x !== t.id)].slice(0, 12));
    setPlayerVisible(true);
    setPlaying(true);
  };
  const shuffledTrack = (targetGenre: Genre, currentId?: string) => {
    return takeNextShuffledTrack(
      tracks,
      shuffleBags.current,
      failedTracks.current,
      targetGenre,
      currentId,
    )!;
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
