"use client";

import { useEffect, useState } from "react";
import { Briefcase, Calendar, Clock, Layers } from "lucide-react";

const ICONS = {
  briefcase: Briefcase,
  calendar: Calendar,
  clock: Clock,
  layers: Layers,
} as const;

export type EngagementModelIcon = keyof typeof ICONS;

export interface EngagementModelItem {
  iconName: EngagementModelIcon;
  title: string;
  description: string;
}

interface EngagementModelsDockProps {
  title: string;
  models: EngagementModelItem[];
}

/**
 * Fixed right-edge circular Engagement Models dock on desktop that fades out
 * when the page footer enters the viewport, and renders inline on smaller screens.
 */
export function EngagementModelsDock({ title, models }: EngagementModelsDockProps) {
  const [inFooter, setInFooter] = useState(false);

  useEffect(() => {
    const footer = document.querySelector("footer.shared-footer");
    if (!footer) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInFooter(entry.isIntersecting);
        }
      },
      { threshold: 0, rootMargin: "0px 0px 40px 0px" },
    );

    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (
    <aside
      aria-label={title}
      className={`mt-10 lg:fixed lg:right-4 lg:top-[55%] lg:z-30 lg:mt-0 lg:-translate-y-1/2 lg:transition-all lg:duration-300 ${
        inFooter
          ? "lg:pointer-events-none lg:translate-x-4 lg:opacity-0"
          : "lg:translate-x-0 lg:opacity-100"
      }`}
    >
      <p className="mb-3 text-center text-[11px] font-bold uppercase tracking-wider text-muted-foreground lg:sr-only">
        {title}
      </p>
      <div className="grid grid-cols-2 justify-items-center gap-5 sm:grid-cols-4 lg:flex lg:flex-col lg:items-center lg:gap-4">
        {models.map((model, idx) => {
          const Icon = ICONS[model.iconName];
          const arcId = `engagement-model-arc-${idx}`;
          return (
            <div
              key={idx}
              tabIndex={inFooter ? -1 : 0}
              aria-label={`${model.title}: ${model.description}`}
              title={`${model.title} — ${model.description}`}
              style={{ animationDelay: `${idx * 200}ms` }}
              className="engagement-model-enter group relative flex h-[84px] w-[84px] items-center justify-center outline-none"
            >
              {/* Permanent circular text curving along the top arc */}
              <svg
                viewBox="0 0 84 84"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              >
                <defs>
                  <path id={arcId} d="M 8,45 A 34,34 0 1,1 76,45" />
                </defs>
                <text className="fill-foreground text-[7.5px] font-bold uppercase tracking-[0.04em]">
                  <textPath href={`#${arcId}`} startOffset="50%" textAnchor="middle">
                    {model.title}
                  </textPath>
                </text>
              </svg>

              {/* Circular icon medallion */}
              <div className="mt-2 grid h-11 w-11 place-items-center rounded-full border border-border/80 bg-card/95 text-primary shadow-md backdrop-blur-md transition-all duration-200 group-hover:scale-105 group-hover:border-primary/50 group-hover:bg-primary group-hover:text-primary-foreground group-focus-visible:scale-105 group-focus-visible:border-primary/50 group-focus-visible:bg-primary group-focus-visible:text-primary-foreground">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
