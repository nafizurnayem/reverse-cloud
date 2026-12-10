import { Fragment } from "react";
import Image from "next/image";
import { HeroDotField } from "./home/hero-dot-field";
import styles from "./services-hero.module.css";
// One or more stacks for each service area: web/SaaS, backend, data, AI, cloud, design, and hardware.
const technologies = ["Python", "TypeScript", "React", "Next.js", "Node.js", "FastAPI", "PostgreSQL", "Supabase", "OpenAI", "Ollama", "Docker", "AWS", "Figma", "ESP32"];
const headingLines = [["Software", "&"], ["AI", "Development"]];
const wordDelay = (index: number) => `${120 + index * 80}ms`;
const headingWordCount = headingLines.flat().length;

export function ServicesHero() {
  let wordIndex = 0;
  return <>
    <section className={styles.hero} aria-labelledby="services-heading">
      {/* Same look as the schedule page: drifting soft light and dots that scatter from the mouse. */}
      <div className={styles.aurora} aria-hidden="true">
        <span className={styles.blush} />
        <span className={styles.sky} />
        <span className={styles.lilac} />
        <span className={styles.mint} />
      </div>
      <HeroDotField />
      <div className={styles.copy}>
        <p className={`${styles.eyebrow} ${styles.fade}`} style={{ animationDelay: "40ms" }}>DESIGN · DEVELOPMENT · AI</p>
        <h1 id="services-heading" aria-label="Software & AI Development.">
          <span aria-hidden="true">
            {headingLines.map((line, lineIndex) => <Fragment key={lineIndex}>
              {lineIndex > 0 && <br />}
              {line.map((word, index) => <Fragment key={word}>
                {index > 0 && " "}
                <span className={styles.word}><span style={{ animationDelay: wordDelay(wordIndex++) }}>{word}</span></span>
              </Fragment>)}
            </Fragment>)}
            <span className={styles.stop} style={{ animationDelay: `${120 + headingWordCount * 80 + 120}ms` }}>.</span>
          </span>
        </h1>
        <p className={`${styles.description} ${styles.fade}`} style={{ animationDelay: "650ms" }}>We design and build software around the way your business works. From SaaS platforms and AI assistants to databases and connected devices, our team takes your project from the first working prototype through launch and ongoing support.</p>
      </div>
      {/* Endless strip moving left to right; the second copy is decorative so the loop is seamless. */}
      <div className={`${styles.technologies} ${styles.fade}`} style={{ animationDelay: "850ms" }}>
        <div className={styles.track}>
          <ul className={styles.set} aria-label="Technologies we work with">{technologies.map(name => <li key={name}>{name}</li>)}</ul>
          <ul className={styles.set} aria-hidden="true">{technologies.map(name => <li key={name}>{name}</li>)}</ul>
        </div>
      </div>
    </section>
    <section className={styles.showcase} aria-label="Software and AI product showcase">
      <figure className={styles.frame}>
        <Image src="https://pub-d35cdb2fc9ec42e4b98a9a1a2ceec1ec.r2.dev/Services_Page_Images/services-showcase.png" alt="Reverse Cloud concept interfaces: an AI assistant on mobile, a desktop analytics dashboard, and an automation workflow." width={1672} height={941} sizes="(max-width: 768px) 100vw, 80vw" priority unoptimized />
      </figure>
    </section>
  </>;
}
