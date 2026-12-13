import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Heart,
  Library,
  Music2,
  Pause,
  Play,
  Plus,
  Repeat2,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  X,
} from "lucide-react";
import { useMusic } from "./MusicProvider";
import type { Genre } from "./types";
const worlds: { id: Genre; name: string; subtitle: string }[] = [
  { id: "kpop", name: "The Purple Room", subtitle: "K-Pop" },
  { id: "bollywood", name: "Filmy Dil", subtitle: "Bollywood" },
  { id: "bangla", name: "বাংলার সুর", subtitle: "Bangla" },
];
export function VinylPlayer() {
  const m = useMusic(),
    [query, setQuery] = useState(""),
    [filter, setFilter] = useState("all");
  const options = useMemo(() => {
    const base = m.tracks.filter((t) => t.genre === m.genre);
    return [
      ...new Set(
        base.flatMap((t) =>
          filter === "mood"
            ? t.moods
            : filter === "collection"
              ? t.collections
              : t.artists,
        ),
      ),
    ];
  }, [m.tracks, m.genre, filter]);
  const visible = m.tracks.filter(
    (t) =>
      t.genre === m.genre &&
      (!query ||
        `${t.title} ${t.artists.join(" ")} ${t.album || ""} ${t.film || ""}`
          .toLowerCase()
          .includes(query.toLowerCase())),
  );
  const pct = m.duration ? (m.progress / m.duration) * 100 : 0;
  return (
    <aside
      className={`vinyl-club ${m.genre} ${m.view}`}
      aria-label="Sahara's Vinyl Club"
      data-testid="persistent-player"
      data-track={m.track.id}
      data-progress={m.progress.toFixed(2)}
    >
      <button
        className="vinyl-tab"
        onClick={() => m.setView(m.view === "collapsed" ? "compact" : m.playing ? "compact" : "collapsed")}
        aria-label={
          m.view === "collapsed" ? "Open music player" : "Collapse music player"
        }
      >
        <MiniRecord playing={m.playing} />
        <span>
          <b>Sahara’s Vinyl Club</b>
          <small>{m.playing ? m.track.title : "Pick a record"}</small>
        </span>
        {m.view === "collapsed" ? <ChevronUp /> : <ChevronDown />}
      </button>
      <div className="player-body" aria-hidden={m.view === "collapsed"}>
          <header>
            <div>
              <small>THREE CULTURES · COUNTLESS MEMORIES</small>
              <h2>Sahara’s Vinyl Club</h2>
            </div>
            <button
              onClick={() => m.setView(m.playing ? "compact" : "collapsed")}
              aria-label="Close player"
            >
              <X />
            </button>
          </header>
          <div className="now-playing">
            <div className="turntable">
              <div className={`platter ${m.playing ? "spinning" : ""}`}>
                <span className="grooves" />
                <span className="record-label">
                  {worlds.find((w) => w.id === m.genre)?.subtitle}
                </span>
              </div>
              <span className={`tonearm ${m.playing ? "down" : ""}`}>
                <i />
              </span>
              <span className="power-light" />
            </div>
            <div className="track-copy">
              <span>
                {m.track.album ||
                  m.track.film ||
                  worlds.find((w) => w.id === m.genre)?.name}
              </span>
              <h3>{m.track.title}</h3>
              {m.track.originalTitle && <p>{m.track.originalTitle}</p>}
              <p>{m.track.artists.join(" · ")}</p>
              <button
                className="heart"
                onClick={() => m.toggleFavorite(m.track.id)}
                aria-label="Toggle favourite"
              >
                <Heart
                  fill={
                    m.favorites.includes(m.track.id) ? "currentColor" : "none"
                  }
                />
              </button>
            </div>
          </div>
          <div className="transport">
            <input
              aria-label="Track progress"
              type="range"
              min="0"
              max={m.duration || 100}
              value={m.duration ? m.progress : 0}
              onChange={(e) => m.seek(+e.target.value)}
              style={{ "--progress": `${pct}%` } as React.CSSProperties}
            />
            <div>
              <button
                onClick={() => m.setShuffle(!m.shuffle)}
                className={m.shuffle ? "on" : ""}
                aria-label="Shuffle"
              >
                <Shuffle />
              </button>
              <button onClick={m.previous} aria-label="Previous">
                <SkipBack />
              </button>
              <button
                className="play"
                onClick={m.toggle}
                disabled={!m.ready}
                aria-label={m.playing ? "Pause" : "Play"}
              >
                {m.playing ? <Pause /> : <Play />}
              </button>
              <button onClick={m.next} aria-label="Next">
                <SkipForward />
              </button>
              <button
                onClick={m.cycleRepeat}
                className={m.repeat !== "off" ? "on" : ""}
                aria-label={`Repeat ${m.repeat}`}
              >
                <Repeat2 />
                <small>{m.repeat === "track" ? "1" : ""}</small>
              </button>
            </div>
            <label>
              Volume{" "}
              <input
                type="range"
                min="0"
                max="100"
                value={m.volume}
                onChange={(e) => m.setVolume(+e.target.value)}
              />
            </label>
          </div>
          <div className="provider-frame">
            <div id="youtube-engine" />
            <p>
              Playback by YouTube · Official provider controls remain available.
            </p>
          </div>
          {m.view === "compact" ? (
            <button
              className="expand-player"
              onClick={() => m.setView("expanded")}
            >
              <Library /> Browse the record crate
            </button>
          ) : (
            <>
              <div className="genre-tabs">
                {worlds.map((w) => (
                  <button
                    key={w.id}
                    className={m.genre === w.id ? "active" : ""}
                    onClick={() => m.setGenre(w.id)}
                  >
                    <b>{w.name}</b>
                    <small>{w.subtitle}</small>
                  </button>
                ))}
              </div>
              <div className="crate-tools">
                <label>
                  <Search />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search this collection"
                  />
                </label>
                <button
                  onClick={() =>
                    m.select(
                      visible[Math.floor(Math.random() * visible.length)],
                    )
                  }
                >
                  <Sparkles /> Surprise me
                </button>
              </div>
              <div className="record-list">
                {visible.slice(0, 30).map((t) => (
                  <article
                    key={t.id}
                    className={t.id === m.track.id ? "active" : ""}
                  >
                    <button
                      className="track-select"
                      onClick={() => m.select(t)}
                    >
                      <Music2 />
                      <span>
                        <b>{t.title}</b>
                        <small>{t.artists.join(", ")}</small>
                      </span>
                    </button>
                    <button
                      onClick={() => m.addQueue(t)}
                      aria-label={`Add ${t.title} to queue`}
                    >
                      <Plus />
                    </button>
                  </article>
                ))}
              </div>
              <div className="browse-note">
                <b>{visible.length} verified records in this first crate.</b>{" "}
                More can be added through the data catalogue without changing
                the player.
              </div>
            </>
          )}
      </div>
    </aside>
  );
}
function MiniRecord({ playing }: { playing: boolean }) {
  return (
    <span className={`mini-record ${playing ? "spinning" : ""}`}>
      <i />
    </span>
  );
}
