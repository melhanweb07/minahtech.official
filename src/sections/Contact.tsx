import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowUpRight, Globe2, Mail, Phone } from "lucide-react";
import { company } from "../data/company";
import { projects } from "../data/projects";
import { Reveal } from "../components/Motion";
import ContactForm from "../components/ContactForm";
import SocialMark from "../components/SocialMark";

type TrailPhoto = {
  id: number;
  image: string;
  x: number;
  y: number;
  rotation: number;
};

function updateSilk(event: ReactPointerEvent<HTMLDivElement>) {
  const isTouch = event.pointerType === "touch";
  if (
    !isTouch &&
    !window.matchMedia("(hover: hover) and (pointer: fine)").matches
  ) {
    return;
  }

  const bounds = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty(
    "--silk-x",
    `${((event.clientX - bounds.left) / bounds.width) * 100}%`,
  );
  event.currentTarget.style.setProperty(
    "--silk-y",
    `${((event.clientY - bounds.top) / bounds.height) * 100}%`,
  );
  event.currentTarget.dataset.silkActive = "true";
}

function resetSilk(event: ReactPointerEvent<HTMLDivElement>) {
  event.currentTarget.dataset.silkActive = "false";
}

export default function Contact({
  selectedService,
}: {
  selectedService: { name: string };
}) {
  const [trailPhotos, setTrailPhotos] = useState<TrailPhoto[]>([]);
  const nextTrailId = useRef(0);
  const nextProject = useRef(0);
  const lastTrailTime = useRef(0);

  function addTrailPhoto(event: ReactPointerEvent<HTMLDivElement>) {
    if (
      event.pointerType === "touch" ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }

    const now = performance.now();
    if (now - lastTrailTime.current < 120) return;
    lastTrailTime.current = now;

    const bounds = event.currentTarget.getBoundingClientRect();
    const project = projects[nextProject.current % projects.length];
    nextProject.current += 1;
    const id = nextTrailId.current++;

    setTrailPhotos((current) => [
      ...current.slice(-5),
      {
        id,
        image: project.image,
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
        rotation: (id % 2 === 0 ? 1 : -1) * (4 + (id % 3) * 2),
      },
    ]);
  }

  function removeTrailPhoto(id: number) {
    setTrailPhotos((current) => current.filter((photo) => photo.id !== id));
  }

  function clearTrail() {
    setTrailPhotos([]);
    lastTrailTime.current = 0;
  }

  return (
    <section
      id="contact"
      className="contact-section section-space"
      aria-labelledby="contact-title"
    >
      <div className="page-shell contact-grid">
        <Reveal className="contact-copy">
          <p className="eyebrow">
            <span className="section-number">05</span> LET'S MAKE IT HAPPEN
          </p>
          <h2 id="contact-title">
            Have a Project
            <br />
            in Mind<span className="accent">?</span>
          </h2>
          <p className="contact-introduction">
            Let's turn your ideas into something meaningful. Tell us what you're
            building, and let's make it happen.
          </p>
          <div className="contact-information">
            <a href={`mailto:${company.email}`}>
              <Mail size={19} strokeWidth={1.5} />
              <span>{company.email}</span>
              <ArrowUpRight size={16} />
            </a>
            <a href={company.phoneHref}>
              <Phone size={18} strokeWidth={1.5} />
              <span>{company.phone}</span>
              <ArrowUpRight size={16} />
            </a>
            <a href={company.website} target="_blank" rel="noopener noreferrer">
              <Globe2 size={19} strokeWidth={1.5} />
              <span>
                {company.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
              </span>
              <ArrowUpRight size={16} />
            </a>
          </div>
          <nav className="contact-social" aria-label="MINAH TECH social media">
            {company.socials
              .filter((social) => social.url)
              .map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${social.name} profile`}
                  title={social.name}
                >
                  <SocialMark name={social.name} />
                </a>
              ))}
          </nav>
          <div className="founder-signature">
            <span className="founder-monogram" aria-hidden="true">
              {company.founder
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)}
            </span>
            <div>
              <p>{company.founder}</p>
              <span>Founder, {company.name}</span>
            </div>
          </div>
          <p className="contact-note">
            Big ambition. Thoughtful solutions.
            <br />A real person on the other side.
          </p>
        </Reveal>
        <Reveal className="contact-form-wrap" delay={0.1}>
          <div
            className="contact-form-silk"
            data-silk-active="false"
            onPointerMove={updateSilk}
            onPointerDown={updateSilk}
            onPointerLeave={resetSilk}
            onPointerUp={resetSilk}
            onPointerCancel={resetSilk}
          >
            <h3 className="contact-form-title">Tell us about your project</h3>
            <ContactForm selectedService={selectedService} />
          </div>
        </Reveal>
      </div>
      <div
        className="contact-gallery contact-gallery--wide page-shell"
        role="group"
        aria-label="MINAH TECH project gallery"
        onPointerMove={addTrailPhoto}
        onPointerLeave={clearTrail}
      >
        <div className="contact-gallery-ring">
          {projects.map((project) => (
            <figure
              className={`contact-gallery-card contact-gallery-card--${project.imageType} contact-gallery-card--${project.id}`}
              key={project.id}
            >
              <img
                src={project.image}
                alt={project.imageAlt}
                loading="lazy"
                decoding="async"
              />
            </figure>
          ))}
        </div>
        <div className="contact-gallery-trail" aria-hidden="true">
          {trailPhotos.map((photo) => (
            <img
              className="contact-gallery-trail-photo"
              key={photo.id}
              src={photo.image}
              alt=""
              loading="lazy"
              decoding="async"
              onAnimationEnd={() => removeTrailPhoto(photo.id)}
              style={
                {
                  left: photo.x,
                  top: photo.y,
                  "--trail-rotation": `${photo.rotation}deg`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
}
