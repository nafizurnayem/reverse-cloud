import { Fragment } from "react";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Clock, Mail, Video } from "lucide-react";
import { routing } from "@/i18n/routing";
import { fetchMeetingTypes, fetchSignedInClientPrefill } from "@/lib/schedule-server";
import { ScheduleView } from "@/components/schedule/schedule-view";
import { ScheduleHeroCard } from "@/components/schedule/schedule-hero-card";
import { HeroDotField } from "@/components/home/hero-dot-field";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Schedule" });
  return {
    title: t("metadata.title"),
    description: t("metadata.description"),
  };
}

export default async function SchedulePage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const [t, meetingTypes, prefill] = await Promise.all([
    getTranslations({ locale, namespace: "Schedule" }),
    fetchMeetingTypes(locale),
    fetchSignedInClientPrefill(),
  ]);

  const isBn = locale === "bn";
  const title = t("title").replace(/[.।]\s*$/, "");
  const words = title.split(/\s+/);
  const durations = [...new Set(meetingTypes.map((meeting) => meeting.durationMinutes))]
    .sort((a, b) => a - b)
    .map((minutes) => minutes.toLocaleString(isBn ? "bn-BD" : "en-US"));
  const durationText = durations.length
    ? `${new Intl.ListFormat(isBn ? "bn" : "en", { type: "disjunction" }).format(durations)} ${isBn ? "মিনিট" : "minutes"}`
    : null;
  const facts = [
    durationText ? { icon: Clock, text: durationText } : null,
    { icon: Video, text: isBn ? "গুগল মিটে কল" : "Google Meet call" },
    { icon: Mail, text: isBn ? "ইমেইলে ক্যালেন্ডার ইনভাইট" : "Calendar invite by email" },
  ].filter((fact) => fact !== null);

  return (
    <div data-schedule-page="true" className="container mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="schedule-aurora" aria-hidden="true">
        <span className="schedule-aurora-blush" />
        <span className="schedule-aurora-sky" />
        <span className="schedule-aurora-lilac" />
        <span className="schedule-aurora-mint" />
      </div>

      {/* Full-width stage, like the home page hero: the dots scatter away from the mouse. */}
      <section className="relative mx-[calc(50%-50vw)] -mt-[calc(100px+3.5rem)] px-[calc(50vw-50%)] pb-12 pt-[calc(100px+3.5rem)] sm:-mt-[calc(100px+5rem)] sm:pb-16 sm:pt-[calc(100px+5rem)]">
        <HeroDotField />
        <header className="schedule-hero relative grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
          <div className="relative">
            <h1
              aria-label={`${title}${isBn ? "।" : "."}`}
              className={`!my-0 max-w-[15ch] [text-wrap:balance] text-[clamp(2.5rem,5.5vw,4.25rem)] font-semibold text-foreground ${
                isBn ? "leading-[1.3] tracking-normal" : "leading-[1.04] tracking-[-0.05em]"
              }`}
            >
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

            <p className="schedule-hero-fade mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg" style={{ animationDelay: "650ms" }}>
              {t("description")}
            </p>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-foreground">
              {facts.map(({ icon: Icon, text }, index) => (
                <li
                  key={text}
                  className="schedule-hero-fade group flex items-center gap-2"
                  style={{ animationDelay: `${850 + index * 110}ms` }}
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary transition-[transform,background-color,color] duration-300 group-hover:-rotate-12 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground motion-reduce:transform-none">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative hidden justify-self-center pr-4 md:block lg:justify-self-end">
            <ScheduleHeroCard meetingTypes={meetingTypes} locale={locale} />
          </div>
        </header>
      </section>

      <ScheduleView
        meetingTypes={meetingTypes}
        prefill={prefill}
        locale={locale}
        siteKey={process.env.TURNSTILE_SITE_KEY?.trim() ?? ""}
      />
    </div>
  );
}
