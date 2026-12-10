"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { Link } from "@/i18n/navigation";
import styles from "./footer-wordmark.module.css";

const word = "REVERSE CLOUD";

// Hover glow is for mouse pointers only; touch screens get the automatic sweep below.
function startGlow(event: PointerEvent<HTMLSpanElement>) {
  if (event.pointerType !== "mouse") return;
  const glow = event.currentTarget.querySelector<HTMLSpanElement>(`.${styles.glow}`);
  if (!glow) return;
  const box = glow.getBoundingClientRect();
  const x = event.clientX - box.left;
  const y = event.clientY - box.top;
  // Radius that reaches the farthest corner, so the light ends up covering the whole letter.
  const radius = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
  glow.style.setProperty("--x", `${x}px`);
  glow.style.setProperty("--y", `${y}px`);
  glow.style.setProperty("--full", `${Math.ceil(radius)}px`);
  glow.classList.add(styles.active);
}

function endGlow(event: PointerEvent<HTMLSpanElement>) {
  if (event.pointerType !== "mouse") return;
  event.currentTarget.querySelector(`.${styles.glow}`)?.classList.remove(styles.active);
}

const sweepStep = 0.18; // seconds between one letter and the next

export function FooterWordmark() {
  const lettersRef = useRef<HTMLSpanElement>(null);

  // On touch devices (no hover), run a looping wave of light across the letters from left to right
  // while the wordmark is on screen; it stops when scrolled away.
  useEffect(() => {
    const container = lettersRef.current;
    if (!container || !window.matchMedia("(hover: none)").matches) return;
    const glows = Array.from(container.querySelectorAll<HTMLSpanElement>(`.${styles.glow}`));
    const observer = new IntersectionObserver(([entry]) => {
      glows.forEach((glow, index) => {
        if (entry.isIntersecting) {
          const box = glow.getBoundingClientRect();
          glow.style.setProperty("--x", "0px");
          glow.style.setProperty("--y", `${box.height / 2}px`);
          glow.style.setProperty("--full", `${Math.ceil(Math.hypot(box.width, box.height / 2))}px`);
          glow.style.setProperty("--delay", `${index * sweepStep}s`);
          glow.classList.add(styles.sweep);
        } else {
          glow.classList.remove(styles.sweep);
        }
      });
    }, { threshold: 0.6 });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  return <>
  <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
    <filter id="rc-wordmark-outline" colorInterpolationFilters="sRGB">
      <feMorphology in="SourceGraphic" operator="erode" radius="1" result="inner" />
      <feComposite in="SourceGraphic" in2="inner" operator="out" />
    </filter>
    <filter id="rc-wordmark-outline-glow" colorInterpolationFilters="sRGB">
      <feMorphology in="SourceGraphic" operator="erode" radius="1.5" result="inner" />
      <feComposite in="SourceGraphic" in2="inner" operator="out" />
    </filter>
  </svg>
  <Link href="/" className={styles.link} aria-label="Reverse Cloud home">
    <span className={styles.text} aria-hidden="true">
      <span className={styles.base}>{word}</span>
      <span className={styles.letters} ref={lettersRef}>
        {Array.from(word).map((letter, index) => letter === " "
          ? <span key={index}> </span>
          : <span key={index} className={styles.letter} onPointerEnter={startGlow} onPointerLeave={endGlow}>
              {letter}
              <span className={styles.glow}>{letter}</span>
            </span>)}
      </span>
    </span>
  </Link>
  </>;
}
