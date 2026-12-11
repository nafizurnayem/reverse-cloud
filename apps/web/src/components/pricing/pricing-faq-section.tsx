"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  CreditCard,
  FileText,
  HelpCircle,
  RefreshCw,
} from "lucide-react";

export interface PricingFaqItem {
  q: string;
  a: string;
}

interface PricingFaqSectionProps {
  title: string;
  subtitle: string;
  locale: string;
  faqs: PricingFaqItem[];
}

const FAQ_STYLES = [
  {
    icon: CreditCard,
    badge: "bg-pink-500/15 text-pink-600 ring-pink-500/25",
    openCard: "border-pink-400/50 bg-gradient-to-br from-pink-50/70 via-card to-card shadow-md",
    hoverCard: "hover:border-pink-300/70",
    openTitle: "text-pink-700",
    answerLine: "border-pink-400/50",
    openToggle: "border-pink-600 bg-pink-600 text-white",
  },
  {
    icon: RefreshCw,
    badge: "bg-emerald-500/15 text-emerald-700 ring-emerald-500/25",
    openCard: "border-emerald-400/50 bg-gradient-to-br from-emerald-50/70 via-card to-card shadow-md",
    hoverCard: "hover:border-emerald-300/70",
    openTitle: "text-emerald-800",
    answerLine: "border-emerald-400/50",
    openToggle: "border-emerald-600 bg-emerald-600 text-white",
  },
  {
    icon: FileText,
    badge: "bg-amber-500/15 text-amber-700 ring-amber-500/25",
    openCard: "border-amber-400/50 bg-gradient-to-br from-amber-50/70 via-card to-card shadow-md",
    hoverCard: "hover:border-amber-300/70",
    openTitle: "text-amber-800",
    answerLine: "border-amber-400/50",
    openToggle: "border-amber-600 bg-amber-600 text-white",
  },
  {
    icon: HelpCircle,
    badge: "bg-indigo-500/15 text-indigo-700 ring-indigo-500/25",
    openCard: "border-indigo-400/50 bg-gradient-to-br from-indigo-50/70 via-card to-card shadow-md",
    hoverCard: "hover:border-indigo-300/70",
    openTitle: "text-indigo-800",
    answerLine: "border-indigo-400/50",
    openToggle: "border-indigo-600 bg-indigo-600 text-white",
  },
] as const;

/**
 * Interactive, playfully styled FAQ accordion for the Pricing page with smooth
 * expand/collapse transitions and an Expand All / Collapse All toggle.
 */
export function PricingFaqSection({
  title,
  subtitle,
  locale,
  faqs,
}: PricingFaqSectionProps) {
  const [openIndices, setOpenIndices] = useState<number[]>([0]);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.08 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const allOpen = openIndices.length === faqs.length;

  const toggleIndex = (idx: number) => {
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx],
    );
  };

  const toggleAll = () => {
    setOpenIndices(allOpen ? [] : faqs.map((_, idx) => idx));
  };

  return (
    <section
      ref={sectionRef}
      className="mt-20 overflow-x-clip"
      aria-labelledby="faqs-heading"
    >
      <div
        className={`mx-auto max-w-2xl text-center transition-all duration-700 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
          isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
        }`}
      >
        <h2 id="faqs-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">
          {title}
        </h2>
        <p className="mt-2.5 text-base text-muted-foreground">{subtitle}</p>
      </div>

      <div className="mx-auto mt-8 max-w-3xl">
        <div
          className={`mb-3 flex justify-end transition-all duration-700 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          }`}
          style={{ transitionDelay: isVisible ? "100ms" : "0ms" }}
        >
          <button
            type="button"
            onClick={toggleAll}
            className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card px-3.5 py-1.5 text-xs font-semibold text-muted-foreground shadow-subtle transition-all hover:border-primary/40 hover:text-primary active:scale-95"
          >
            <span>
              {allOpen
                ? locale === "bn"
                  ? "সব বন্ধ করুন"
                  : "Collapse all"
                : locale === "bn"
                  ? "সবগুলো খুলুন"
                  : "Expand all"}
            </span>
          </button>
        </div>

        <div className="space-y-3.5">
          {faqs.map((faq, idx) => {
            const isOpen = openIndices.includes(idx);
            const style = FAQ_STYLES[idx % FAQ_STYLES.length];
            const Icon = style.icon;
            const panelId = `pricing-faq-panel-${idx}`;
            const fromLeft = idx % 2 === 0;

            return (
              <div
                key={idx}
                onMouseEnter={() => setOpenIndices([idx])}
                style={{ transitionDelay: isVisible ? `${140 + idx * 140}ms` : "0ms" }}
                className={`group rounded-2xl border-2 bg-card transition-all duration-700 ease-out motion-reduce:translate-x-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
                  isVisible
                    ? "translate-x-0 opacity-100"
                    : fromLeft
                      ? "-translate-x-16 opacity-0"
                      : "translate-x-16 opacity-0"
                } ${
                  isOpen
                    ? style.openCard
                    : `border-border/70 shadow-subtle hover:-translate-y-0.5 hover:shadow-md ${style.hoverCard}`
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleIndex(idx)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left text-base font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <span className="flex items-center gap-3.5">
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl ring-1 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 ${
                        isOpen ? "scale-110 rotate-6" : ""
                      } ${style.badge}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="flex flex-col">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        FAQ {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={`leading-snug transition-colors ${
                          isOpen ? style.openTitle : "group-hover:text-foreground"
                        }`}
                      >
                        {faq.q}
                      </span>
                    </span>
                  </span>

                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-all duration-300 group-hover:scale-105 ${
                      isOpen
                        ? `rotate-180 ${style.openToggle}`
                        : "border-border/70 bg-background text-muted-foreground"
                    }`}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </span>
                </button>

                <div
                  id={panelId}
                  role="region"
                  aria-hidden={!isOpen}
                  className={`grid transition-all duration-300 ease-out ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-5 pb-5 pt-0 sm:pl-[4.6rem]">
                      <p
                        className={`border-l-2 pl-3.5 text-sm leading-relaxed text-muted-foreground sm:text-[15px] ${style.answerLine}`}
                      >
                        {faq.a}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
