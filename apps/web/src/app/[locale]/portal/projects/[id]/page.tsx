import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, Layers, Shield } from "lucide-react";
import { routing } from "@/i18n/routing";
import { fetchClientProjectById, fetchProjectReview } from "@/lib/portal/portal-server";
import { calculatePaymentAlerts } from "@/lib/portal/portal-calc";
import { formatBdt, formatUsd } from "@/lib/money";
import styles from "./project-detail.module.css";
import {
  ActivityFeed,
  LivePreviewCard,
  MilestoneTimeline,
  PaymentAlert,
  PaymentSchedule,
  ProjectProgressBar,
  ProjectReviewCard,
} from "@/components/portal";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const isBn = locale === "bn";
  const [project, existingReview] = await Promise.all([
    fetchClientProjectById(id),
    fetchProjectReview(id),
  ]);
  if (!project) notFound();

  const isCompleted = project.status === "completed";
  const projectAlert = calculatePaymentAlerts([project]);
  function displayDate(value: string | undefined) {
    if (!value) return isBn ? "এখনও নির্ধারিত নয়" : "Not scheduled yet";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    const date = new Date(`${value}T00:00:00Z`);
    return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(date);
  }

  return (
    <div className={`${styles.page} space-y-6`}>
      {/* Breadcrumb — back link only, no duplicate Read-Only badge */}
      <div className="flex items-center gap-3 border-b pb-4">
        <Link
          href="/portal"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-[#17645b] transition-colors hover:bg-teal-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{isBn ? "সকল প্রজেক্টে ফিরে যান" : "Back to Projects"}</span>
        </Link>
      </div>

      {/* Project-specific Payment Alert (if due or overdue) */}
      {projectAlert.hasAlert && (
        <PaymentAlert alert={projectAlert} locale={locale} compact />
      )}

      {/* Project Hero */}
      <div
        style={{
          background: "#122e36",
        }}
        className={`${styles.hero} relative overflow-hidden rounded-3xl text-white`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-teal-200/35 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-teal-500/10 blur-3xl"
        />

        <div className="relative z-10 space-y-4 p-6 sm:p-8">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-teal-200">
            {project.companyName}
          </span>
          <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">
            {project.title}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-300">
            {project.description}
          </p>

          {/* 3 inline stat chips */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                isCompleted
                  ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
                  : "border-teal-300/30 bg-teal-500/20 text-teal-100"
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              {isCompleted
                ? (isBn ? "সম্পন্ন" : "Completed")
                : (isBn ? "সক্রিয়" : "Active")}
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-white">
              <Layers className="h-3.5 w-3.5 text-teal-200" />
              {project.currentStage}
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
              <Calendar className="h-3.5 w-3.5" />
              {isBn ? "সমাপ্তির লক্ষ্য: " : "Target delivery: "}{displayDate(project.targetCompletionDate)}
            </span>
          </div>
        </div>
      </div>

      {/* Progress Bar — full width */}
      <nav aria-label={isBn ? "প্রজেক্টের বিভাগ" : "Project sections"} className="flex flex-wrap gap-2">
        {[
          { id: "milestones", label: isBn ? "মাইলফলক" : "Milestones" },
          { id: "payments", label: isBn ? "পেমেন্ট ও ইনভয়েস" : "Payments & invoices" },
          { id: "preview", label: isBn ? "প্রিভিউ" : "Preview" },
          { id: "activity", label: isBn ? "সাম্প্রতিক আপডেট" : "Latest updates" },
        ].map((section) => <a key={section.id} href={`#${section.id}`} className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-[#17645b] hover:border-teal-400 hover:bg-teal-50">{section.label}</a>)}
      </nav>
      <ProjectProgressBar project={project} locale={locale} />

      {/* Main Grid: 2-col */}
      <div className={styles.columns}>
        {/* Left Column: Milestones + Payments */}
        <div className="space-y-6">
          <section id="milestones" tabIndex={-1} className={styles.section}><MilestoneTimeline milestones={project.milestones} locale={locale} /></section>
          <section id="payments" tabIndex={-1} className={styles.section}><PaymentSchedule project={project} locale={locale} /></section>
          <ProjectReviewCard
            projectId={project.id}
            locale={locale}
            clientName={project.clientName}
            companyName={project.companyName}
            existingReview={existingReview}
          />
        </div>

        {/* Right Column: Preview + Specs + Activity */}
        <div className="space-y-6">
          <section id="preview" tabIndex={-1} className={styles.section}><LivePreviewCard
            previewUrl={project.livePreviewUrl}
            projectTitle={project.title}
            locale={locale}
          /></section>

          {/* Project Specifications */}
          <div className="rounded-2xl border bg-card p-6 shadow-sm text-card-foreground space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {isBn ? "প্রজেক্টের বিবরণী" : "Project Specifications"}
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex flex-wrap justify-between items-center gap-2 py-1 border-b">
                <span className="text-muted-foreground">{isBn ? "ক্লায়েন্ট প্রতিনিধি:" : "Client Lead:"}</span>
                <span className="font-semibold text-foreground">{project.clientName}</span>
              </div>

              <div className="flex flex-wrap justify-between items-center gap-2 py-1 border-b">
                <span className="text-muted-foreground">{isBn ? "মোট চুক্তি মূল্য:" : "Contract Value:"}</span>
                <div className="text-right font-mono">
                  <span className="font-bold text-foreground block">
                    {formatUsd(project.budgetUsd)}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    ≈ {formatBdt(project.budgetBdt)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap justify-between items-center gap-2 py-1 border-b">
                <span className="text-muted-foreground">{isBn ? "শুরুর তারিখ:" : "Start Date:"}</span>
                <span className="font-mono text-foreground">{displayDate(project.startDate)}</span>
              </div>

              <div className="flex flex-wrap justify-between items-center gap-2 py-1">
                <span className="text-muted-foreground">{isBn ? "সমাপ্তির লক্ষ্য:" : "Target Delivery:"}</span>
                <span className="font-mono font-semibold text-foreground">
                  {displayDate(project.targetCompletionDate)}
                </span>
              </div>
            </div>
          </div>

          <section id="activity" tabIndex={-1} className={styles.section}><ActivityFeed activity={project.activity} locale={locale} /></section>
        </div>
      </div>
    </div>
  );
}
