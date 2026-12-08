"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link } from "@/i18n/navigation";

export function StudioBooking({ isBn }: { isBn: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const animation = gsap.fromTo(section.querySelector("h2"),
      { y: 90 },
      {
        y: 0,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top 95%",
          end: "top 35%",
          scrub: 1.5,
          invalidateOnRefresh: true,
        },
      },
    );

    return () => {
      animation.scrollTrigger?.kill();
      animation.revert();
    };
  }, []);

  return (
    <section className="studio-booking" aria-labelledby="studio-booking-heading" ref={sectionRef}>
      <div className="studio-booking-inner">
        <h2 id="studio-booking-heading">{isBn ? "চলুন কথা বলি" : "Let’s Talk"}</h2>
        <Link href="/schedule" className="studio-booking-link">
          {isBn ? "কল বুক করুন" : "Book a Call"}
          <ArrowUpRight aria-hidden="true" size={40} strokeWidth={1.75} />
        </Link>
      </div>
    </section>
  );
}
