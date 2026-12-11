import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { Badge } from "@/components/ui/badge";
import { getPublishedServices } from "@/lib/services-server";
import { getWizardQuestions } from "@/lib/wizard-server";
import { PricingServiceFinder } from "@/components/wizard/pricing-service-finder";
import {
  EngagementModelsDock,
  type EngagementModelItem,
} from "@/components/pricing/engagement-models-dock";
import { PricingFaqSection } from "@/components/pricing/pricing-faq-section";
import { ArrowRight } from "lucide-react";


type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const t = await getTranslations({ locale, namespace: "Pricing" });
  return {
    title: t("metadata.title"),
    description: t("metadata.description"),
  };
}

export default async function PricingPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const [t, tDetail, tWizard, services, questions] = await Promise.all([
    getTranslations({ locale, namespace: "Pricing" }),
    getTranslations({ locale, namespace: "ServiceDetail" }),
    getTranslations({ locale, namespace: "Wizard" }),
    getPublishedServices(),
    getWizardQuestions(),
  ]);

  const modelLabels: Record<string, string> = {
    fixed: tDetail("fixedModel"),
    hourly: tDetail("hourlyModel"),
    retainer: tDetail("retainerModel"),
    custom: tDetail("customModel"),
  };

  const modelThemes: Record<
    string,
    {
      card: string;
      strip: string;
      badge: string;
      cta: string;
    }
  > = {
    fixed: {
      card: "border-zinc-200/90 bg-gradient-to-br from-zinc-50/90 via-card to-card hover:border-zinc-400/70",
      strip: "bg-zinc-800",
      badge: "border-zinc-200 bg-zinc-100 text-zinc-800",
      cta: "bg-zinc-900/5 text-zinc-900 hover:bg-zinc-900 hover:text-white",
    },
    retainer: {
      card: "border-slate-200/90 bg-gradient-to-br from-slate-50/90 via-card to-card hover:border-slate-400/70",
      strip: "bg-slate-600",
      badge: "border-slate-200 bg-slate-100 text-slate-700",
      cta: "bg-slate-900/5 text-slate-800 hover:bg-slate-800 hover:text-white",
    },
    hourly: {
      card: "border-stone-200/90 bg-gradient-to-br from-stone-50/90 via-card to-card hover:border-[#315e4a]/50",
      strip: "bg-[#315e4a]",
      badge: "border-[#315e4a]/20 bg-[#315e4a]/10 text-[#1f3d2f]",
      cta: "bg-[#315e4a]/10 text-[#1f3d2f] hover:bg-[#315e4a] hover:text-white",
    },
    custom: {
      card: "border-zinc-200/90 bg-gradient-to-br from-zinc-50/90 via-card to-card hover:border-zinc-400/70",
      strip: "bg-zinc-800",
      badge: "border-zinc-200 bg-zinc-100 text-zinc-800",
      cta: "bg-zinc-900/5 text-zinc-900 hover:bg-zinc-900 hover:text-white",
    },
  };

  const defaultTheme = modelThemes.custom;

  const models: EngagementModelItem[] = [
    {
      iconName: "briefcase",
      title: t("modelFixedTitle"),
      description: t("modelFixedDesc"),
    },
    {
      iconName: "calendar",
      title: t("modelRetainerTitle"),
      description: t("modelRetainerDesc"),
    },
    {
      iconName: "clock",
      title: t("modelHourlyTitle"),
      description: t("modelHourlyDesc"),
    },
    {
      iconName: "layers",
      title: t("modelCustomTitle"),
      description: t("modelCustomDesc"),
    },
  ];

  const faqs = [
    { q: t("faq1Q"), a: t("faq1A") },
    { q: t("faq2Q"), a: t("faq2A") },
    { q: t("faq3Q"), a: t("faq3A") },
    { q: t("faq4Q"), a: t("faq4A") },
  ];

  const finderLabels = {
    title: tWizard("hero.eyebrow"),
    subtitle: locale === "bn" ? "৪টি প্রশ্নে ম্যাচ" : "4-step match",
    launch: locale === "bn" ? "খুঁজুন" : "Find",
    stepLabel: tWizard.raw("stepLabel") as string,
    multiHint: tWizard("multiHint"),
    next: tWizard("next"),
    back: tWizard("back"),
    calculate: tWizard("calculate"),
    restart: tWizard("restart"),
    resultsTitle: tWizard("resultsTitle"),
    matchLabel: tWizard.raw("matchLabel") as string,
    startingFrom: tWizard("startingFrom"),
    customQuote: tWizard("customQuote"),
    viewService: locale === "bn" ? "বিস্তারিত" : "Details",
    requestService: locale === "bn" ? "অনুরোধ" : "Quote",
  };

  const servicesTitle = t("servicesTitle");
  const titleWords = servicesTitle.trim().split(/\s+/);

  return (
    <div
      data-pricing-page="true"
      className="mx-auto w-full max-w-[82rem] px-4 pt-0 pb-14 sm:px-6 sm:pt-1 sm:pb-16 lg:px-8"
    >
      {/* Top Row: Service Starting Rates (left) + Service Finder (right, slightly higher) */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <h1
          id="rates-heading"
          aria-label={servicesTitle}
          className="!my-0 !max-w-none !text-2xl sm:!text-3xl !font-bold !leading-tight !tracking-tight whitespace-nowrap text-foreground sm:pt-1"
        >
          <span aria-hidden="true" className="inline-flex items-baseline gap-[0.28em]">
            {titleWords.map((word, idx) => (
              <span
                key={idx}
                style={{ animationDelay: `${(titleWords.length - 1 - idx) * 220}ms` }}
                className="pricing-char-enter inline-block"
              >
                {word}
              </span>
            ))}
          </span>
        </h1>

        <div className="service-finder-slide-in relative z-40 w-full shrink-0 sm:-mt-2 sm:w-72">
          <PricingServiceFinder questions={questions} locale={locale} labels={finderLabels} />
        </div>
      </div>

      {/* Starting Rates by Service */}
      <section className="mt-6" aria-labelledby="rates-heading">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {services.map((service, idx) => {
            const name = locale === "bn" ? service.name_bn : service.name_en;
            const price = service.starting_from_usd
              ? `$${service.starting_from_usd.toLocaleString()} USD`
              : tDetail("customQuote");
            const theme = modelThemes[service.pricing_model] ?? defaultTheme;

            return (
              <div
                key={service.slug}
                style={{ animationDelay: `${Math.min(idx, 8) * 120}ms` }}
                className={`pricing-card-enter group/card relative flex flex-col justify-between overflow-hidden rounded-2xl border shadow-subtle transition-all duration-300 hover:-translate-y-1 hover:shadow-card ${theme.card}`}
              >
                <div className={`h-1 w-full ${theme.strip}`} />

                <div className="flex flex-1 flex-col justify-between p-4 pt-3.5">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <Badge
                        variant="outline"
                        className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${theme.badge}`}
                      >
                        {modelLabels[service.pricing_model] || service.pricing_model}
                      </Badge>
                    </div>
                    <h2 className="text-base font-bold leading-snug text-foreground transition-colors group-hover/card:text-primary">
                      {name}
                    </h2>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="flex items-baseline justify-between gap-2 rounded-xl bg-background/80 px-3 py-2.5 ring-1 ring-border/60">
                      <span className="text-[11px] font-medium text-muted-foreground whitespace-nowrap">
                        {t("startingFrom")}
                      </span>
                      <span className="text-lg font-extrabold tracking-tight tabular-nums text-foreground whitespace-nowrap">
                        {price}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <Link
                        href={`/services/${service.slug}`}
                        className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-foreground/80 transition-colors hover:text-primary"
                      >
                        <span>{t("viewDetail")}</span>
                        <span className="inline-block transition-transform duration-200 group-hover/card:translate-x-0.5">
                          →
                        </span>
                      </Link>
                      <Link
                        href={`/contact?service=${service.slug}`}
                        className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold shadow-sm transition-colors ${theme.cta}`}
                      >
                        {t("requestEstimate")}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Engagement Models — Spaced circular fixed medallions that hide when footer is visible */}
      <EngagementModelsDock title={t("modelsTitle")} models={models} />

      {/* Pricing FAQs Accordion */}
      <PricingFaqSection
        title={t("faqsTitle")}
        subtitle={t("faqsSubtitle")}
        locale={locale}
        faqs={faqs}
      />

      {/* Call to action section */}
      <section
        aria-labelledby="pricing-cta-heading"
        style={{
          background: "linear-gradient(135deg, #141917 0%, #1a241f 55%, #111513 100%)",
        }}
        className="relative mt-20 overflow-hidden rounded-3xl border border-white/10 bg-[#141917] px-6 py-12 text-center text-white shadow-2xl sm:px-12 sm:py-16"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-emerald-400/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full bg-rose-500/20 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-2xl">
          <h2
            id="pricing-cta-heading"
            className="text-2xl font-bold tracking-tight text-white sm:text-4xl"
          >
            {t("ctaTitle")}
          </h2>
          <p className="mx-auto mt-3.5 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
            {t("ctaSubtitle")}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/contact"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-7 text-sm font-bold text-[#141917] shadow-lg shadow-black/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-emerald-50"
            >
              <span>{t("contactUs")}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/services"
              className="inline-flex h-12 items-center justify-center rounded-full border border-white/20 bg-white/5 px-7 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/10"
            >
              {locale === "bn" ? "সেবাসমূহ দেখুন" : "Browse Services"}
            </Link>
          </div>

          <p className="mt-6 text-xs tracking-wide text-zinc-400">
            {locale === "bn"
              ? "২৪ ঘণ্টার মধ্যে উত্তর · স্বচ্ছ মাইলস্টোন · কোনো বাধ্যবাধকতা নেই"
              : "Response within 24 hours · Transparent milestones · Zero obligation"}
          </p>
        </div>
      </section>
    </div>
  );
}
