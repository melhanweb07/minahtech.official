import { ArrowUpRight } from "lucide-react";
import { company } from "../data/company";
import { Reveal } from "../components/Motion";

export default function About() {
  return (
    <section
      id="about"
      className="about-section section-space"
      aria-labelledby="about-title"
    >
      <div className="page-shell about-grid">
        <Reveal className="about-heading">
          <p className="eyebrow">
            <span className="section-number">03</span> ABOUT MINAH TECH
          </p>
          <h2 id="about-title">
            Built for business.
            <br />
            Designed for <span className="accent">impact.</span>
          </h2>
        </Reveal>

        <Reveal className="about-copy" delay={0.08}>
          <p>{company.positioning}</p>
          <div className="about-purpose">
            <article aria-labelledby="about-mission-title">
              <h3 id="about-mission-title">Our mission</h3>
              <p>{company.mission}</p>
            </article>
            <article aria-labelledby="about-vision-title">
              <h3 id="about-vision-title">Our vision</h3>
              <p>{company.vision}</p>
            </article>
          </div>
          <div className="about-values" aria-label="Why work with us">
            {company.trustPoints.map((point, index) => (
              <div key={point.title}>
                <span>0{index + 1}</span>
                <div>
                  <strong>{point.title}</strong>
                  <p>{point.description}</p>
                </div>
              </div>
            ))}
          </div>
          <a className="text-link" href="#contact">
            Work with {company.name} <ArrowUpRight size={17} />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
