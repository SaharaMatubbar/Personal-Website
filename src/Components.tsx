import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ExternalLink,
  GraduationCap,
  Award,
  Languages,
  MoonStar,
  Sun,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { BotanicalCorner, Butterflies } from "./Art";
import { photos } from "./data";
import { Link } from "./router";
import { SmiskiCompanion } from "./companion/SmiskiCompanion";

const links = [
  ["Home", "index.html"],
  ["Jobs", "jobs.html"],
  ["Projects", "portfolio.html"],
  ["Hobbies", "hobbies.html"],
  ["About", "about.html"],
];
export function SocialLinks() {
  return (
    <div className="socials" aria-label="Social profiles">
      {["linkedin", "github", "instagram", "facebook"].map((name) => (
        <a
          key={name}
          href={
            (
              {
                linkedin: "https://www.linkedin.com/in/saharamatubbar/",
                github: "https://github.com/SaharaMatubbar",
                instagram: "https://www.instagram.com/ft_sahara.m/",
                facebook: "https://www.facebook.com/SMKTHV/",
              } as Record<string, string>
            )[name]
          }
          target="_blank"
          rel="noreferrer"
          aria-label={name}
        >
          <img src={`assets/icons/${name}.svg`} alt="" />
        </a>
      ))}
      <button
        className="theme-toggle"
        type="button"
        onClick={() => window.dispatchEvent(new Event("toggle-theme"))}
      >
        <span className="night-option"><MoonStar size={17} aria-hidden="true" /><span>Switch to night mode</span></span>
        <span className="day-option"><Sun size={18} aria-hidden="true" /><span>Switch to day mode</span></span>
      </button>
    </div>
  );
}
export function Header({ active }: { active: string }) {
  return (
    <header className="site-header">
      <a className="skip" href="#content">
        Skip to content
      </a>
      <BotanicalCorner />
      <BotanicalCorner side="right" />
      <Butterflies />
      <div className="header-identity">
        <SmiskiCompanion />
        <h1>Sahara Matubbar</h1>
        <svg className="name-line" viewBox="0 0 220 18" aria-hidden="true">
          <path d="M3 11c45-9 88 6 133-1 28-5 50-3 80 2" />
        </svg>
      </div>
      <SocialLinks />
      <nav className="cloud-nav" aria-label="Main navigation">
        {links.map(([label, url]) => (
          <Link
            className={`cloud ${active === label ? "active" : ""}`}
            aria-current={active === label ? "page" : undefined}
            key={label}
            href={url}
          >
            <svg viewBox="0 0 170 78" aria-hidden="true">
              <path d="M22 66C7 64 2 51 11 41c5-6 13-8 21-7C33 19 44 9 58 12 67 2 85 1 95 12c14-8 32-1 35 14 17-2 30 9 29 23-1 12-11 18-24 18Z" />
            </svg>
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="river-footer">
      <svg
        className="river-art"
        viewBox="0 0 1600 320"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          className="bank back"
          d="M0 80c190-50 330 55 535 10 218-48 305 65 513 6 185-52 342 25 552-18v242H0Z"
        />
        <path
          className="river-fill"
          d="M0 140c250-73 391 56 603 10 245-54 362 61 598 0 161-42 280 7 399-25v195H0Z"
        />
        <path
          className="water-line"
          d="M0 238c226-50 410 38 621 6 231-36 366 38 568 1 178-32 267 3 411-18"
        />
        <g className="footer-plants">
          <circle cx="28" cy="142" r="24" />
          <circle cx="62" cy="158" r="18" />
          <circle cx="1542" cy="143" r="29" />
          <circle cx="1576" cy="158" r="18" />
        </g>
      </svg>
      <div className="footer-content">
        <div>
          <h2>Sahara Matubbar</h2>
          <p>Computer Science student based in Halifax, Nova Scotia.</p>
          <a href="mailto:saharamatubbar@dal.ca">saharamatubbar@dal.ca</a>
        </div>
        <nav aria-label="Footer navigation">
          {links.map(([l, u]) => (
            <Link key={l} href={u}>
              {l}
            </Link>
          ))}
        </nav>
      </div>
      <div className="footer-bottom">
        <p>© 2026 Sahara Matubbar</p>
        <p className="farewell">Thanks for drifting by.</p>
      </div>
    </footer>
  );
}
export function Layout({
  active,
  children,
}: {
  active: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <Header active={active} />
      <motion.main
        id="content"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        {children}
      </motion.main>
      <Footer />
    </>
  );
}
export function Tags({ items }: { items: string[] }) {
  return (
    <div className="tags">
      {items.map((x) => (
        <span key={x}>{x}</span>
      ))}
    </div>
  );
}
export function PhotoCarousel() {
  const [index, setIndex] = useState(0),
    [playing, setPlaying] = useState(true);
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % photos.length), 5000);
    return () => clearInterval(t);
  }, [playing]);
  const move = (n: number) =>
    setIndex((i) => (i + n + photos.length) % photos.length);
  return (
    <section
      className="photo-card"
      aria-roledescription="carousel"
      aria-label="Featured moments"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}
    >
      <header>
        <span className="eyebrow">FEATURED MOMENTS</span>
        <span>{String(index + 1).padStart(2, "0")} / 05</span>
      </header>
      <div className="photo-frame">
        <AnimatePresence mode="wait">
          <motion.img
            key={photos[index][0]}
            src={photos[index][0]}
            alt={photos[index][1]}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            draggable="false"
          />
        </AnimatePresence>
      </div>
      <div className="carousel-controls">
        <button onClick={() => move(-1)} aria-label="Previous photo">
          <ChevronLeft />
        </button>
        <div>
          {photos.map((_, i) => (
            <button
              key={i}
              className={i === index ? "active" : ""}
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
            />
          ))}
        </div>
        <button onClick={() => move(1)} aria-label="Next photo">
          <ChevronRight />
        </button>
        <button
          onClick={() => setPlaying((p) => !p)}
          aria-label={
            playing ? "Pause automatic slideshow" : "Play automatic slideshow"
          }
        >
          {playing ? <Pause /> : <Play />}
        </button>
      </div>
    </section>
  );
}
export const profileCards = [
  {
    label: "Education",
    title: "Dalhousie University",
    text: "Bachelor of Applied Computer Science\n2023—2027",
    Icon: GraduationCap,
  },
  {
    label: "Recognition",
    title: "Six distinctions",
    text: "Academic achievement, citizenship, leadership, and contributions to the university community.",
    Icon: Award,
  },
  {
    label: "Languages",
    title: "Connecting across cultures",
    text: "Bengali · English · Hindi · Urdu",
    Icon: Languages,
  },
];
export function ButtonLink({
  href,
  children,
  secondary = false,
}: {
  href: string;
  children: React.ReactNode;
  secondary?: boolean;
}) {
  const body = (
    <>
      {children}
      <ExternalLink size={15} aria-hidden="true" />
    </>
  );
  return href.endsWith(".html") ? (
    <Link className={`button ${secondary ? "secondary" : ""}`} href={href}>
      {body}
    </Link>
  ) : (
    <a className={`button ${secondary ? "secondary" : ""}`} href={href}>
      {body}
    </a>
  );
}
