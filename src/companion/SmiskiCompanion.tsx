import { useEffect, useRef, useState } from "react";
import { useMusic } from "../music/MusicProvider";
import { useRouter } from "../router";
type Act = "rest" | "look" | "read" | "garden" | "sway" | "sleep";
const pageActs: Record<string, Act[]> = {
  index: ["garden", "look", "rest"],
  portfolio: ["read", "look"],
  jobs: ["read", "rest"],
  about: ["sleep", "look"],
};
export function SmiskiCompanion() {
  const music = useMusic(),
    { path } = useRouter(),
    [act, setAct] = useState<Act>("rest"),
    [visible, setVisible] = useState(false),
    last = useRef<Act>("rest"),
    night = new Date().getHours() >= 20 || new Date().getHours() < 7;
  useEffect(() => {
    let arrival = 0,
      departure = 0;
    const arrive = () => {
      const page = path.split("/").pop()?.replace(".html", "") || "index",
        pool: Act[] = [
          ...(pageActs[page] || pageActs.index),
          night ? "sleep" : "rest",
          ...(music.playing ? ["sway" as Act] : []),
        ];
      let next = pool[Math.floor(Math.random() * pool.length)];
      if (next === last.current) next = "rest";
      last.current = next;
      setAct(next);
      setVisible(true);
      departure = window.setTimeout(
        () => {
          setVisible(false);
          arrival = window.setTimeout(arrive, 26000 + Math.random() * 42000);
        },
        7000 + Math.random() * 5000,
      );
    };
    arrival = window.setTimeout(arrive, 7000 + Math.random() * 7000);
    return () => {
      clearTimeout(arrival);
      clearTimeout(departure);
    };
  }, [path, music.playing, night]);
  return (
    <div
      className={`watercolour-friend ${visible ? "appeared" : ""} ${act} ${night ? "night" : ""}`}
      data-testid="persistent-companion"
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 150">
        <defs>
          <filter id="softPaint" x="-30%" y="-30%" width="160%" height="170%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".035"
              numOctaves="3"
              seed="8"
              result="grain"
            />
            <feDisplacementMap in="SourceGraphic" in2="grain" scale="1.8" />
            <feGaussianBlur stdDeviation=".25" />
          </filter>
          <radialGradient id="paintGreen" cx="35%" cy="25%">
            <stop offset="0" stopColor="#e4edb9" />
            <stop offset=".6" stopColor="#aebf78" />
            <stop offset="1" stopColor="#788c55" />
          </radialGradient>
        </defs>
        <ellipse className="friend-shadow" cx="58" cy="139" rx="38" ry="6" />
        <g className="friend-figure" filter="url(#softPaint)">
          <path
            className="friend-leg left"
            d="M43 94c-4 13-6 30-4 40 2 8 12 8 15 1l4-39Z"
          />
          <path
            className="friend-leg right"
            d="M62 96l4 39c2 7 13 6 15-1 2-12-1-28-6-41Z"
          />
          <path
            className="friend-body"
            d="M39 58c-8 14-7 37 2 48 8 10 27 10 36 0 9-11 10-34 1-48-8-11-31-11-39 0Z"
          />
          <path
            className="friend-arm left"
            d="M41 65c-10 7-15 19-17 33-1 6 7 9 11 3 6-10 10-21 13-31Z"
          />
          <path
            className="friend-arm right"
            d="M76 65c9 8 14 21 15 34 0 6-8 8-11 2-6-11-9-22-12-32Z"
          />
          <path
            className="friend-head"
            d="M31 32C33 9 80 7 88 29c8 22-5 38-27 39-23 1-33-14-30-36Z"
          />
          <circle className="friend-eye" cx="49" cy="39" r="2.6" />
          <circle className="friend-eye" cx="70" cy="39" r="2.6" />
        </g>
        <g className="friend-prop">
          <path d="M19 101q15-12 31 0v22H19Z" />
          <path d="M20 103q15 9 29 0" />
        </g>
        <g className="friend-sprig">
          <path d="M84 117q3-18 13-29" />
          <ellipse
            cx="94"
            cy="94"
            rx="7"
            ry="3"
            transform="rotate(-30 94 94)"
          />
          <ellipse
            cx="87"
            cy="105"
            rx="6"
            ry="3"
            transform="rotate(35 87 105)"
          />
        </g>
      </svg>
    </div>
  );
}
