import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "../router";
const thoughts = [
  "You’ve got this ✦",
  "Tiny steps still count.",
  "Shoulders down. Deep breath.",
  "Remember to drink some water!",
  "I’m quietly cheering for you.",
  "A soft day is still a good day.",
  "What shall we make next?",
  "Rest is part of the work.",
  "You’re allowed to take your time.",
  "This is a nice little corner.",
];
type Spot = { x: number; y: number; flip: boolean };

function findOpenSpot(): Spot | null {
  const width = window.innerWidth < 700 ? 68 : 92,
    height = window.innerWidth < 700 ? 88 : 116,
    bubbleWidth = window.innerWidth < 700 ? 120 : 140,
    bubbleHeight = 68,
    margin = 12,
    blockers = [...document.querySelectorAll(
      "header h1, header h2, header p, header img, header svg, header a, header button, nav a, nav button, main h1, main h2, main h3, main h4, main p, main li, main img, main svg, main a, main button, main input, main textarea, main label, footer h1, footer h2, footer h3, footer p, footer a, footer button, footer img, footer svg",
    )]
      .filter((element) => !element.closest(".watercolour-friend"))
      .map((element) => element.getBoundingClientRect())
      .filter((rect) => rect.width && rect.height && rect.bottom > 0 && rect.top < innerHeight)
      .filter((rect) => rect.width < innerWidth * 0.96 || rect.height < innerHeight * 0.7);
  let best: { x: number; y: number; flip: boolean; score: number } | null = null;
  for (let index = 0; index < 120; index++) {
    const x = margin + Math.random() * Math.max(1, innerWidth - width - margin * 2),
      y = 66 + Math.random() * Math.max(1, innerHeight - height - 84),
      flip = x + width / 2 > innerWidth / 2,
      footprint = {
        left: x + width / 2 - bubbleWidth / 2,
        right: x + width / 2 + bubbleWidth / 2,
        top: y - bubbleHeight - 8,
        bottom: y + height,
      };
    if (footprint.left < margin || footprint.right > innerWidth - margin) continue;
    let score = 0;
    for (const rect of blockers) {
      const overlapX = Math.max(0, Math.min(footprint.right, rect.right + 7) - Math.max(footprint.left, rect.left - 7)),
        overlapY = Math.max(0, Math.min(footprint.bottom, rect.bottom + 7) - Math.max(footprint.top, rect.top - 7));
      score += overlapX * overlapY;
    }
    if (!best || score < best.score) best = { x, y, flip, score };
    if (score === 0 && index > 20) break;
  }
  if (!best || best.score > 0) return null;
  return { x: Math.round(best.x), y: Math.round(best.y), flip: best.flip };
}

export function SmiskiCompanion() {
  const { path } = useRouter();
  const testing = import.meta.env.DEV || ["localhost", "127.0.0.1"].includes(location.hostname);
  const [visible, setVisible] = useState(false),
    [thinking, setThinking] = useState(false),
    [thought, setThought] = useState(thoughts[0]),
    [spot, setSpot] = useState<Spot>({ x: 14, y: 400, flip: false }),
    [curious, setCurious] = useState(false),
    [moving, setMoving] = useState(false),
    [gesture, setGesture] = useState(0),
    hideTimer = useRef(0),
    movementTimer = useRef(0),
    movementEndTimer = useRef(0),
    scrollTimer = useRef(0),
    visibleRef = useRef(false),
    last = useRef(0);
  useEffect(() => {
    visibleRef.current = visible;
  }, [visible]);
  const show = useCallback((relocate = true) => {
    if (relocate) {
      const openSpot = findOpenSpot();
      if (!openSpot) {
        setVisible(false);
        return;
      }
      setSpot(openSpot);
      setMoving(true);
      clearTimeout(movementEndTimer.current);
      movementEndTimer.current = window.setTimeout(() => setMoving(false), 950);
    }
    let next = Math.floor(Math.random() * thoughts.length);
    if (next === last.current) next = (next + 1) % thoughts.length;
    last.current = next;
    setThought(thoughts[next]);
    setVisible(true);
    setThinking(true);
    setGesture((value) => (value + 1) % 3);
    clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      setThinking(false);
      setVisible(false);
    }, 6500);
  }, []);
  useEffect(() => {
    clearInterval(movementTimer.current);
    if (!visible || curious) return;
    movementTimer.current = window.setInterval(() => {
      const openSpot = findOpenSpot();
      if (!openSpot) return;
      setSpot(openSpot);
      setMoving(true);
      setGesture((value) => (value + 1) % 3);
      clearTimeout(movementEndTimer.current);
      movementEndTimer.current = window.setTimeout(() => setMoving(false), 950);
    }, 2400);
    return () => clearInterval(movementTimer.current);
  }, [visible, curious]);
  useEffect(() => {
    setVisible(false);
    const first = window.setTimeout(() => show(true), 4500 + Math.random() * 4500),
      recurring = window.setInterval(() => show(true), 42000 + Math.random() * 18000),
      hide = () => setVisible(false),
      tryAfterScroll = () => {
        if (visibleRef.current) return;
        clearTimeout(scrollTimer.current);
        scrollTimer.current = window.setTimeout(() => show(true), 650);
      };
    window.addEventListener("resize", hide);
    window.addEventListener("scroll", tryAfterScroll, { passive: true });
    return () => {
      clearTimeout(first);
      clearInterval(recurring);
      clearTimeout(hideTimer.current);
      clearTimeout(scrollTimer.current);
      clearInterval(movementTimer.current);
      clearTimeout(movementEndTimer.current);
      window.removeEventListener("resize", hide);
      window.removeEventListener("scroll", tryAfterScroll);
    };
  }, [path, show]);
  return (
    <>
      <button
        className={`watercolour-friend ${visible ? "appeared" : ""} gesture-${gesture} ${thinking ? "thinking" : ""} ${curious ? "curious" : ""} ${moving ? "moving" : ""} ${spot.flip ? "thought-left" : ""}`}
        data-testid="persistent-companion"
        type="button"
        style={{ left: spot.x, top: spot.y }}
        onClick={() => show(true)}
        onPointerEnter={() => setCurious(true)}
        onPointerLeave={() => setCurious(false)}
        aria-label="Ask Smiski for another thought"
      >
        <span className="friend-thought" aria-live="polite">{thought}</span>
        <img src="assets/illustrations/smiski-watercolour-v2.png" alt="" />
      </button>
      {testing && (
        <div className="smiski-test-controls" aria-label="Smiski testing controls">
          <strong>Smiski test</strong>
          <button type="button" onClick={() => show(true)}>Try appearance</button>
          <button
            type="button"
            onClick={() => {
              clearTimeout(hideTimer.current);
              setThinking(false);
              setVisible(false);
            }}
          >
            Hide
          </button>
        </div>
      )}
    </>
  );
}
