"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  Clock,
  Download,
  X,
} from "lucide-react";
import type { PortalPaymentAlert } from "@/lib/portal/types";
import { formatBdt, formatUsd, toBanglaDigits } from "@/lib/money";
import { cn } from "@/lib/utils";

interface PaymentAlertProps {
  alert: PortalPaymentAlert;
  locale: string;
  className?: string;
  compact?: boolean;
}

export function PaymentAlert({
  alert,
  locale,
  className,
  compact = false,
}: PaymentAlertProps) {
  const [expanded, setExpanded] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (!alert.hasAlert || dismissed) return null;

  const isBn = locale === "bn";
  const isOverdue = alert.severity === "overdue";

  const totalUsd = isOverdue ? alert.totalOverdueUsd : alert.totalDueUsd;
  const totalBdt = isOverdue ? alert.totalOverdueBdt : alert.totalDueBdt;
  const count = isOverdue ? alert.overdueCount : alert.dueSoonCount;
  const countStr = isBn ? toBanglaDigits(count) : String(count);

  return (
    <div
      role="alert"
      aria-live="polite"
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-card transition-all",
        isOverdue
          ? "border-rose-200/90 bg-gradient-to-r from-rose-50/75 via-card to-card"
          : "border-amber-200/90 bg-gradient-to-r from-amber-50/70 via-card to-card",
        className,
      )}
    >
      {/* Left vertical severity bar */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-y-0 left-0 w-1.5",
          isOverdue ? "bg-[#b00035]" : "bg-amber-500",
        )}
      />

      <div className="p-4 pl-6 sm:p-5 sm:pl-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          {/* Left: Icon & Message */}
          <div className="flex min-w-0 items-start gap-3.5">
            <span
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white",
                isOverdue ? "bg-[#b00035]" : "bg-amber-500",
              )}
            >
              {isOverdue ? (
                <span className="relative flex h-5 w-5 items-center justify-center">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/60 opacity-60" />
                  <AlertTriangle className="relative h-4 w-4" />
                </span>
              ) : (
                <Clock className="h-4 w-4" />
              )}
            </span>

            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider",
                    isOverdue
                      ? "border-rose-200 bg-rose-100/80 text-[#b00035]"
                      : "border-amber-200 bg-amber-100/80 text-amber-800",
                  )}
                >
                  {isOverdue
                    ? isBn
                      ? "বকেয়া পেমেন্ট সতর্কতা"
                      : "Payment Overdue"
                    : isBn
                      ? "আসন্ন পেমেন্ট রিমাইন্ডার"
                      : "Payment Due Soon"}
                </span>

                <span className="text-[11px] font-medium text-muted-foreground">
                  {isBn
                    ? `${countStr}টি অপেক্ষমান পেমেন্ট`
                    : `${count} pending payment item${count === 1 ? "" : "s"}`}
                </span>
              </div>

              <p className="text-xs font-medium leading-relaxed text-foreground/90 sm:text-sm">
                {isOverdue
                  ? isBn
                    ? `আপনার ${countStr}টি ইনভয়েস বকেয়া রয়েছে। প্রজেক্ট মাইলফলকের গতি স্বাভাবিক রাখতে অনুগ্রহ করে দ্রুত পরিশোধ করুন।`
                    : `You have ${count} overdue payment(s) totaling ${formatUsd(totalUsd)} (${formatBdt(totalBdt)}). Please settle the outstanding balance to ensure continuous milestone delivery.`
                  : isBn
                    ? `আপনার ${countStr}টি মাইলফলক পেমেন্ট আসন্ন। প্রথম প্রদেয় তারিখ: ${alert.earliestDueDate ?? "শীঘ্রই"}।`
                    : `You have ${count} milestone payment(s) due soon totaling ${formatUsd(totalUsd)} (${formatBdt(totalBdt)}). Earliest due date: ${alert.earliestDueDate ?? "soon"}.`}
              </p>
            </div>
          </div>

          {/* Right: Amount summary + Dismiss */}
          <div className="flex shrink-0 items-start justify-between gap-3 sm:justify-end">
            <div
              className={cn(
                "rounded-xl border px-3.5 py-2 text-left sm:text-right",
                isOverdue
                  ? "border-rose-200/80 bg-rose-50/80"
                  : "border-amber-200/80 bg-amber-50/80",
              )}
            >
              <span className="block font-mono text-sm font-extrabold tabular-nums text-foreground">
                {formatUsd(totalUsd)}
              </span>
              <span className="block font-mono text-[11px] font-medium tabular-nums text-muted-foreground">
                {formatBdt(totalBdt)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label={isBn ? "বিজ্ঞপ্তি বন্ধ করুন" : "Dismiss alert"}
              title={isBn ? "বিজ্ঞপ্তি বন্ধ করুন" : "Dismiss alert"}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Action Buttons Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/portal/payments"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-white transition-colors",
                isOverdue
                  ? "bg-[#b00035] hover:bg-[#8f002b]"
                  : "bg-amber-600 hover:bg-amber-700",
              )}
            >
              <span>{isBn ? "পেমেন্ট ও ইনভয়েস দেখুন" : "View Payments & Invoices"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            {alert.items.length > 0 && !compact && (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted/60"
              >
                <span>
                  {expanded
                    ? isBn
                      ? "সংক্ষেপ করুন"
                      : "Hide Details"
                    : isBn
                      ? "বিস্তারিত দেখুন"
                      : "View Breakdown"}
                </span>
                <ChevronDown
                  className={cn("h-3.5 w-3.5 transition-transform duration-200", expanded && "rotate-180")}
                />
              </button>
            )}
          </div>
        </div>

        {/* Expanded Breakdown List */}
        {expanded && alert.items.length > 0 && (
          <div className="mt-4 space-y-2 border-t border-border/60 pt-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              {isBn ? "অপেক্ষমান ইনভয়েস তালিকা" : "Outstanding Invoices & Milestones"}
            </p>
            <div className="divide-y divide-border/60 overflow-hidden rounded-xl border border-border/70 bg-background/90">
              {alert.items.map((item) => {
                const itemOverdue = item.isOverdue;
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-2 p-3 text-foreground transition-colors hover:bg-muted/30 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-xs font-semibold">{item.title}</span>
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                            itemOverdue
                              ? "bg-rose-100 text-[#b00035]"
                              : "bg-amber-100 text-amber-800",
                          )}
                        >
                          {itemOverdue
                            ? isBn
                              ? `${toBanglaDigits(Math.abs(item.daysDiff))} দিন বকেয়া`
                              : `${Math.abs(item.daysDiff)}d overdue`
                            : isBn
                              ? `${toBanglaDigits(item.daysDiff)} দিন বাকি`
                              : `Due in ${item.daysDiff}d`}
                        </span>
                      </div>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {item.projectTitle} • {isBn ? "তারিখ:" : "Due:"} {item.dueDate}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                      <div className="text-left sm:text-right">
                        <span className="block font-mono text-xs font-bold tabular-nums text-foreground">
                          {formatUsd(item.amountUsd)}
                        </span>
                        <span className="block font-mono text-[10px] tabular-nums text-muted-foreground">
                          {formatBdt(item.amountBdt)}
                        </span>
                      </div>

                      <a
                        href={item.invoiceDownloadUrl || `/api/invoices/${item.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-card px-2.5 py-1 text-[11px] font-medium transition-colors hover:border-[#b00035]/40 hover:text-[#b00035]"
                        title={isBn ? "ইনভয়েস ডাউনলোড করুন" : "Download invoice"}
                      >
                        <Download className="h-3 w-3 text-[#b00035]" />
                        <span className="font-mono">{item.invoiceNumber}</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
