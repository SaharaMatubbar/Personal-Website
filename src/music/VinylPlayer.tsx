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
    timer = useRef(0);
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
      <div className="simple-video" aria-hidden={!m.playing}>
        <div id="youtube-engine" />
      </div>
      <div className="simple-genres" aria-label="Choose genre">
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
        className="simple-record"
        onClick={click}
        onDoubleClick={doubleClick}
        disabled={!m.ready}
        aria-label={`${m.playing ? "Pause" : "Play"} ${m.track.title}. Double click for the next song.`}
      >
        <span className="simple-grooves" />
        <span className="simple-label">
          <i />
        </span>
        <span className="simple-tonearm">
          <i />
        </span>
      </button>
    </aside>
  );
}
