import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Cpu,
  CreditCard,
  FileText,
  Layers,
  Rocket,
  Sparkles,
} from "lucide-react";
import { routing } from "@/i18n/routing";
import { fetchClientProjects, fetchUpcomingClientAppointment } from "@/lib/portal/portal-server";
import { calculateClientProgress, calculatePaymentAlerts } from "@/lib/portal/portal-calc";
import { toBanglaDigits } from "@/lib/money";
import { PaymentAlert, UpcomingAppointmentCard } from "@/components/portal";

export default async function PortalProjectsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ invite?: string | string[] }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const query = await searchParams;
  const t = await getTranslations({ locale, namespace: "Portal" });
  const isBn = locale === "bn";
  const [projects, upcomingAppointment] = await Promise.all([
    fetchClientProjects(),
    fetchUpcomingClientAppointment(),
  ]);

  const hasProjects = projects.length > 0;
  const paymentAlert = calculatePaymentAlerts(projects);

  const totalProjects = projects.length;
  const activeProjects = projects.filter((p) => p.status !== "completed").length;
  const completedProjects = projects.filter((p) => p.status === "completed").length;
  const nextDeadline =
    projects
      .filter((p) => p.status !== "completed" && p.targetCompletionDate)
      .map((p) => p.targetCompletionDate)
      .sort()[0] ?? null;

  return (
    <div className="space-y-8">
      {query.invite === "accepted" ? (
        <p className="auth-message auth-success" role="status">
          {t("inviteAccepted")}
        </p>
      ) : null}

      {/* Payment Alert Banner (Overdue / Due Soon) */}
      {!hasProjects && <PaymentAlert alert={paymentAlert} locale={locale} />}

      {/* ── EMPTY STATE (no projects) ─────────────────────────── */}
      {!hasProjects && (
        <div className="space-y-6">
          {/* Rich Crimson Studio Welcome Banner */}
          <section
            style={{
              background: "linear-gradient(135deg, #880028 0%, #b00035 52%, #6e0021 100%)",
            }}
            className="relative overflow-hidden rounded-3xl border border-rose-300/25 bg-[#880028] p-6 text-white shadow-xl sm:p-9"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-rose-200/35 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-16 -top-20 h-64 w-64 rounded-full bg-rose-500/25 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -right-16 h-64 w-64 rounded-full bg-amber-400/10 blur-3xl"
            />

            <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl space-y-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-300/20 bg-rose-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-rose-200/95 backdrop-blur-sm">
                  <Sparkles className="h-3 w-3" />
                  {isBn ? "ক্লায়েন্ট ইঞ্জিনিয়ারিং হাব" : "Client Engineering Hub"}
                </span>
                <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  {isBn ? "আপনার ওয়ার্কস্পেস" : "Your Workspace"}
                </h1>
                <p className="text-sm leading-relaxed text-rose-100/80">
                  {isBn
                    ? "আপনার ডেডিকেটেড কন্ট্রোল সেন্টার। নিচের যেকোনো অপশন ব্যবহার করে নতুন প্রজেক্ট শুরু বা সেবা বাছাই করুন।"
                    : "Your dedicated engineering hub. Launch the service finder, explore capabilities, or scope a new build."}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href="/schedule"
                  className="group inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-xs font-bold text-[#240912] shadow-lg shadow-black/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-rose-50"
                >
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#b00035] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#b00035]" />
                  </span>
                  <Calendar className="h-3.5 w-3.5 text-[#b00035]" />
                  <span>{isBn ? "পরামর্শ শিডিউল করুন" : "Schedule Call"}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/contact?proposal=1"
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-rose-200/25 bg-white/5 px-5 text-xs font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-200/45 hover:bg-white/15"
                >
                  <Rocket className="h-3.5 w-3.5 text-rose-200" />
                  <span>{isBn ? "প্রস্তাবনা অনুরোধ" : "Request Proposal"}</span>
                </Link>
              </div>
            </div>
          </section>

          {/* Appointment banner if scheduled */}
          {upcomingAppointment ? (
            <UpcomingAppointmentCard appointment={upcomingAppointment} locale={isBn ? "bn" : "en"} />
          ) : null}

          {/* 3 Color-Coded Action Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {/* Card 1: Service Finder (Signature Crimson) */}
            <Link
              href="/pricing#service-finder"
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-rose-200/80 bg-gradient-to-br from-rose-50/80 via-card to-card shadow-subtle transition-all duration-300 hover:-translate-y-1 hover:border-[#b00035]/50 hover:shadow-card"
            >
              <div className="h-1 w-full bg-[#b00035]" />
              <div className="flex flex-1 flex-col justify-between p-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#b00035]/10 text-[#b00035] transition-colors group-hover:bg-[#b00035] group-hover:text-white">
                      <Sparkles className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#b00035]">
                      {isBn ? "স্মার্ট ম্যাচ" : "Smart Match"}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-foreground transition-colors group-hover:text-[#b00035]">
                      {isBn ? "সার্ভিস ফাইন্ডার" : "Service Finder"}
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {isBn
                        ? "৪টি টেকনিক্যাল প্রশ্নের উত্তর দিয়ে আপনার প্রজেক্টের জন্য সেরা স্থাপত্য ও বাজেটের রিকমেন্ডেশন পান।"
                        : "Answer 4 quick technical questions to match your workload with recommended architectures and pricing."}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-rose-100 pt-3 text-xs font-semibold text-[#b00035]">
                  <span>{isBn ? "ফাইন্ডার শুরু করুন" : "Launch Matcher"}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>

            {/* Card 2: Production Catalog (Espresso Charcoal) */}
            <Link
              href="/services"
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-stone-200/90 bg-gradient-to-br from-stone-50/85 via-card to-card shadow-subtle transition-all duration-300 hover:-translate-y-1 hover:border-stone-400/70 hover:shadow-card"
            >
              <div className="h-1 w-full bg-[#1f1719]" />
              <div className="flex flex-1 flex-col justify-between p-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1f1719]/10 text-[#1f1719] transition-colors group-hover:bg-[#1f1719] group-hover:text-white">
                      <Layers className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-stone-200 bg-stone-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-stone-700">
                      {isBn ? "১১টি সেবা" : "11 Capabilities"}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-foreground transition-colors group-hover:text-[#1f1719]">
                      {isBn ? "প্রযুক্তি ক্যাটালগ" : "Explore Capabilities"}
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {isBn
                        ? "ওয়েব, এজেন্টিক এআই, অটোমেশন এবং ডেটা স্ক্র্যাপিং সেবাসমূহের পূর্ণাঙ্গ টেক স্ট্যাক ও মূল্য তালিকা দেখুন।"
                        : "Review complete tech stacks, deliverables, SLA models, and starting rates across all engineering domains."}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-3 text-xs font-semibold text-[#1f1719]">
                  <span>{isBn ? "সব সেবা দেখুন" : "Browse Services"}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>

            {/* Card 3: Custom Technical Proposal (Warm Burgundy Plum) */}
            <Link
              href="/contact?proposal=1"
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-pink-200/80 bg-gradient-to-br from-pink-50/70 via-card to-card shadow-subtle transition-all duration-300 hover:-translate-y-1 hover:border-[#7c1d3d]/50 hover:shadow-card"
            >
              <div className="h-1 w-full bg-[#7c1d3d]" />
              <div className="flex flex-1 flex-col justify-between p-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7c1d3d]/10 text-[#7c1d3d] transition-colors group-hover:bg-[#7c1d3d] group-hover:text-white">
                      <FileText className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-pink-200 bg-pink-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#7c1d3d]">
                      {isBn ? "প্রস্তাবনা" : "Proposal"}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-foreground transition-colors group-hover:text-[#7c1d3d]">
                      {isBn ? "কাস্টম প্রজেক্ট স্কোপ" : "Scope a Project"}
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {isBn
                        ? "আপনার সুনির্দিষ্ট চাহিদা বা পিআরডি জমা দিন; আমাদের সিনিয়র টিম মাইলফলক রোডম্যাপ ও কোট তৈরি করবে।"
                        : "Submit technical specs, PRDs, or repos to receive a structured milestone delivery schedule and fixed quote."}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-pink-100 pt-3 text-xs font-semibold text-[#7c1d3d]">
                  <span>{isBn ? "প্রস্তাবনা পাঠান" : "Request Proposal"}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          </div>

          {/* Quick Technical Architecture Consultation Ribbon */}
          <div className="flex flex-col gap-3 rounded-2xl border border-rose-200/70 bg-gradient-to-r from-rose-50/55 via-card to-card p-4 px-5 text-xs shadow-subtle sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 text-muted-foreground">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#b00035]/10 text-[#b00035]">
                <Cpu className="h-4 w-4" />
              </span>
              <span className="leading-relaxed">
                {isBn
                  ? "নতুন প্রজেক্ট বা জটিল স্থাপত্য নিয়ে সরাসরি ইঞ্জিনিয়ারিং টিমের সাথে আলোচনা করতে চান?"
                  : "Need to evaluate system architecture, cloud deployment, or technical feasibility?"}
              </span>
            </div>
            <Link
              href="/schedule"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#b00035]/10 px-4 py-2 font-bold text-[#b00035] transition-colors hover:bg-[#b00035] hover:text-white"
            >
              <span>{isBn ? "টেকনিক্যাল কল শিডিউল করুন" : "Book Architecture Call"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* ── ACTIVE STATE (has projects) ───────────────────────── */}
      {hasProjects && (
        <section className="space-y-6 rounded-[1.75rem] bg-[#f1f5f7] p-4 text-slate-900 sm:p-7">
          <div className="overflow-hidden rounded-3xl bg-[#122e36] p-6 text-white sm:p-8">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-8">
              <div className="grid min-w-0 flex-1 grid-cols-2 gap-5 sm:grid-cols-4">
              {[
                { label: isBn ? "মোট প্রজেক্ট" : "Total projects", value: totalProjects },
                { label: isBn ? "চলমান" : "In progress", value: activeProjects },
                { label: isBn ? "সম্পন্ন" : "Delivered", value: completedProjects },
                { label: isBn ? "পরবর্তী লক্ষ্য" : "Next target", value: nextDeadline ?? "—" },
              ].map((stat) => <div key={stat.label}><p className="text-xs text-slate-300">{stat.label}</p><p className="mt-1 text-xl font-semibold tabular-nums text-white">{isBn && typeof stat.value === "number" ? toBanglaDigits(stat.value) : stat.value}</p></div>)}
            </div>
              <Link href="/schedule" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#bce8db] px-5 text-xs font-semibold text-[#153f3a] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><Calendar className="h-4 w-4" />{isBn ? "টিমের সাথে কথা বলুন" : "Talk to your team"}<ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_280px]">
            <div className="min-w-0 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 px-1"><h2 className="text-lg font-semibold tracking-tight">{isBn ? "আপনার প্রজেক্ট" : "Your projects"}</h2><span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600">{isBn ? toBanglaDigits(totalProjects) : totalProjects}</span></div>
              {projects.map((project) => {
                const progressPercent = calculateClientProgress(project.milestones);
                const isCompleted = project.status === "completed";
                const visibleCount = project.milestones.filter((m) => m.isClientVisible).length;
                return (
                  <article key={project.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0"><p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{project.companyName}</p><h3 className="mt-1.5 break-words text-xl font-semibold tracking-tight text-slate-900">{project.title}</h3></div>
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${isCompleted ? "bg-emerald-50 text-emerald-800" : "bg-sky-50 text-sky-800"}`}>{isCompleted ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}{isCompleted ? (isBn ? "সম্পন্ন" : "Delivered") : (isBn ? "চলমান" : "In progress")}</span>
                    </div>
                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-500">{project.description}</p>
                    <div className="my-5 rounded-xl bg-[#f5f8f9] p-4">
                      <div className="mb-3 flex justify-between gap-3 text-xs"><span className="font-medium text-slate-600">{isBn ? "সামগ্রিক অগ্রগতি" : "Overall progress"}</span><strong className="tabular-nums text-[#17645b]">{isBn ? toBanglaDigits(progressPercent) : progressPercent}%</strong></div>
                      <div role="progressbar" aria-label={project.title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progressPercent} className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-[#278577]" style={{ width: `${progressPercent}%` }} /></div>
                    </div>
                    <dl className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-3">
                      <div><dt className="mb-1 text-slate-500">{isBn ? "বর্তমান ধাপ" : "Current stage"}</dt><dd className="font-medium text-slate-800">{project.currentStage || "—"}</dd></div>
                      <div><dt className="mb-1 text-slate-500">{isBn ? "মাইলফলক" : "Milestones"}</dt><dd className="font-medium text-slate-800">{isBn ? toBanglaDigits(visibleCount) : visibleCount}</dd></div>
                      <div><dt className="mb-1 text-slate-500">{isBn ? "সমাপ্তির লক্ষ্য" : "Target delivery"}</dt><dd className="font-medium tabular-nums text-slate-800">{project.targetCompletionDate || "—"}</dd></div>
                    </dl>
                    <div className="mt-5 flex justify-end border-t border-slate-100 pt-4"><Link href={`/portal/projects/${project.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#eaf4f1] px-4 text-xs font-semibold text-[#17645b] transition-colors hover:bg-[#17645b] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700">{isBn ? "প্রজেক্ট দেখুন" : "Open project"}<ArrowRight className="h-4 w-4" /></Link></div>
                  </article>
                );
              })}
            </div>
            <aside className="space-y-4 xl:pt-12">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-800"><CreditCard className="h-5 w-5" /></span>
                <h2 className="text-sm font-semibold text-slate-900">{isBn ? "পেমেন্ট ও ইনভয়েস" : "Payments & invoices"}</h2>
                <p className="mt-2 text-xs leading-5 text-slate-500">{isBn ? "আপনার পেমেন্টের ইতিহাস ও ইনভয়েস এখানে দেখুন।" : "Your billing schedule, payment history and invoices, all in one place."}</p>
                {paymentAlert.hasAlert && <p role="status" className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">{paymentAlert.severity === "overdue" ? (isBn ? "বকেয়া পেমেন্ট আছে" : "Overdue payment") : (isBn ? "পেমেন্ট আসন্ন" : "Payment due soon")}</p>}
                <Link href="/portal/payments" className="mt-4 inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-[#17645b] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700">{isBn ? "বিলিং দেখুন" : "View billing"}<ArrowRight className="h-4 w-4" /></Link>
              </div>
              {upcomingAppointment && <UpcomingAppointmentCard appointment={upcomingAppointment} locale={isBn ? "bn" : "en"} />}
              <div className="rounded-2xl bg-[#e0ede8] p-5">
                <Sparkles className="mb-3 h-5 w-5 text-[#17645b]" />
                <h2 className="text-sm font-semibold text-[#183e36]">{isBn ? "পরবর্তী আইডিয়া নিয়ে ভাবছেন?" : "Have something in mind?"}</h2>
                <p className="mt-2 text-xs leading-5 text-[#3e625a]">{isBn ? "নতুন আইডিয়া বা আপনার বর্তমান প্রজেক্ট নিয়ে আমাদের সাথে কথা বলুন।" : "A new idea or a question about your project? We’re here to help you move forward."}</p>
                <Link href="/contact" className="mt-4 inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-[#17645b] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700">{isBn ? "যোগাযোগ করুন" : "Get in touch"}<ArrowRight className="h-4 w-4" /></Link>
              </div>
            </aside>
          </div>
        </section>
      )}
    </div>
  );
}
