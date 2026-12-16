import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Layout,
  PhotoCarousel,
  ButtonLink,
  Tags,
  profileCards,
} from "./Components";
import { BotanicalCorner } from "./Art";
import { awards, experiences, projects } from "./data";
import { useRouter } from "./router";
import { VinylPlayer } from "./music/VinylPlayer";
import cookingPhotos from "./cooking-gallery.json";
import drawingMedia from "./drawing-gallery.json";
function ProjectCard({ project }: { project: (typeof projects)[number] }) {
  return (
    <motion.article
      className={`project-card ${project.tone}`}
      whileHover={{ y: -4 }}
    >
      <header>
        <span>{project.category}</span>
        <time>{project.date}</time>
      </header>
      <h3>{project.title}</h3>
      <p>{project.description}</p>
      <Tags items={project.tags} />
    </motion.article>
  );
}
function Home() {
  return (
    <section className="home-hero">
      <PhotoCarousel />
      <article className="intro-card">
        <span className="eyebrow">TECHNOLOGY · PEOPLE · IMPACT</span>
        <h2>
          Technology with a <em>human touch.</em>
        </h2>
        <p>
          I’m a Computer Science student who likes building useful things and
          helping people. My experience includes software projects, technical
          support, community work, and henna art.
        </p>
        <p>
          I enjoy learning as I go and making things that work well for real
          people.
        </p>
        <div className="button-row">
          <ButtonLink href="portfolio.html">View projects</ButtonLink>
          <ButtonLink href="about.html" secondary>
            About me
          </ButtonLink>
        </div>
      </article>
    </section>
  );
}
const filters = [
  "All",
  "Co-op",
  "On-campus",
  "Part-time",
  "Volunteering",
] as const;
function Experience() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All"),
    shown =
      filter === "All"
        ? experiences
        : experiences.filter((e) => e.category === filter);
  return (
    <div className="editorial experience-layout">
      <aside className="page-aside">
        <span className="eyebrow">MY EXPERIENCE</span>
        <h2>
          Work, leadership, and <em>community.</em>
        </h2>
        <p>
          My experience spans technical co-ops, university roles,
          customer-facing work, and community leadership.
        </p>
        <div
          className="filter-list"
          role="group"
          aria-label="Filter experience"
        >
          {filters.map((f) => (
            <button
              className={filter === f ? "active" : ""}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              key={f}
            >
              {f}
            </button>
          ))}
        </div>
      </aside>
      <section className="timeline" aria-live="polite">
        <AnimatePresence mode="popLayout">
          {shown.map((e) => (
            <motion.details
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`experience-card ${e.details.length ? "" : "compact"}`}
              key={`${e.org}-${e.role}`}
            >
              <summary>
                <span className="timeline-dot" />
                <div>
                  <span className="eyebrow">{e.org}</span>
                  <h3>{e.role}</h3>
                  {e.details[0] && (
                    <p className="experience-teaser">{e.details[0]}</p>
                  )}
                </div>
                <time>{e.date}</time>
              </summary>
              {e.details.length > 0 && (
                <div className="experience-body">
                  {e.details.length > 1 && (
                    <ul>
                      {e.details.slice(1).map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  )}
                  {e.tags && <Tags items={e.tags} />}
                </div>
              )}
            </motion.details>
          ))}
        </AnimatePresence>
      </section>
    </div>
  );
}
function Projects() {
  return (
    <div className="editorial projects-layout">
      <aside className="page-aside">
        <span className="eyebrow">SELECTED PROJECTS</span>
        <h2>
          Things I’ve built with <em>purpose.</em>
        </h2>
        <p>
          Applications, research, and interactive experiences made with
          classmates and teams.
        </p>
        <BotanicalCorner />
      </aside>
      <section className="project-gallery">
        {projects.map((p) => (
          <ProjectCard key={p.title} project={p} />
        ))}
      </section>
    </div>
  );
}
function About() {
  return (
    <>
      <section className="about-intro">
        <span className="eyebrow">ABOUT ME</span>
        <h2>
          Technology makes sense to me when it feels <em>human.</em>
        </h2>
        <p>
          I’m Sahara Matubbar, a Computer Science student at Dalhousie
          University in Halifax. I like learning across disciplines, turning
          unfamiliar problems into approachable steps, and contributing to
          communities where people feel welcome.
        </p>
      </section>
      <section className="profile-grid">
        {profileCards.map(({ label, title, text, Icon }) => (
          <article key={label}>
            <span className="profile-icon">
              <Icon aria-hidden="true" />
            </span>
            <div>
              <span className="eyebrow">{label}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </article>
        ))}
      </section>
      <section className="awards">
        <header className="section-intro">
          <span className="eyebrow">RECOGNITION</span>
          <h2>
            Awards & <em>scholarships.</em>
          </h2>
        </header>
        <div>
          {awards.map((a) => (
            <article key={a.date + a.title}>
              <time>{a.date}</time>
              <h3>{a.title}</h3>
              <p>{a.text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="values">
        <span className="eyebrow">WHAT MATTERS TO ME</span>
        <div>
          <article>
            <h3>Stay curious.</h3>
            <p>
              I enjoy entering a new space with questions and learning from
              people who see the problem differently.
            </p>
          </article>
          <article>
            <h3>Make it useful.</h3>
            <p>
              I care about the person on the other side of the interface,
              service, event, or conversation.
            </p>
          </article>
          <article>
            <h3>Bring people along.</h3>
            <p>
              Volunteering and peer support have taught me that progress is
              better when it is shared.
            </p>
          </article>
        </div>
      </section>
      <section className="connect">
        <p>Interested in working together or starting a conversation?</p>
        <ButtonLink href="mailto:saharamatubbar@dal.ca">
          Email saharamatubbar@dal.ca
        </ButtonLink>
      </section>
    </>
  );
}
function Hobbies() {
  const hobbies: Array<{ symbol: string; title: string; text: string; note: string; href?: string; action?: string }> = [
    { symbol: "✦", title: "Henna art", text: "Slow, detailed patterns and the joy of making something personal by hand.", note: "lines · florals · celebration" },
    { symbol: "◉", title: "Photography", text: "Collecting warm light, waterfront walks, and the small details that make a day memorable.", note: "people · places · little moments" },
    { symbol: "♨", title: "Cooking", text: "Trying recipes, learning as I go, and making plates worth remembering.", note: "from my kitchen", href: "cooking.html", action: "Click on this to see the photos" },
    { symbol: "✎", title: "Drawing", text: "Sketches, paintings, and creative experiments collected through the years.", note: "from my sketchbook", href: "drawings.html", action: "Click on this to see the drawings" },
  ];
  return (
    <div className="hobbies-page">
      <section className="hobbies-intro">
        <span className="eyebrow">OFF THE CLOCK</span>
        <h2>Things that keep me <em>curious.</em></h2>
        <p>Creativity is how I slow down, notice more, and stay connected to the people and places around me.</p>
      </section>
      <section className="hobby-grid" aria-label="Sahara’s hobbies">
        {hobbies.map((hobby, index) => (
          <article className={`hobby-card hobby-${index + 1}`} key={hobby.title}>
            <span className="hobby-symbol" aria-hidden="true">{hobby.symbol}</span>
            <span className="eyebrow">{String(index + 1).padStart(2, "0")}</span>
            <h3>{hobby.title}</h3>
            <p>{hobby.text}</p>
            <small>{hobby.note}</small>
            {hobby.href && hobby.action && <ButtonLink href={hobby.href}>{hobby.action}</ButtonLink>}
          </article>
        ))}
      </section>
      <aside className="hobby-note"><span aria-hidden="true">♡</span><p>Made with music playing and probably a cup of tea nearby.</p></aside>
    </div>
  );
}
function CookingGallery() {
  return (
    <div className="cooking-page">
      <div className="cooking-back"><ButtonLink href="hobbies.html" secondary>Back to Hobbies</ButtonLink></div>
      <section className="hobbies-intro">
        <span className="eyebrow">FROM MY KITCHEN</span>
        <h2>Cooking, one plate <em>at a time.</em></h2>
        <p>A newest-first collection of things I’ve cooked, learned from, and enjoyed sharing.</p>
      </section>
      <div className="cooking-gallery" id="cooking-gallery">
        {cookingPhotos.map((photo, index) => (
          <figure key={photo.file}>
            <img src={`assets/photos/cooking/${encodeURIComponent(photo.file)}`} alt={`Cooking photo ${index + 1}`} loading="lazy" decoding="async" />
            <figcaption><time dateTime={photo.capturedAt}>{new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "long", day: "numeric" }).format(new Date(photo.capturedAt))}</time></figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
function DrawingGallery() {
  return (
    <div className="cooking-page drawing-page">
      <div className="cooking-back"><ButtonLink href="hobbies.html" secondary>Back to Hobbies</ButtonLink></div>
      <section className="hobbies-intro">
        <span className="eyebrow">FROM MY SKETCHBOOK</span>
        <h2>Drawn, painted, and <em>remembered.</em></h2>
        <p>A newest-first collection from my Drawing Highlights.</p>
      </section>
      <div className="cooking-gallery drawing-gallery" aria-label="Drawing gallery">
        {drawingMedia.map((item, index) => (
          <figure key={`${item.account}-${item.file}`}>
            <img src={`assets/photos/drawings/${item.account}/${encodeURIComponent(item.file)}`} alt={`Drawing ${index + 1}`} loading="lazy" decoding="async" />
            <figcaption><time dateTime={item.capturedAt}>{new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "long", day: "numeric" }).format(new Date(item.capturedAt))}</time></figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
export default function App() {
  const { path } = useRouter(),
    page = path.split("/").pop() || "index.html";
  let active = "Home",
    content = <Home />;
  if (page === "jobs.html") {
    active = "Jobs";
    content = <Experience />;
  } else if (page === "portfolio.html") {
    active = "Projects";
    content = <Projects />;
  } else if (page === "about.html") {
    active = "About";
    content = <About />;
  } else if (page === "hobbies.html") {
    active = "Hobbies";
    content = <Hobbies />;
  } else if (page === "cooking.html") {
    active = "Hobbies";
    content = <CookingGallery />;
  } else if (page === "drawings.html") {
    active = "Hobbies";
    content = <DrawingGallery />;
  }
  return (
    <>
      <Layout active={active}>{content}</Layout>
      <VinylPlayer />
    </>
  );
}
