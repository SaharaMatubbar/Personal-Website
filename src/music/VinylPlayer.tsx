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
      className={`vinyl-corner ${m.genre}`}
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
        <img
          className="gramophone-art"
          src="assets/illustrations/botanical-gramophone.png"
          alt=""
        />
        <span className="gramophone-disc">
          <span className="vinyl-grooves" />
          <span className="vinyl-label">
            <i />
            <span className="label-sprig" />
          </span>
        </span>
      </button>
    </aside>
  );
}
