import { Fragment } from "react";
import type { Metadata } from "next";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { ContactForm } from "@/components/contact-form";
import { ContactJourney } from "@/components/contact/contact-journey";
import { Link } from "@/i18n/navigation";
import { HeroDotField } from "@/components/home/hero-dot-field";
import { PageAurora } from "@/components/page-aurora";
import { routing } from "@/i18n/routing";
import { createClient } from "@/lib/supabase/server";
import { getPublishedServiceGroups } from "@/lib/services-server";
import "./contact.css";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ service?: string | string[]; proposal?: string | string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Contact" });
  return { title: t("metadata.title"), description: t("metadata.description") };
}

export default async function ContactPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const [t, supabase, query] = await Promise.all([
    getTranslations({ locale, namespace: "Contact" }),
    createClient(),
    searchParams,
  ]);
  // Read fresh on every visit, so changes to services or their groups show up here straight away.
  const [servicesResult, authResult, groups] = await Promise.all([
    supabase.from("services")
      .select("id,slug,name_en,name_bn,category")
      .eq("is_published", true)
      .is("archived_at", null)
      .order("sort_order"),
    supabase.auth.getUser().catch(() => null),
    getPublishedServiceGroups(locale),
  ]);
  const services = (servicesResult.data ?? []).map((service) => ({
    id: service.id,
    slug: service.slug,
    name: locale === "bn" ? service.name_bn || service.name_en : service.name_en,
    category: service.category === "hardware" ? "hardware" : "software",
  }));

  // Dropdown sections follow the service groups (software groups first, then
  // hardware). A service that is in no group is listed under "Other …".
  const bySlug = new Map(services.map((service) => [service.slug, service]));
  const listed = new Set<string>();
  const serviceGroups: { label: string; services: { id: string; name: string }[] }[] = [];
  for (const category of ["software", "hardware"] as const) {
    for (const group of groups.filter((item) => item.category === category)) {
      const members = group.services
        .map((member) => bySlug.get(member.slug))
        .filter((service): service is NonNullable<typeof service> => Boolean(service) && !listed.has(service!.slug));
      members.forEach((service) => listed.add(service.slug));
      if (members.length) serviceGroups.push({ label: group.name, services: members.map(({ id, name }) => ({ id, name })) });
    }
    const others = services.filter((service) => service.category === category && !listed.has(service.slug));
    if (others.length) {
      serviceGroups.push({ label: t(category === "software" ? "otherSoftware" : "otherHardware"), services: others.map(({ id, name }) => ({ id, name })) });
    }
  }
  const requestedSlug = typeof query.service === "string" ? query.service : "";
  const selectedServiceId = services.find((service) => service.slug === requestedSlug)?.id ?? "";
  const proposalMode = query.proposal === "1" || Boolean(requestedSlug);
  const authUser = authResult?.data.user;
  const metadata = authUser?.user_metadata;
  const initialName = typeof metadata?.full_name === "string" ? metadata.full_name
    : typeof metadata?.name === "string" ? metadata.name : "";
  const initialEmail = authUser?.email ?? "";

  const isBn = locale === "bn";
  const title = t(proposalMode ? "proposalTitle" : "title").replace(/[.।]\s*$/, "");
  const words = title.split(/\s+/);

  return (
    // Full-width stage, like the home page hero: the dots scatter away from the mouse.
    <div className="contact-stage">
      <PageAurora />
      <HeroDotField />
      <div className="contact-page">
        {/* On wide screens this column stays in view beside the form; on phones its
            parts are laid out around the form (see contact.css). */}
        <div className="contact-side">
          <section className="contact-intro">
            <h1 aria-label={`${title}${isBn ? "।" : "."}`}>
              <span aria-hidden="true">
                {words.map((word, index) => (
                  <Fragment key={index}>
                    {index > 0 && " "}
                    <span className="schedule-word">
                      <span style={{ animationDelay: `${120 + index * 80}ms` }}>{word}</span>
                    </span>
                  </Fragment>
                ))}
                <span className="schedule-hero-stop" style={{ animationDelay: `${120 + words.length * 80 + 120}ms` }}>
                  {isBn ? "।" : "."}
                </span>
              </span>
            </h1>
            <p className="schedule-hero-fade" style={{ animationDelay: "650ms" }}>
              {t(proposalMode ? "proposalDescription" : "description")}
            </p>
          </section>

          <div className="contact-aside schedule-hero-fade" style={{ animationDelay: "850ms" }}>
            <ContactJourney />
            <Link href="/schedule" className="contact-call">
              <span className="contact-call-icon" aria-hidden="true"><CalendarDays className="h-5 w-5" /></span>
              <span className="contact-call-copy">
                <span>{t("call.title")}</span>
                <strong>{t("call.link")}</strong>
              </span>
              <ArrowUpRight className="contact-call-arrow h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <section className="contact-card" aria-labelledby="contact-form-title">
          <h2 id="contact-form-title">{t(proposalMode ? "proposalFormTitle" : "formTitle")}</h2>
          {proposalMode && <p className="contact-card-lead">{t("proposalFormDescription")}</p>}
          <ContactForm
            key={`${selectedServiceId}:${proposalMode}`}
            serviceGroups={serviceGroups}
            selectedServiceId={selectedServiceId}
            initialName={initialName}
            initialEmail={initialEmail}
            proposalMode={proposalMode}
            siteKey={process.env.TURNSTILE_SITE_KEY?.trim() ?? ""}
          />
        </section>
      </div>
    </div>
  );
}

