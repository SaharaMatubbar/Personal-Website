import { useEffect, useRef, useState } from "react";
import { LoaderCircle, Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { useMusic } from "./MusicProvider";
import type { Genre } from "./types";
const genres: { id: Genre; label: string }[] = [
  { id: "kpop", label: "K-Pop" },
  { id: "bollywood", label: "Bollywood" },
  { id: "bangla", label: "বাংলা" },
];
export function VinylPlayer() {
  const m = useMusic(),
    timer = useRef(0),
    menu = useRef<HTMLDivElement>(null),
    [genresOpen, setGenresOpen] = useState(false),
    currentGenre = genres.find((genre) => genre.id === m.genre)?.label;
  useEffect(() => {
    if (!genresOpen) return;
    const dismiss = (event: PointerEvent) => {
        if (!menu.current?.contains(event.target as Node)) setGenresOpen(false);
      },
      escape = (event: KeyboardEvent) => {
        if (event.key === "Escape") setGenresOpen(false);
      };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [genresOpen]);
  const click = () => {
      clearTimeout(timer.current);
      timer.current = window.setTimeout(m.toggle, 220);
    },
    doubleClick = () => {
      clearTimeout(timer.current);
      m.next();
    };
  return (
    <aside
      className={`simple-vinyl ${m.genre} ${m.playing ? "playing" : ""}`}
      data-testid="persistent-player"
      data-track={m.track.id}
      data-progress={m.progress.toFixed(2)}
      aria-label="Sahara's Vinyl Club"
    >
      <div className={`simple-genre-picker ${genresOpen ? "open" : ""}`} ref={menu}>
        <button
          className="simple-genre-toggle"
          type="button"
          aria-expanded={genresOpen}
          aria-controls="vinyl-genre-menu"
          onClick={() => setGenresOpen((open) => !open)}
        >
          <span>{currentGenre}</span>
          <i aria-hidden="true">⌄</i>
        </button>
        <div className="simple-genres" id="vinyl-genre-menu" aria-label="Choose genre">
          {genres.map((g) => (
            <button
              key={g.id}
              className={m.genre === g.id ? "active" : ""}
              onClick={() => {
                m.setGenre(g.id);
                setGenresOpen(false);
              }}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>
      <button
        className="simple-record"
        onClick={click}
        onDoubleClick={doubleClick}
        disabled={!m.ready}
        aria-label={`${m.playing ? "Pause" : "Play"} ${m.track.title}. Double click for the next song.`}
      >
        <span className="simple-disc">
          <span className="simple-grooves" />
          <span className="simple-label">
            <i />
          </span>
        </span>
        <span className="simple-tonearm">
          <i />
        </span>
      </button>
      <div className="simple-now-playing" aria-live="polite">
        <span title={`${m.track.title} — ${m.track.artists.join(", ")}`}>
          {m.loading ? "Preparing…" : m.track.title}
        </span>
        <div className="simple-player-controls">
          <button type="button" onClick={m.previous} aria-label="Previous song"><SkipBack aria-hidden="true" /></button>
          <button
            type="button"
            onClick={m.toggle}
            disabled={m.loading}
            aria-label={m.playing ? "Pause" : "Play"}
          >
            {m.loading ? <LoaderCircle className="vinyl-loading" aria-hidden="true" /> : m.playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          </button>
          <button type="button" onClick={m.next} aria-label="Next song"><SkipForward aria-hidden="true" /></button>
        </div>
        {m.error && <small role="alert" title={m.error}>Couldn’t play</small>}
      </div>
    </aside>
  );
}
