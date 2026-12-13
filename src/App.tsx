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
import { SmiskiCompanion } from "./companion/SmiskiCompanion";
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
  }
  return (
    <>
      <Layout active={active}>{content}</Layout>
      <SmiskiCompanion />
      <VinylPlayer />
    </>
  );
}
