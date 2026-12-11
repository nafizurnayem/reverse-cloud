"use client";

import { Briefcase, Calendar, Clock, Layers } from "lucide-react";

const ICONS = {
  briefcase: Briefcase,
  calendar: Calendar,
  clock: Clock,
  layers: Layers,
} as const;

const MODEL_ACCENTS = [
  {
    icon: "bg-zinc-900 text-white",
    card: "border-zinc-200/80 hover:border-zinc-400/70",
  },
  {
    icon: "bg-slate-700 text-white",
    card: "border-slate-200/80 hover:border-slate-400/70",
  },
  {
    icon: "bg-[#315e4a] text-white",
    card: "border-stone-200/80 hover:border-[#315e4a]/50",
  },
  {
    icon: "bg-primary text-primary-foreground",
    card: "border-rose-200/70 hover:border-primary/50",
  },
] as const;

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
 * Compact 4-column horizontal Engagement Models grid placed cleanly above the FAQs.
 */
export function EngagementModelsDock({ title, models }: EngagementModelsDockProps) {
  return (
    <section className="mt-16" aria-labelledby="engagement-models-heading">
      <div className="mb-6 flex items-center justify-between">
        <h2
          id="engagement-models-heading"
          className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
        >
          {title}
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {models.map((model, idx) => {
          const Icon = ICONS[model.iconName];
          const accent = MODEL_ACCENTS[idx % MODEL_ACCENTS.length];

          return (
            <div
              key={idx}
              className={`group flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-subtle transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${accent.card}`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl shadow-sm transition-transform duration-200 group-hover:scale-105 ${accent.icon}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <h3 className="text-sm font-bold leading-snug text-foreground">
                  {model.title}
                </h3>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {model.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
