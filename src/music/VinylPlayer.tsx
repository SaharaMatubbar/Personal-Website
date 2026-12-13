import { useRef } from "react";
import { useMusic } from "./MusicProvider";
import type { Genre } from "./types";
const genres: { id: Genre; label: string }[] = [
  { id: "kpop", label: "K-Pop" },
  { id: "bollywood", label: "Bollywood" },
  { id: "bangla", label: "বাংলা" },
];
export function VinylPlayer() {
  const m = useMusic(),
    clickTimer = useRef<number>(0);
  const click = () => {
    clearTimeout(clickTimer.current);
    clickTimer.current = window.setTimeout(m.toggle, 220);
  };
  const doubleClick = () => {
    clearTimeout(clickTimer.current);
    m.next();
  };
  return (
    <aside
      className={`vinyl-corner ${m.genre} ${m.playing ? "is-playing" : ""}`}
      aria-label="Sahara's Vinyl Club"
      data-testid="persistent-player"
      data-track={m.track.id}
      data-progress={m.progress.toFixed(2)}
    >
      <div className="vinyl-genres" aria-label="Choose music genre">
        {genres.map((g) => (
          <button
            key={g.id}
            className={m.genre === g.id ? "active" : ""}
            onClick={() => m.setGenre(g.id)}
          >
            {g.label}
          </button>
        ))}
      </div>
      <button
        className="vinyl-object"
        onClick={click}
        onDoubleClick={doubleClick}
        disabled={!m.ready}
        aria-label={`${m.playing ? "Pause" : "Play"} ${m.track.title}. Double click for next song.`}
      >
        <span className="vinyl-grooves" />
        <span className="vinyl-shine" />
        <span className="vinyl-label">
          <i />
          {genres.find((g) => g.id === m.genre)?.label}
        </span>
      </button>
      <div className="vinyl-caption">
        <b>{m.track.title}</b>
        <span>{m.track.artists.join(" · ")}</span>
        <small>
          {m.playing
            ? "playing · double-click for next"
            : "click to play · double-click for next"}
        </small>
      </div>
      <div className="vinyl-provider" aria-hidden={!m.playing}>
        <div id="youtube-engine" />
      </div>
    </aside>
  );
}
