import { useCallback, useEffect, useRef, useState } from "react";
import { useMusic } from "../music/MusicProvider";
import { useRouter } from "../router";
type Act = "book" | "flower" | "tea" | "record" | "umbrella" | "pillow";
const acts: Act[] = ["book", "flower", "tea", "record", "umbrella", "pillow"],
  pageActs: Record<string, Act[]> = {
    index: ["flower", "umbrella", "record"],
    portfolio: ["book", "record"],
    jobs: ["book", "tea"],
    about: ["pillow", "book", "tea"],
  };
export function SmiskiCompanion() {
  const music = useMusic(),
    { path } = useRouter(),
    [act, setAct] = useState<Act>("flower"),
    [visible, setVisible] = useState(false),
    hideTimer = useRef(0),
    last = useRef<Act>("flower");
  const show = useCallback(() => {
    const page = path.split("/").pop()?.replace(".html", "") || "index",
      pool = [
        ...(pageActs[page] || acts),
        ...(music.playing ? ["record" as Act] : []),
      ];
    let next = pool[Math.floor(Math.random() * pool.length)];
    if (next === last.current)
      next = acts[(acts.indexOf(next) + 1) % acts.length];
    last.current = next;
    setAct(next);
    setVisible(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setVisible(false), 8500);
  }, [path, music.playing]);
  useEffect(() => {
    const first = window.setTimeout(show, 7000 + Math.random() * 6000),
      recurring = window.setInterval(show, 42000 + Math.random() * 26000);
    return () => {
      clearTimeout(first);
      clearInterval(recurring);
      clearTimeout(hideTimer.current);
    };
  }, [show]);
  return (
    <>
      <div
        className={`watercolour-friend ${visible ? "appeared" : ""} activity-${act}`}
        data-testid="persistent-companion"
        aria-hidden="true"
      >
        <img src="assets/illustrations/smiski-watercolour.png" alt="" />
        <span className="friend-activity" />
      </div>
      <button
        className="friend-summon"
        onClick={show}
        aria-label="Call the little corner companion"
      >
        <span />
      </button>
    </>
  );
}
