import Image from "next/image";
import styles from "./services-hero.module.css";
const technologies = ["Python", "TypeScript", "Next.js", "FastAPI", "PostgreSQL", "OpenAI", "Docker", "AWS"];
export function ServicesHero() {
  return <>
    <section className={styles.hero} aria-labelledby="services-heading">
      <div className={styles.copy}>
        <p className={styles.eyebrow}>DESIGN · DEVELOPMENT · AI</p>
        <h1 id="services-heading">Software &amp;<br/>AI Development<span>.</span></h1>
        <p className={styles.description}>We design and build software around the way your business works. From SaaS platforms and AI assistants to databases and connected devices, our team takes your project from the first working prototype through launch and ongoing support.</p>
      </div>
      <div className={styles.technologies} aria-label="Technologies we work with">{technologies.map(name=><span key={name}>{name}</span>)}</div>
    </section>
    <section className={styles.showcase} aria-label="Software and AI product showcase">
      <figure className={styles.frame}>
        <Image src="https://pub-d35cdb2fc9ec42e4b98a9a1a2ceec1ec.r2.dev/Services_Page_Images/services-showcase.png" alt="Reverse Cloud concept interfaces: an AI assistant on mobile, a desktop analytics dashboard, and an automation workflow." width={1672} height={941} sizes="(max-width: 768px) 100vw, 80vw" priority unoptimized />
      </figure>
    </section>
  </>;
}
