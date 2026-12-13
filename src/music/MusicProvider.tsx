import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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
const tracks = catalogueData as Track[];
const C = createContext<Music | null>(null);
declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}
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
    [ready, setReady] = useState(false),
    [volume, setVolumeState] = useState(saved.volume ?? 70),
    [progress, setProgress] = useState<number>(saved.progress || 0),
    [duration, setDuration] = useState(0),
    [view, setView] = useState<PlayerState>(saved.view || "collapsed"),
    [queue, setQueue] = useState<Track[]>([]),
    [favorites, setFavorites] = useState<string[]>(saved.favorites || []),
    [recent, setRecent] = useState<string[]>(saved.recent || []),
    [shuffle, setShuffle] = useState(!!saved.shuffle),
    [repeat, setRepeat] = useState<"off" | "track" | "collection">(
      saved.repeat || "off",
    );
  const player = useRef<any>(null),
    selected = useRef(track),
    test = useRef(new URLSearchParams(location.search).has("musicTest"));
  useEffect(() => {
    selected.current = track;
  }, [track]);
  useEffect(() => {
    if (test.current) {
      setReady(true);
      return;
    }
    const init = () => {
      if (player.current) return;
      player.current = new window.YT.Player("youtube-engine", {
        height: "270",
        width: "480",
        videoId: track.providerTrackId,
        playerVars: { playsinline: 1, rel: 0 },
        events: {
          onReady: (e: any) => {
            setReady(true);
            e.target.setVolume(volume);
            if (saved.progress) e.target.seekTo(saved.progress, true);
          },
          onStateChange: (e: any) => {
            setPlaying(e.data === 1);
            if (e.data === 0) nextRef.current();
          },
        },
      });
    };
    if (window.YT?.Player) init();
    else {
      window.onYouTubeIframeAPIReady = init;
      if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        const s = document.createElement("script");
        s.src = "https://www.youtube.com/iframe_api";
        document.head.appendChild(s);
      }
    }
  }, []);
  useEffect(() => {
    const id = setInterval(() => {
      if (test.current) {
        if (playing) setProgress((p) => p + 0.25);
      } else if (player.current?.getCurrentTime) {
        setProgress(player.current.getCurrentTime() || 0);
        setDuration(player.current.getDuration() || 0);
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
    if (test.current) {
      setPlaying(true);
      return;
    }
    player.current?.loadVideoById(t.providerTrackId);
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
    const list = tracks.filter((t) => t.genre === selected.current.genre),
      i = list.findIndex((t) => t.id === selected.current.id);
    choose(
      shuffle
        ? list[Math.floor(Math.random() * list.length)]
        : list[(i + 1) % list.length],
    );
  };
  const nextRef = useRef(next);
  nextRef.current = next;
  const previous = () => {
    const list = tracks.filter((t) => t.genre === track.genre),
      i = list.findIndex((t) => t.id === track.id);
    choose(list[(i - 1 + list.length) % list.length]);
  };
  const toggle = () => {
    if (test.current) {
      setPlaying((p) => !p);
      return;
    }
    if (!ready) return;
    playing ? player.current.pauseVideo() : player.current.playVideo();
  };
  const setGenre = (g: Genre) => {
    setGenreState(g);
    choose(tracks.find((t) => t.genre === g)!);
  };
  const seek = (n: number) => {
    setProgress(n);
    player.current?.seekTo(n, true);
  };
  const setVolume = (n: number) => {
    setVolumeState(n);
    player.current?.setVolume(n);
  };
  const value = {
    tracks,
    track,
    genre,
    playing,
    ready,
    volume,
    progress,
    duration,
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
