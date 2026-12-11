"use client";

import { useEffect } from "react";

// Settle points are marked in the page with data attributes:
//   data-settle="start"   the element's top meets the top of the screen
//   data-settle="center"  the element sits in the middle of the screen, below the navigation
//   data-settle="pin"     a point inside a pinned (sticky) scroll scene; data-settle-at gives
//                         how far through the scene, from 0 to 1
// Several can be combined, e.g. data-settle="start pin". data-settle-reach sets how far away,
// in screen heights, a point still pulls (default 0.45).
//
// When scrolling stops near a point, the page glides onto it. It only glides in the direction
// the visitor was already scrolling, so scrolling on past a point is never pulled back.

const NAV_HEIGHT = 84;

// Gentle start, gentle landing.
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

// Layout position, ignoring transforms from scroll animations.
function pageTop(element: HTMLElement) {
  let top = 0;
  for (let node: HTMLElement | null = element; node; node = node.offsetParent as HTMLElement | null) {
    top += node.offsetTop;
  }
  return top;
}

type Stop = { y: number; reach: number };

function collectStops(): Stop[] {
  const viewport = window.innerHeight;
  const stops: Stop[] = [];
  document.querySelectorAll<HTMLElement>("[data-settle]").forEach((element) => {
    const reach = viewport * Number(element.dataset.settleReach ?? 0.45);
    const top = pageTop(element);
    const height = element.offsetHeight;
    for (const kind of (element.dataset.settle ?? "").split(/\s+/)) {
      if (kind === "start") {
        stops.push({ y: top, reach });
      } else if (kind === "center") {
        const room = viewport - NAV_HEIGHT;
        // Too tall to fit: line its top up just below the navigation instead.
        const y = height <= room ? top + height / 2 - (NAV_HEIGHT + room / 2) : top - NAV_HEIGHT;
        stops.push({ y, reach });
      } else if (kind === "pin") {
        const pinned = element.firstElementChild instanceof HTMLElement ? element.firstElementChild.offsetHeight : viewport;
        stops.push({ y: top + (height - pinned) * Number(element.dataset.settleAt ?? 1), reach });
      }
    }
  });
  return stops;
}

export function SectionSnap() {
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let timer = 0;
    let frame = 0;
    let gliding = false;
    let restingY = window.scrollY;

    const stopGlide = () => {
      if (!gliding) return;
      cancelAnimationFrame(frame);
      gliding = false;
      restingY = window.scrollY;
    };

    const glideTo = (target: number) => {
      const start = window.scrollY;
      const distance = target - start;
      // Longer trips take a little longer, within a calm range.
      const duration = Math.min(1400, Math.max(700, 450 + Math.abs(distance) * 0.9));
      const began = performance.now();
      gliding = true;
      const step = (now: number) => {
        const progress = Math.min(1, (now - began) / duration);
        window.scrollTo({ top: start + distance * easeInOutCubic(progress), behavior: "instant" });
        if (progress < 1) {
          frame = requestAnimationFrame(step);
        } else {
          gliding = false;
          restingY = window.scrollY;
        }
      };
      frame = requestAnimationFrame(step);
    };

    const settle = () => {
      const y = window.scrollY;
      const direction = Math.sign(y - restingY);
      restingY = y;
      // Leave scrolling fully in the visitor's hands when they ask for less motion.
      if (direction === 0 || reduceMotion.matches) return;

      const maxY = document.documentElement.scrollHeight - window.innerHeight;
      let best: number | null = null;
      for (const stop of collectStops()) {
        const target = Math.min(Math.max(0, stop.y), maxY);
        const delta = target - y;
        // Only points ahead in the direction of travel, and close enough.
        if (Math.abs(delta) < 2 || Math.sign(delta) !== direction || Math.abs(delta) > stop.reach) continue;
        if (best === null || Math.abs(delta) < Math.abs(best - y)) best = target;
      }
      if (best !== null) glideTo(Math.round(best));
    };

    // Wait for a short pause so a run of wheel notches counts as one scroll.
    const onScroll = () => {
      if (gliding) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, 160);
    };
    // Any scroll input from the visitor takes over from the glide at once.
    const userInput = ["wheel", "touchstart", "keydown", "mousedown"] as const;

    window.addEventListener("scroll", onScroll, { passive: true });
    userInput.forEach((type) => window.addEventListener(type, stopGlide, { passive: true }));

    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      userInput.forEach((type) => window.removeEventListener(type, stopGlide));
    };
  }, []);

  return null;
}
