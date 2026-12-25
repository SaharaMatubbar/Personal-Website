import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { motion } from "motion/react";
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
import photography from "./photography-gallery.json";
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
const categories = ["Co-op", "On-campus", "Part-time", "Volunteering"] as const;
const filters = ["All", ...categories] as const;
const groups = categories.map(category => ({
  category,
  roles: experiences.filter(job => job.category === category),
}));

function ExperienceSection({ group, preview }: {
  group: (typeof groups)[number];
  preview: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const { category, roles } = group;
  const limit = 3;
  const id = `roles-${category.toLowerCase()}`;
  const visible = preview && !expanded ? roles.slice(0, limit) : roles;
  return (
    <section className="role-section" aria-labelledby={id + "-title"}>
      <h3 id={id + "-title"}>{category} <span>{roles.length}</span></h3>
      <div className="role-list" id={id}>
        {visible.map(job => (
          <details className="experience-card" key={job.role + job.date}>
            <summary>
              <span className="role-name">{job.role}</span>
              <span className="role-org">{job.org}</span>
              <span className="role-date">{job.date}</span>
              <ChevronDown size={18} aria-hidden="true" />
            </summary>
            <div className="experience-body">
              <p className="experience-teaser">{job.description}</p>
              {job.tags && <Tags items={job.tags} />}
            </div>
          </details>
        ))}
      </div>
      {preview && roles.length > limit && (
        <button
          className="role-more"
          aria-controls={id}
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Show fewer" : `Show ${roles.length - limit} more`} {category.toLowerCase()} roles
        </button>
      )}
    </section>
  );
}

function Experience() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const shown = groups.filter(group => filter === "All" || group.category === filter);
  return (
    <div className="experience-layout">
      <div className="experience-intro">
        <h2>Work, leadership, and <em>community.</em></h2>
        <p>Select a role to read what I did.</p>
        <div className="filter-list" role="group" aria-label="Filter experience">
          {filters.map(f => (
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
      </div>
      {shown.map(group => (
        <ExperienceSection key={filter + group.category} group={group} preview={filter === "All"} />
      ))}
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
    { symbol: "✦", title: "Henna art", text: "Slow, detailed patterns and the joy of making something personal by hand.", note: "lines · florals · celebration", href: "henna.html", action: "Click on this to see the designs" },
    { symbol: "◉", title: "Photography", text: "Collecting warm light, waterfront walks, and the small details that make a day memorable.", note: "light · places · little moments", href: "photography.html", action: "View photography" },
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
function PhotographyGallery() {
  return (
    <div className="cooking-page">
      <div className="cooking-back"><ButtonLink href="hobbies.html" secondary>Back to Hobbies</ButtonLink></div>
      <section className="hobbies-intro">
        <span className="eyebrow">PHOTOGRAPHY</span>
        <h2>Light through <em>the seasons.</em></h2>
        <div className="photography-profiles">
          <ButtonLink href="https://www.instagram.com/sahara_sowya/">@sahara_sowya</ButtonLink>
          <ButtonLink href="https://www.instagram.com/ft_sahara.m/">@ft_sahara.m</ButtonLink>
        </div>
      </section>
      <div className="cooking-gallery photography-gallery" aria-label="Photography gallery">
        {photography.map(({ file, alt }) => (
          <figure key={file}>
            <img src={`assets/photography/${file}`} alt={alt} loading="lazy" decoding="async" />
          </figure>
        ))}
      </div>
    </div>
  );
}

function HennaGallery() {
  return (
    <div className="cooking-page">
      <div className="cooking-back"><ButtonLink href="hobbies.html" secondary>Back to Hobbies</ButtonLink></div>
      <section className="hobbies-intro">
        <span className="eyebrow">HENNA ART</span>
        <h2>Mehendi by <em>Sahara</em></h2>
        <ButtonLink href="https://www.instagram.com/hfx_henna_stories/">@hfx_henna_stories</ButtonLink>
      </section>
      <section className="henna-showcase" aria-label="Henna designs">
        <div>
          <img src="assets/henna/15.jpg" alt="Two hands with circular floral henna and patterned cuffs" loading="lazy" />
          <img src="assets/henna/12.jpg" alt="A winding leafy henna design from palm to wrist" loading="lazy" />
          <img src="assets/henna/13.jpg" alt="Delicate henna motifs on the back of a hand with a gold watch" loading="lazy" />
          <img src="assets/henna/9.jpg" alt="Matching intricate henna covering both palms and forearms" loading="lazy" />
        </div>
      </section>
    </div>
  );
}

const cookingPreviews = import.meta.glob<string>("./cooking-previews/*.webp", {
  eager: true,
  import: "default",
  query: "?url",
});
const cookingDate = new Intl.DateTimeFormat("en-CA", {
  year: "numeric", month: "long", day: "numeric",
});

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
            <img
              src={cookingPreviews[`./cooking-previews/${photo.file}.webp`]}
              alt={`Cooking photo ${index + 1}`}
              loading={index < 4 ? "eager" : "lazy"}
              decoding="async"
            />
            <figcaption>
              <time dateTime={photo.capturedAt}>{cookingDate.format(new Date(photo.capturedAt))}</time>
            </figcaption>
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
        <p>A few favourites from my sketchbooks, from tiny ink studies to colourful landscapes.</p>
      </section>
      <div className="cooking-gallery drawing-gallery" aria-label="Drawing gallery">
        {drawingMedia.map((item) => (
          <figure key={`${item.account}-${item.file}`}>
            <img src={`assets/photos/drawings/${item.account}/${encodeURIComponent(item.file)}`} alt={item.alt} loading="lazy" decoding="async" />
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
  } else if (page === "photography.html") {
    active = "Hobbies";
    content = <PhotographyGallery />;
  } else if (page === "henna.html") {
    active = "Hobbies";
    content = <HennaGallery />;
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
