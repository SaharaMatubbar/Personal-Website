import { useEffect, useRef, useState } from "react";
import { EyeOff, Pause, Play } from "lucide-react";
import { useMusic } from "../music/MusicProvider";
import { useRouter } from "../router";
type Act =
  | "idle"
  | "sit"
  | "read"
  | "code"
  | "garden"
  | "dance"
  | "sleep"
  | "stretch"
  | "meditate"
  | "wave"
  | "tea"
  | "paint"
  | "peek";
const pageActs: Record<string, Act[]> = {
  index: ["garden", "paint", "wave"],
  portfolio: ["code", "dance"],
  jobs: ["read", "tea"],
  about: ["read", "meditate", "sit"],
};
export function SmiskiCompanion() {
  const music = useMusic(),
    { path } = useRouter(),
    saved = (() => {
      try {
        return JSON.parse(localStorage.getItem("sahara-companion") || "{}");
      } catch {
        return {};
      }
    })();
  const [act, setAct] = useState<Act>(saved.act || "idle"),
    [paused, setPaused] = useState(!!saved.paused),
    [hidden, setHidden] = useState(!!saved.hidden),
    last = useRef<Act>(act),
    timer = useRef<number>(0);
  const night = new Date().getHours() >= 20 || new Date().getHours() < 7;
  useEffect(() => {
    if (paused || hidden) return;
    const schedule = () => {
      const page = path.split("/").pop()?.replace(".html", "") || "index",
        pool: Act[] = [
          ...(pageActs[page] || pageActs.index),
          "idle",
          "sit",
          "stretch",
          night ? "sleep" : "garden",
          ...(music.playing ? ["dance" as Act, "dance" as Act] : []),
        ];
      let next = pool[Math.floor(Math.random() * pool.length)];
      if (next === last.current) next = "idle";
      last.current = next;
      setAct(next);
      timer.current = window.setTimeout(
        schedule,
        15000 + Math.random() * 30000,
      );
    };
    timer.current = window.setTimeout(schedule, 8000 + Math.random() * 12000);
    return () => clearTimeout(timer.current);
  }, [paused, hidden, path, music.playing, night]);
  useEffect(() => {
    localStorage.setItem(
      "sahara-companion",
      JSON.stringify({ act, paused, hidden }),
    );
  }, [act, paused, hidden]);
  if (hidden)
    return (
      <button
        className="restore-smiski"
        onClick={() => setHidden(false)}
        aria-label="Restore little corner companion"
      >
        little friend
      </button>
    );
  return (
    <aside
      className={`smiski ${act} ${night ? "night" : ""} ${paused ? "paused" : ""}`}
      aria-label="Little corner companion"
      data-testid="persistent-companion"
    >
      <div
        className="smiski-stage"
        onClick={() => {
          setAct("wave");
          last.current = "wave";
        }}
      >
        <span className="prop" aria-hidden="true" />
        <div className="creature" aria-hidden="true">
          <span className="head">
            <i />
            <i />
          </span>
          <span className="body" />
          <span className="arm left" />
          <span className="arm right" />
          <span className="leg left" />
          <span className="leg right" />
        </div>
        <span className="ground" />
      </div>
      <div className="smiski-controls">
        <button
          onClick={() => setPaused((p) => !p)}
          aria-label={
            paused
              ? "Resume companion animations"
              : "Pause companion animations"
          }
        >
          {paused ? <Play /> : <Pause />}
        </button>
        <button onClick={() => setHidden(true)} aria-label="Hide companion">
          <EyeOff />
        </button>
      </div>
    </aside>
  );
}
