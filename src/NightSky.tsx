import { useEffect, useRef } from "react";

// A repeatable sky keeps the constellations in place across page changes.
function starField() {
  let seed = 1306;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  return Array.from({ length: 375 }, (_, index) => {
    const x = random() * 900;
    const y = random() * 700;
    const color = ["#ffeaff", "#b9dfff", "#e8ceff"][index % 3];
    const opacity = 0.25 + random() * 0.7;
    return index % 32 === 0 ? (
      <use key={index} href="#glowing-star" x={x} y={y} fill={color} opacity={opacity} />
    ) : (
      <circle key={index} cx={x} cy={y} r={0.35 + random() ** 3} fill={color} opacity={opacity} />
    );
  });
}

const stars = starField();

export function NightSky() {
  const meteor = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const element = meteor.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    let flight: Animation | undefined;
    const between = (min: number, max: number) => min + Math.random() * (max - min);

    function launch() {
      const leftward = Math.random() < 0.5;
      const angle = between(12, 28);
      const distance = Math.min(innerWidth * between(.38, .75), innerHeight * .8);
      element.style.left = between(leftward ? 70 : 4, leftward ? 96 : 30) + "%";
      // Keep most of the trail in the open sky above the first row of cards.
      const drop = distance * Math.sin(angle * Math.PI / 180);
      const skyHeight = Math.min(innerHeight * .55, innerWidth <= 600 ? 250 : 310);
      element.style.top = between(6, Math.max(24, skyHeight - drop * .8)) + "px";
      element.style.width = Math.min(180, distance * between(.35, .65)) + "px";
      element.style.rotate = (leftward ? 180 - angle : angle) + "deg";
      flight = element.animate([
        { transform: "translateX(0) scaleX(.1)", opacity: 0 },
        { opacity: 1, offset: .24 },
        { transform: `translateX(${distance * .72}px) scaleX(1)`, opacity: .95, offset: .7 },
        { transform: `translateX(${distance}px) scaleX(.25)`, opacity: 0 },
      ], { duration: between(900, 1550) });
      timer = window.setTimeout(launch, between(6500, 17000));
    }

    function stop() {
      clearTimeout(timer);
      flight?.cancel();
    }
    function sync() {
      stop();
      if (document.documentElement.dataset.theme === "dark" && !document.hidden && !motion.matches) {
        timer = window.setTimeout(launch, between(1500, 4000));
      }
    }
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      stop();
      observer.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <div className="night-sky" aria-hidden="true">
      <svg width="100%" height="100%">
        <defs>
          <radialGradient id="starlight">
            <stop stopColor="#f5e2ff" stopOpacity=".8" />
            <stop offset="1" stopColor="#ae8cff" stopOpacity="0" />
          </radialGradient>
          <g id="glowing-star">
            <circle r="12" fill="url(#starlight)" />
            <path d="M0 -7 Q.5 -.6 5 0 Q.5 .6 0 7 Q-.5 .6 -5 0 Q-.5 -.6 0 -7" />
          </g>
          <pattern id="stars" patternUnits="userSpaceOnUse" width="900" height="700">
            {stars}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#stars)" />
      </svg>
      <span ref={meteor} className="shooting-star" />
    </div>
  );
}
