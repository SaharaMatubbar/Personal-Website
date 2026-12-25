import { useEffect, useRef, useState } from "react";
import { useRouter } from "../router";

const thoughts = [
  "You’ve got this ✦",
  "Tiny steps still count.",
  "Remember to drink some water!",
  "I’m quietly cheering for you.",
  "Good things can start small.",
  "Today is allowed to be gentle.",
];
export function SmiskiCompanion() {
  const { path } = useRouter();
  const [visible, setVisible] = useState(false);
  const [thought, setThought] = useState("Hi!");
  const firstAppearance = useRef(true);
  const appearanceTimer = useRef(0);

  useEffect(() => {
    clearTimeout(appearanceTimer.current);
    const delay = firstAppearance.current ? 2000 + Math.random() * 2000 : 180;
    firstAppearance.current = false;
    appearanceTimer.current = window.setTimeout(() => { setThought("Hi!"); setVisible(true); }, delay);
    return () => clearTimeout(appearanceTimer.current);
  }, [path]);

  const shareThought = () => {
    const choices = thoughts.filter((item) => item !== thought);
    setThought(choices[Math.floor(Math.random() * choices.length)]);
  };

  return (
    <button
      className={`watercolour-friend spot-top-center bubble-right ${visible ? "appeared thinking" : ""}`}
      data-testid="persistent-companion"
      type="button"
      disabled={!visible}
      onClick={shareThought}
      aria-label="Ask Smiski for a thought"
    >
      <span className="friend-thought" aria-live="polite">{thought}</span>
      <img src="assets/illustrations/smiski-watercolour-v2.png" alt="" />
    </button>
  );
}
