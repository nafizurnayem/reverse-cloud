"use client";

import { useEffect, useRef, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { CreditCard, FolderKanban } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PortalPaymentAlert } from "@/lib/portal/types";

interface PortalNavProps {
  locale: string;
  userName: string;
  projectCount: number;
  paymentAlert: PortalPaymentAlert;
}

/**
 * Refined workspace sub-navigation bar for the Client Portal with a gliding
 * water-bubble pill indicator when switching between My Projects and Payments.
 */
export function PortalNav({
  locale,
  userName,
  projectCount,
  paymentAlert,
}: PortalNavProps) {
  const pathname = usePathname();
  const isBn = locale === "bn";
  const isPayments = pathname.startsWith("/portal/payments");
  const isProjects = !isPayments;

  const trackRef = useRef<HTMLDivElement>(null);
  const projectsRef = useRef<HTMLAnchorElement>(null);
  const paymentsRef = useRef<HTMLAnchorElement>(null);

  const [bubbleStyle, setBubbleStyle] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const [squishKey, setSquishKey] = useState(0);
  const hasMountedRef = useRef(false);

  useEffect(() => {
    const updateBubble = () => {
      const activeEl = isPayments ? paymentsRef.current : projectsRef.current;
      if (!activeEl) return;
      setBubbleStyle({
        left: activeEl.offsetLeft,
        top: activeEl.offsetTop,
        width: activeEl.offsetWidth,
        height: activeEl.offsetHeight,
      });
    };

    updateBubble();

    if (hasMountedRef.current) {
      setSquishKey((prev) => prev + 1);
    } else {
      hasMountedRef.current = true;
    }

    const track = trackRef.current;
    if (!track || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(updateBubble);
    observer.observe(track);
    return () => observer.disconnect();
  }, [isPayments, locale, pathname]);

  if (pathname.startsWith("/portal/projects/")) return null;

  if (pathname === "/portal" || pathname === "/portal/" || isPayments) {
    return (
      <nav aria-label={isBn ? "পোর্টাল নেভিগেশন" : "Portal navigation"} className="border-b border-slate-200 bg-white/90">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div ref={trackRef} className="relative inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
            {bubbleStyle && <span aria-hidden="true" className="pointer-events-none absolute left-0 top-0 rounded-lg bg-[#122e36] shadow-sm transition-[transform,width,height] duration-300 ease-out motion-reduce:transition-none" style={{ transform: `translate3d(${bubbleStyle.left}px, ${bubbleStyle.top}px, 0)`, width: bubbleStyle.width, height: bubbleStyle.height }} />}
            <Link ref={projectsRef} href="/portal" aria-current={!isPayments ? "page" : undefined} className={cn("relative z-10 inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-xs font-semibold transition-colors duration-300 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2", !isPayments ? "text-white" : "text-slate-600 hover:bg-white hover:text-[#17645b]", !bubbleStyle && !isPayments && "bg-[#122e36] shadow-sm")}>
              <FolderKanban className="h-4 w-4" />
              {isBn ? "আমার প্রজেক্ট" : "My Projects"}
            </Link>
            <Link ref={paymentsRef} href="/portal/payments" aria-current={isPayments ? "page" : undefined} className={cn("relative z-10 inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-xs font-semibold transition-colors duration-300 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 sm:px-4", isPayments ? "text-white" : "text-slate-600 hover:bg-white hover:text-[#17645b]", !bubbleStyle && isPayments && "bg-[#122e36] shadow-sm")}>
              <CreditCard className="h-4 w-4" />
              {isBn ? "পেমেন্ট" : "Payments"}
              {paymentAlert.hasAlert && (
                <span className={cn("rounded-md border px-2 py-1 text-[10px] font-semibold", paymentAlert.severity === "overdue" ? "border-orange-200 bg-orange-50 text-orange-800" : "border-amber-200 bg-amber-50 text-amber-800")}>
                  {paymentAlert.severity === "overdue" ? (isBn ? "বকেয়া" : "Overdue") : (isBn ? "প্রদেয়" : "Due")}
                </span>
              )}
            </Link>
          </div>
          <div className="hidden items-center gap-3 text-xs md:flex">
            {userName && <span className="max-w-[14rem] truncate font-medium text-slate-600">{userName}</span>}
            <span className="rounded-lg bg-[#eaf4f1] px-3 py-2 font-medium tabular-nums text-[#17645b]">{projectCount} {isBn ? "টি প্রজেক্ট" : projectCount === 1 ? "project" : "projects"}</span>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav
      className="border-b border-rose-200/70 bg-white/85 backdrop-blur-md"
      aria-label={isBn ? "পোর্টাল নেভিগেশন" : "Portal navigation"}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <div
            ref={trackRef}
            className="relative inline-flex items-center gap-1 rounded-full border border-zinc-200/90 bg-zinc-100/85 p-1"
          >
            {/* Gliding translucent water-droplet pill */}
            {bubbleStyle && (
              <span
                aria-hidden="true"
                style={{
                  left: `${bubbleStyle.left}px`,
                  width: `${bubbleStyle.width}px`,
                  transition:
                    "left 520ms cubic-bezier(0.34, 1.56, 0.64, 1), width 520ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                }}
                className="pointer-events-none absolute inset-y-1 z-0 motion-reduce:transition-none"
              >
                <span
                  key={squishKey}
                  className="portal-water-bubble-squish relative block h-full w-full overflow-hidden rounded-full border border-rose-500/40 bg-gradient-to-b from-[#d62456] via-[#b00035] to-[#94002c]"
                >
                  {/* Specular water droplet glare */}
                  <span className="pointer-events-none absolute inset-x-3 top-0.5 h-1.5 rounded-full bg-gradient-to-r from-white/10 via-white/45 to-white/10 blur-[0.5px]" />
                </span>
              </span>
            )}

            <Link
              ref={projectsRef}
              href="/portal"
              aria-current={isProjects ? "page" : undefined}
              className={cn(
                "relative z-10 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200",
                isProjects
                  ? "text-white"
                  : "text-zinc-600 hover:text-zinc-900",
                !bubbleStyle && isProjects && "border border-rose-500/40 bg-[#b00035]",
              )}
            >
              <FolderKanban className={cn("h-3.5 w-3.5 transition-colors", isProjects ? "text-white" : "text-zinc-500")} />
              <span>{isBn ? "আমার প্রজেক্ট" : "My Projects"}</span>
            </Link>

            <Link
              ref={paymentsRef}
              href="/portal/payments"
              aria-current={isPayments ? "page" : undefined}
              className={cn(
                "relative z-10 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200",
                isPayments
                  ? "text-white"
                  : "text-zinc-600 hover:text-zinc-900",
                !bubbleStyle && isPayments && "border border-rose-500/40 bg-[#b00035]",
              )}
            >
              <CreditCard className={cn("h-3.5 w-3.5 transition-colors", isPayments ? "text-white" : "text-zinc-500")} />
              <span>{isBn ? "পেমেন্ট" : "Payments"}</span>
              {paymentAlert.hasAlert && (
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider transition-colors",
                    paymentAlert.severity === "overdue"
                      ? isPayments
                        ? "border border-white/80 bg-white text-[#b00035]"
                        : "border border-rose-500/30 bg-rose-500/15 text-rose-700"
                      : isPayments
                        ? "border border-amber-200 bg-amber-300 text-amber-950"
                        : "border border-amber-500/30 bg-amber-500/15 text-amber-700",
                  )}
                >
                  {paymentAlert.severity === "overdue"
                    ? isBn
                      ? "বকেয়া"
                      : "Overdue"
                    : isBn
                      ? "প্রদেয়"
                      : "Due"}
                </span>
              )}
            </Link>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
          {userName ? (
            <span className="max-w-[14rem] truncate font-medium text-foreground">
              {userName}
            </span>
          ) : null}
          <span className="rounded-full border border-rose-200/80 bg-rose-50/70 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-rose-900">
            {projectCount} {isBn ? "টি প্রজেক্ট" : projectCount === 1 ? "project" : "projects"}
          </span>
        </div>
      </div>
    </nav>
  );
}
