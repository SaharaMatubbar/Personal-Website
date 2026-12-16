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
const positions = ["left", "center", "right"] as const;
const bubbleSides = ["left", "right"] as const;

export function SmiskiCompanion() {
  const { path } = useRouter();
  const [visible, setVisible] = useState(false);
  const [thought, setThought] = useState("Hi!");
  const [position, setPosition] = useState<(typeof positions)[number]>("center");
  const [bubbleSide, setBubbleSide] = useState<(typeof bubbleSides)[number]>("right");
  const firstAppearance = useRef(true);
  const appearanceTimer = useRef(0);

  const move = (message = "Hi!") => {
    setPosition((current) => {
      const choices = positions.filter((item) => item !== current);
      return choices[Math.floor(Math.random() * choices.length)];
    });
    setBubbleSide(bubbleSides[Math.floor(Math.random() * bubbleSides.length)]);
    setThought(message);
    setVisible(true);
  };

  useEffect(() => {
    clearTimeout(appearanceTimer.current);
    const delay = firstAppearance.current ? 2000 + Math.random() * 2000 : 180;
    firstAppearance.current = false;
    appearanceTimer.current = window.setTimeout(() => move("Hi!"), delay);
    return () => clearTimeout(appearanceTimer.current);
  }, [path]);

  const shareThought = () => {
    const choices = thoughts.filter((item) => item !== thought);
    move(choices[Math.floor(Math.random() * choices.length)]);
  };

  return (
    <button
      className={`watercolour-friend spot-top-${position} bubble-${bubbleSide} ${visible ? "appeared thinking" : ""}`}
      data-testid="persistent-companion"
      type="button"
      onClick={shareThought}
      aria-label="Ask Smiski for a thought"
    >
      <span className="friend-thought" aria-live="polite">{thought}</span>
      <img src="assets/illustrations/smiski-watercolour-v2.png" alt="" />
    </button>
  );
}
