import { useEffect, useRef, useState } from "react";
import { useMusic } from "./MusicProvider";
import type { Genre } from "./types";
const genres: { id: Genre; label: string }[] = [
  { id: "kpop", label: "K-Pop" },
  { id: "bollywood", label: "Bollywood" },
  { id: "bangla", label: "বাংলা" },
];
const spotifyTracks: Record<string, { type?: "playlist"; id: string }> = {
  "bts-spring-day": { id: "2j1fFjWHCI9KJSwcuYAOyF" },
  "bts-dynamite": { id: "5QDLhrAOJJdNAmCTJ8xMyW" },
  "bts-bst": { id: "1wiqEFd8phSCSlteDLSyp2" },
  "svt-world": { id: "3QwiidVHfeE9y5jl4n2MTC" },
  "svt-super": { id: "3ZpfXyQgcqdSA1TGNc7Ret" },
  "svt-hot": { id: "6I2tqFhk8tq69iursYxuxd" },
  "tum-hi-ho": { id: "7LfIX3DCzl3AtGJWlCKOKK" },
  "badtameez-dil": { id: "5jcIQ2c7wyUHolpS8AHIYB" },
  "agar-tum-saath-ho": { id: "3hkC9EHFZNQPXrtl8WPHnX" },
  "gallan-goodiyaan": { id: "7hNYvX0qAKrxtVr1jGDmvR" },
  "deewani-mastani": { id: "1TASKzxcjrId7Z7Qs41LdK" },
  "bhober-pagol": { id: "13zHSdOzcrnu2KIpS29Bcl" },
  bulbuli: { id: "3UQNpb3oIk5GWNu9efvNg5" },
  "shob-lokey-koy": { type: "playlist", id: "44EBmsbBkN77OkwLNVvYGe" },
};
export function VinylPlayer() {
  const m = useMusic(),
    timer = useRef(0),
    menu = useRef<HTMLDivElement>(null),
    [genresOpen, setGenresOpen] = useState(false),
    currentGenre = genres.find((genre) => genre.id === m.genre)?.label;
  const spotify = spotifyTracks[m.track.id];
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
      className={`simple-vinyl ${m.genre} ${m.playing ? "playing" : ""} ${m.playerVisible ? "player-visible" : ""}`}
      data-testid="persistent-player"
      data-track={m.track.id}
      data-progress={m.progress.toFixed(2)}
      aria-label="Sahara's Vinyl Club"
    >
      <div className="simple-video" aria-hidden={!m.playerVisible}>
        <button
          className="simple-video-close"
          type="button"
          onClick={m.closePlayer}
          aria-label="Close the Spotify player"
        >
          Close
        </button>
        {m.playerVisible && spotify && (
          <iframe
            title={`${m.track.title} on Spotify`}
            src={`https://open.spotify.com/embed/${spotify.type || "track"}/${spotify.id}?utm_source=generator&theme=0`}
            width="100%"
            height="152"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        )}
      </div>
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
        aria-label={`Show ${m.track.title} in Spotify. Double click for the next song.`}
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
    </aside>
  );
}
