"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import {
  calculateTopServices,
  TopServiceResult,
  WizardQuestion,
} from "@/lib/wizard-engine";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";

interface PricingServiceFinderProps {
  questions: WizardQuestion[];
  locale: string;
  labels: {
    title: string;
    subtitle: string;
    launch: string;
    stepLabel: string;
    multiHint: string;
    next: string;
    back: string;
    calculate: string;
    restart: string;
    resultsTitle: string;
    matchLabel: string;
    startingFrom: string;
    customQuote: string;
    viewService: string;
    requestService: string;
  };
}

function subscribeHash(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function getHashSnapshot() {
  return window.location.hash === "#service-finder";
}

function getServerHashSnapshot() {
  return false;
}

/**
 * Compact interactive Service Finder card placed at the top-right of Pricing.
 * Opens as a floating popover overlay so surrounding page layout never shifts.
 */
export function PricingServiceFinder({ questions, locale, labels }: PricingServiceFinderProps) {
  const hashMatches = useSyncExternalStore(subscribeHash, getHashSnapshot, getServerHashSnapshot);
  const [manualOpen, setManualOpen] = useState<boolean | null>(null);
  const isExpanded = manualOpen ?? hashMatches;

  const containerRef = useRef<HTMLElement>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [results, setResults] = useState<TopServiceResult[] | null>(null);

  useEffect(() => {
    if (!isExpanded) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setManualOpen(false);
      }
    }

    function handlePointerDown(e: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setManualOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isExpanded]);

  const currentQ = questions[currentStep];
  const totalSteps = questions.length;
  const isLastStep = currentStep === totalSteps - 1;
  const currentSelected = (currentQ ? answers[currentQ.key] : []) || [];
  const hasSelection = currentSelected.length > 0;

  const handleSelect = (optionId: string) => {
    if (!currentQ) return;
    if (currentQ.kind === "single") {
      setAnswers((prev) => ({ ...prev, [currentQ.key]: [optionId] }));
      return;
    }
    setAnswers((prev) => {
      const existing = prev[currentQ.key] || [];
      const updated = existing.includes(optionId)
        ? existing.filter((id) => id !== optionId)
        : [...existing, optionId];
      return { ...prev, [currentQ.key]: updated };
    });
  };

  const handleNext = () => {
    if (isLastStep) {
      setResults(calculateTopServices(answers, questions));
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleRestart = () => {
    setAnswers({});
    setResults(null);
    setCurrentStep(0);
  };

  return (
    <aside
      ref={containerRef}
      id="service-finder"
      className="relative scroll-mt-28 w-full shrink-0"
    >
      {/* Fixed-height trigger card matching sidebar width so layout never shifts */}
      <div
        className={`rounded-2xl border border-pink-400/40 bg-gradient-to-r from-pink-700 via-pink-600 to-rose-500 p-3.5 text-white shadow-lg shadow-pink-950/15 ring-1 ring-white/15 transition-all duration-300 hover:shadow-xl ${
          !isExpanded ? "service-finder-vibrate" : ""
        }`}
      >
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-sm">
              <Sparkles className="h-4 w-4" />
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-xs font-bold tracking-tight text-white">{labels.title}</p>
              <p className="truncate text-[11px] text-pink-50/90">{labels.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            aria-expanded={isExpanded}
            aria-controls="service-finder-popover"
            onClick={() => setManualOpen(!isExpanded)}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-[11px] font-bold text-pink-700 shadow-sm transition-all hover:bg-pink-50 active:scale-[0.98]"
          >
            <span>{labels.launch}</span>
            <ChevronDown
              className={`h-3 w-3 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      </div>

      {/* Floating overlay panel — does not push content below */}
      {isExpanded && (
        <div
          id="service-finder-popover"
          role="dialog"
          aria-label={labels.title}
          className="absolute right-0 top-full z-40 mt-2.5 w-[min(92vw,23.5rem)] max-h-[75vh] overflow-y-auto rounded-2xl border border-pink-500/25 bg-card shadow-2xl shadow-pink-950/15"
        >
          <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-pink-700 via-pink-600 to-rose-500 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-white/15 text-white ring-1 ring-white/25">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <div className="leading-tight">
                <span className="block text-xs font-bold text-white">{labels.title}</span>
                <span className="block text-[10px] text-pink-50/90">{labels.subtitle}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setManualOpen(false)}
              aria-label={locale === "bn" ? "বন্ধ করুন" : "Close Service Finder"}
              className="rounded-lg p-1 text-pink-50/85 transition-colors hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-4">
            {results ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-foreground">{labels.resultsTitle}</span>
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-pink-700 hover:underline"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>{labels.restart}</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {results.map((res, idx) => {
                    const service = res.service;
                    const name = locale === "bn" ? service.name_bn : service.name_en;
                    const price = service.starting_from_usd
                      ? `$${service.starting_from_usd.toLocaleString()} USD`
                      : labels.customQuote;

                    return (
                      <div
                        key={service.slug}
                        className={`rounded-xl border p-2.5 ${
                          idx === 0
                            ? "border-pink-500/40 bg-pink-50/70"
                            : "border-border/70 bg-background/60"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-bold text-foreground">
                            #{idx + 1} {name}
                          </span>
                          <Badge
                            variant={idx === 0 ? "default" : "secondary"}
                            className={`shrink-0 px-1.5 py-0 text-[10px] ${
                              idx === 0 ? "bg-pink-600 text-white hover:bg-pink-700" : ""
                            }`}
                          >
                            {labels.matchLabel.replace("{pct}", String(res.matchPercentage))}
                          </Badge>
                        </div>
                        <div className="mt-1.5 flex items-center justify-between text-[11px]">
                          <span className="text-muted-foreground">
                            {labels.startingFrom}: <strong className="text-foreground">{price}</strong>
                          </span>
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/services/${service.slug}`}
                              onClick={() => setManualOpen(false)}
                              className="font-semibold text-muted-foreground hover:text-foreground"
                            >
                              {labels.viewService}
                            </Link>
                            <Link
                              href={`/contact?service=${service.slug}`}
                              onClick={() => setManualOpen(false)}
                              className="font-semibold text-pink-700 hover:underline"
                            >
                              {labels.requestService} →
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : currentQ ? (
              <div className="space-y-3">
                {/* Progress */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                    <span>
                      {labels.stepLabel
                        .replace("{current}", String(currentStep + 1))
                        .replace("{total}", String(totalSteps))}
                    </span>
                    <span className="text-pink-700">
                      {Math.round(((currentStep + 1) / totalSteps) * 100)}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-pink-100">
                    <div
                      className="h-full bg-pink-600 transition-all duration-300"
                      style={{ width: `${Math.round(((currentStep + 1) / totalSteps) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  {currentQ.kind === "multi" && (
                    <p className="text-[10px] font-medium uppercase tracking-wider text-pink-700">
                      {labels.multiHint}
                    </p>
                  )}
                  <h3 className="text-sm font-bold leading-snug text-foreground">
                    {locale === "bn" ? currentQ.text_bn : currentQ.text_en}
                  </h3>
                </div>

                <div className="max-h-56 space-y-1.5 overflow-y-auto pr-0.5">
                  {currentQ.options.map((opt) => {
                    const isSelected = currentSelected.includes(opt.id);
                    const label = locale === "bn" ? opt.label_bn : opt.label_en;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelect(opt.id)}
                        className={`flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left text-xs transition-all ${
                          isSelected
                            ? "border-pink-600 bg-pink-50 font-semibold text-pink-950 shadow-sm"
                            : "border-border/70 bg-background/60 text-foreground hover:border-pink-400/50 hover:bg-pink-50/40"
                        }`}
                      >
                        <span
                          className={`grid h-4 w-4 shrink-0 place-items-center rounded border ${
                            isSelected
                              ? "border-pink-600 bg-pink-600 text-white"
                              : "border-muted-foreground/40 bg-background"
                          }`}
                        >
                          {isSelected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                        </span>
                        <span className="leading-snug">{label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between border-t border-border/60 pt-2.5">
                  <button
                    type="button"
                    onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1))}
                    disabled={currentStep === 0}
                    className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold text-foreground disabled:cursor-not-allowed disabled:opacity-40 hover:bg-muted"
                  >
                    <ArrowLeft className="h-3 w-3" />
                    <span>{labels.back}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    disabled={!hasSelection}
                    className="inline-flex items-center gap-1 rounded-lg bg-pink-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-50 hover:bg-pink-700"
                  >
                    <span>{isLastStep ? labels.calculate : labels.next}</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </aside>
  );
}
