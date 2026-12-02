"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Link } from "@/i18n/navigation";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type ServiceGroupItem = {
  slug: string;
  name: string;
  icon?: string | null;
};

export type ServiceGroup = {
  id: string;
  slug: string;
  name: string;
  category?: "software" | "hardware";
  services: ServiceGroupItem[];
};

export interface ServicesNavMenuProps {
  softwareLabel?: string;
  hardwareLabel?: string;
  softwareGroups?: ServiceGroup[];
  hardwareGroups?: ServiceGroup[];
  label?: string;
  href?: string;
  groups?: ServiceGroup[];
  isActive?: boolean;
  locale: string;
  isMobile?: boolean;
  onNavigate?: () => void;
}

export function ServicesNavMenu({
  softwareLabel,
  hardwareLabel,
  softwareGroups = [],
  hardwareGroups = [],
  label,
  href,
  groups = [],
  isActive = false,
  locale,
  isMobile = false,
  onNavigate,
}: ServicesNavMenuProps) {
  const isUnified = Boolean(softwareLabel && hardwareLabel);
  const sLabel = softwareLabel ?? label ?? "Software";
  const hLabel = hardwareLabel ?? "Hardware";

  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"software" | "hardware">("software");
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  const scheduleClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 140);
  }, []);

  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current); }, []);

  const currentGroups = isUnified
    ? activeTab === "hardware"
      ? hardwareGroups
      : softwareGroups
    : groups;

  const currentLabel = isUnified
    ? activeTab === "hardware"
      ? hLabel
      : sLabel
    : label ?? "Services";

  const currentHref = isUnified
    ? activeTab === "hardware"
      ? "/services?category=hardware"
      : "/services?category=software"
    : href ?? "/services";

  if (isMobile) {
    if (isUnified) {
      return (
        <div>
          <button
            type="button"
            onClick={() => setOpen((p) => !p)}
            className={cn(
              "flex w-full items-center justify-between rounded-lg px-3 py-2 text-base font-semibold transition-colors hover:bg-muted hover:text-foreground",
              isActive ? "bg-primary/10 text-primary" : "text-foreground/90"
            )}
          >
            <span className="flex items-center gap-1.5">
              <span>{sLabel}</span>
              <span className="text-muted-foreground/50 font-normal">/</span>
              <span>{hLabel}</span>
            </span>
            <ChevronDown className={cn("h-4 w-4 transition-transform duration-200 opacity-70", open && "rotate-180 opacity-100 text-primary")} />
          </button>
          {open && (
            <div className="mt-1 ml-3 border-l border-border pl-3 pt-1 space-y-2">
              <div className="flex items-center gap-1.5 p-1 bg-muted/70 rounded-lg">
                <button
                  type="button"
                  onClick={() => setActiveTab("software")}
                  className={cn(
                    "flex-1 rounded-md py-1.5 text-xs font-bold transition-all text-center",
                    activeTab === "software"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {sLabel} ({softwareGroups.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("hardware")}
                  className={cn(
                    "flex-1 rounded-md py-1.5 text-xs font-bold transition-all text-center",
                    activeTab === "hardware"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {hLabel} ({hardwareGroups.length})
                </button>
              </div>

              {currentGroups.length > 0 ? (
                <div className="space-y-1">
                  <Link
                    href={currentHref}
                    onClick={onNavigate}
                    className="block rounded-lg px-2 py-1 text-xs font-semibold text-primary hover:bg-primary/10 transition-colors"
                  >
                    {locale === "bn" ? `সব ${currentLabel} দেখুন →` : `View All ${currentLabel} →`}
                  </Link>
                  {currentGroups.map((group) => (
                    <Link
                      key={group.id}
                      href={`/services?group=${encodeURIComponent(group.slug)}#services-list`}
                      onClick={onNavigate}
                      className="block rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                    >
                      {group.name}
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="py-2 px-1">
                  <p className="text-xs text-muted-foreground">
                    {locale === "bn"
                      ? `কোনো ${currentLabel} গ্রুপ তৈরি করা হয়নি।`
                      : `No ${currentLabel.toLowerCase()} groups configured yet.`}
                  </p>
                  <Link
                    href={currentHref}
                    onClick={onNavigate}
                    className="mt-1 block text-xs font-medium text-primary hover:underline"
                  >
                    {locale === "bn" ? `সব ${currentLabel} দেখুন →` : `View all ${currentLabel.toLowerCase()} services →`}
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      );
    }

    // Single menu mobile fallback
    return (
      <div>
        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          className={cn(
            "flex w-full items-center justify-between rounded-lg px-3 py-2 text-base font-semibold transition-colors hover:bg-muted hover:text-foreground",
            isActive ? "bg-primary/10 font-bold text-primary" : "text-muted-foreground"
          )}
        >
          <span>{label}</span>
          <ChevronDown className={cn("h-4 w-4 transition-transform duration-200", open && "rotate-180")} />
        </button>
        {open && groups.length > 0 && (
          <div className="mt-1 ml-3 space-y-1.5 border-l border-border pl-3">
            <Link
              href={href ?? "/services"}
              onClick={onNavigate}
              className="block rounded-lg px-2 py-1.5 text-xs font-semibold text-primary hover:bg-primary/10 transition-colors"
            >
              {locale === "bn" ? `সব ${label} দেখুন →` : `View All ${label} →`}
            </Link>
            {groups.map((group) => (
              <Link
                key={group.id}
                href={`/services?group=${encodeURIComponent(group.slug)}#services-list`}
                onClick={onNavigate}
                className="block rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                {group.name}
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Desktop
  return (
    <div
      ref={containerRef}
      className="services-nav-container relative inline-flex items-center"
      onMouseEnter={cancelClose}
      onMouseLeave={scheduleClose}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setOpen(false);
          event.stopPropagation();
        }
      }}
    >
      {isUnified ? (
        <div className="inline-flex items-center whitespace-nowrap text-[0.88rem] sm:text-[0.92rem] font-semibold tracking-tight transition-all">
          <Link
            href="/services?category=software"
            onMouseEnter={() => {
              cancelClose();
              setActiveTab("software");
              setOpen(true);
            }}
            onClick={() => setOpen(false)}
            className={cn(
              "transition-colors hover:text-primary",
              open && activeTab === "software"
                ? "text-primary font-bold"
                : isActive && !open
                ? "text-primary font-bold"
                : "text-foreground/90 hover:text-foreground"
            )}
          >
            {sLabel}
          </Link>

          <span
            className="mx-1 text-muted-foreground/40 select-none text-xs font-light"
            aria-hidden="true"
          >
            /
          </span>

          <Link
            href="/services?category=hardware"
            onMouseEnter={() => {
              cancelClose();
              setActiveTab("hardware");
              setOpen(true);
            }}
            onClick={() => setOpen(false)}
            className={cn(
              "transition-colors hover:text-primary",
              open && activeTab === "hardware"
                ? "text-primary font-bold"
                : "text-foreground/90 hover:text-foreground"
            )}
          >
            {hLabel}
          </Link>

          <ChevronDown
            className={cn(
              "ml-1 h-3.5 w-3.5 opacity-60 transition-transform duration-200",
              open && "rotate-180 opacity-100 text-primary"
            )}
            aria-hidden="true"
          />
        </div>
      ) : (
        <Link
          href={href ?? "/services"}
          aria-current={isActive ? "page" : undefined}
          aria-expanded={open}
          aria-haspopup="true"
          className={cn(
            "inline-flex items-center gap-0.5 whitespace-nowrap text-sm sm:text-[0.95rem] font-semibold transition-colors hover:text-foreground",
            isActive ? "font-bold text-primary" : "text-muted-foreground"
          )}
          onClick={() => setOpen(false)}
        >
          {label}
          <ChevronDown
            className={cn(
              "ml-1 h-4 w-4 transition-transform duration-200 opacity-70",
              open && "rotate-180 opacity-100 text-primary"
            )}
            aria-hidden="true"
          />
        </Link>
      )}

      {/* Mega-menu panel */}
      {open && (
        <div
          role="navigation"
          aria-label={locale === "bn" ? `${currentLabel} গ্রুপ` : `${currentLabel} groups`}
          className="services-nav-panel absolute left-0 top-full z-50 w-[min(58rem,80vw)] pt-3 animate-in fade-in slide-in-from-top-2 duration-200"
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
        >
          <div className="services-nav-surface overflow-hidden rounded-xl border border-border/70 p-4 shadow-xl backdrop-blur-xl">
            {/* Header with category tab switchers */}
            <div className="mb-3.5 flex items-center justify-between border-b border-border/50 px-1 pb-3">
              {isUnified ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab("software")}
                    onMouseEnter={() => setActiveTab("software")}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold tracking-wide transition-all",
                      activeTab === "software"
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
                    )}
                  >
                    <span>{sLabel}</span>
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none",
                        activeTab === "software"
                          ? "bg-primary-foreground/20 text-primary-foreground"
                          : "bg-muted-foreground/15 text-muted-foreground"
                      )}
                    >
                      {softwareGroups.length}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("hardware")}
                    onMouseEnter={() => setActiveTab("hardware")}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold tracking-wide transition-all",
                      activeTab === "hardware"
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
                    )}
                  >
                    <span>{hLabel}</span>
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none",
                        activeTab === "hardware"
                          ? "bg-primary-foreground/20 text-primary-foreground"
                          : "bg-muted-foreground/15 text-muted-foreground"
                      )}
                    >
                      {hardwareGroups.length}
                    </span>
                  </button>
                </div>
              ) : (
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {currentLabel}
                </span>
              )}

              <Link
                href={currentHref}
                onClick={() => setOpen(false)}
                className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
              >
                {locale === "bn"
                  ? `সব ${currentLabel} দেখুন →`
                  : `View all ${currentLabel.toLowerCase()} services →`}
              </Link>
            </div>

            {/* Groups Grid */}
            {currentGroups.length === 0 ? (
              <div className="p-5 text-center">
                <p className="text-xs text-muted-foreground">
                  {locale === "bn"
                    ? `কোনো ${currentLabel} গ্রুপ তৈরি করা হয়নি।`
                    : `No ${currentLabel.toLowerCase()} groups configured yet.`}
                </p>
                <Link
                  href={currentHref}
                  onClick={() => setOpen(false)}
                  className="mt-2 inline-flex items-center text-xs font-semibold text-primary hover:underline"
                >
                  {locale === "bn"
                    ? `সব ${currentLabel} দেখুন →`
                    : `View all ${currentLabel.toLowerCase()} services →`}
                </Link>
              </div>
            ) : (
              <nav
                className="grid gap-2.5"
                style={{
                  gridTemplateColumns: `repeat(${Math.min(Math.max(currentGroups.length, 1), 4)}, minmax(0, 1fr))`,
                }}
              >
                {currentGroups.map((group) => (
                  <Link
                    key={group.id}
                    href={`/services?group=${encodeURIComponent(group.slug)}#services-list`}
                    onClick={() => setOpen(false)}
                    className="group flex min-h-16 items-center justify-between gap-3 rounded-lg border border-border/70 bg-background/90 px-4 py-3 text-sm font-semibold text-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-muted/60 hover:shadow-md"
                  >
                    <span>{group.name}</span>
                    <span
                      className="grid h-8 w-8 shrink-0 place-items-center rounded border border-border bg-background transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    >
                      <ArrowUpRight size={17} />
                    </span>
                  </Link>
                ))}
              </nav>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
