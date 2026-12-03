"use client";

import { useEffect, useState, useTransition } from "react";
import { Link } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import type { CSSProperties } from "react";
import type { ServiceDetailItem } from "@/lib/services-catalog";
import type { ServiceGroupNavItem } from "@/lib/services-server";
import type { PublicReviewItem } from "@/lib/reviews-catalog";
import { ServicesHero } from "./services-hero";
import { ServicesReviews } from "./services-review-ring";
import "./services-stitch.css";

// From Uiverse.io by mymiamo - https://uiverse.io/mymiamo/yellow-rattlesnake-26
// MIT License, Copyright (c) mymiamo (Eray DurupÄ±nar)

const serviceImages: Record<string, string> = {
  "saas-development": "https://pub-d35cdb2fc9ec42e4b98a9a1a2ceec1ec.r2.dev/Services_Page_Images/service-1.jpg",
  "software-development": "https://pub-d35cdb2fc9ec42e4b98a9a1a2ceec1ec.r2.dev/Services_Page_Images/service-2.jpg",
  "website-development": "https://pub-d35cdb2fc9ec42e4b98a9a1a2ceec1ec.r2.dev/Services_Page_Images/service-2.jpg",
  dbm: "https://pub-d35cdb2fc9ec42e4b98a9a1a2ceec1ec.r2.dev/Services_Page_Images/service-3.jpg",
  "system-management": "https://pub-d35cdb2fc9ec42e4b98a9a1a2ceec1ec.r2.dev/Services_Page_Images/service-3.jpg",
  "system-architecture-design": "https://pub-d35cdb2fc9ec42e4b98a9a1a2ceec1ec.r2.dev/Services_Page_Images/service-3.jpg",
  "ui-ux-design": "https://pub-d35cdb2fc9ec42e4b98a9a1a2ceec1ec.r2.dev/Services_Page_Images/service-4.jpg",
  "ai-chatbots-agents": "https://pub-d35cdb2fc9ec42e4b98a9a1a2ceec1ec.r2.dev/Services_Page_Images/service-5.jpg",
  "ai-automation": "https://pub-d35cdb2fc9ec42e4b98a9a1a2ceec1ec.r2.dev/Services_Page_Images/service-6.jpg",
  pcb: "https://pub-d35cdb2fc9ec42e4b98a9a1a2ceec1ec.r2.dev/Services_Page_Images/service-7.jpg",
  sakjhdfjk: "https://pub-d35cdb2fc9ec42e4b98a9a1a2ceec1ec.r2.dev/Services_Page_Images/service-1.jpg",
  marketing: "https://pub-d35cdb2fc9ec42e4b98a9a1a2ceec1ec.r2.dev/Services_Page_Images/service-8.jpg",
  "crm-integration": "https://pub-d35cdb2fc9ec42e4b98a9a1a2ceec1ec.r2.dev/Services_Page_Images/service-8.jpg",
  "adsense-services": "https://pub-d35cdb2fc9ec42e4b98a9a1a2ceec1ec.r2.dev/Services_Page_Images/service-8.jpg",
};

type Props = {
  services: ServiceDetailItem[];
  groups: ServiceGroupNavItem[];
  reviews: PublicReviewItem[];
  activeGroup: string | null;
  activeCategory: string | null;
};

export function ServicesStitch({ services, groups, reviews, activeGroup, activeCategory }: Props) {
  const locale = useLocale();
  const [isPending, startTransition] = useTransition();
  const [selection, setSelection] = useState({ group: activeGroup, category: activeCategory });

  function selectFilter(filter: { group?: string; category?: string }) {
    const next = { group: filter.group ?? null, category: filter.category ?? null };
    startTransition(() => setSelection(next));
  }

  const selectedGroup = groups.find((group) => group.slug === selection.group);
  const selectedCategory = selection.category === "hardware" || selection.category === "software" ? selection.category : null;
  const visibleServices = selectedGroup
    ? services.filter((service) => selectedGroup.services.some((member) => member.slug === service.slug))
    : selectedCategory
    ? services.filter((service) => (service.category ?? "software") === selectedCategory)
    : services;
  const effectiveCategory = selectedGroup ? selectedGroup.category : selectedCategory;
  const visibleGroups = effectiveCategory
    ? groups.filter((group) => group.category === effectiveCategory)
    : groups;
  const filterClass = (selected: boolean) => `rc-filter rounded-full px-gutter-md py-gutter-sm font-label text-label-md text-lg ${selected ? "bg-white text-crimson shadow-md" : "text-ink-primary"}`;

  return <>
    <ServicesHero />
    <div className="stitch-services">
      <nav aria-label="Service groups" className="w-full border-b border-divider bg-off-white px-gutter-lg py-gutter-md lg:px-16" aria-busy={isPending}>
        <div className="services-category-track flex flex-wrap items-center gap-gutter-sm rounded-full p-gutter-sm">
          <button type="button" onClick={() => selectFilter({})} aria-current={!selectedGroup && !selectedCategory ? "page" : undefined} className={filterClass(!selectedGroup && !selectedCategory)}>
            All Services ({services.length})
          </button>
          {visibleGroups.map((group) => <button type="button" key={group.id} onClick={() => selectFilter({ group: group.slug })} aria-current={selectedGroup?.id === group.id ? "page" : undefined} className={filterClass(selectedGroup?.id === group.id)}>
            {group.name}
          </button>)}
        </div>
      </nav>
      <section id="services-list" aria-label="Published services" aria-live="polite" className="w-full scroll-mt-24 divide-y divide-divider border-b border-divider">
        {visibleServices.length === 0 && <p className="bg-pure-white px-gutter-lg py-12 text-ink-muted lg:px-16">No services found in this group.</p>}
        {visibleServices.map((service) => <article key={service.slug} style={{ "--service-image": `url('${serviceImages[service.slug] ?? serviceImages["software-development"]}')` } as CSSProperties} className="rc-service-row group grid grid-cols-1 gap-gutter-lg bg-pure-white px-gutter-lg py-12 text-ink-primary lg:grid-cols-[40fr_60fr] lg:px-16">
          <div><h2 className="font-headline text-headline-lg text-balance md:text-headline-xl">{service.name_en}</h2></div>
          <div className="flex max-w-2xl flex-col justify-between gap-gutter-md">
            <p className="font-body text-body-lg text-ink-muted">{locale === "bn" ? service.summary_bn : service.summary_en}</p>
            <Link href={`/services/${service.slug}`} className="inline-flex items-center gap-1 font-label text-label-lg text-crimson">Learn more <span aria-hidden="true">→</span></Link>
          </div>
        </article>)}
      </section>
    </div>
    {reviews.length > 0 && <ServicesReviews reviews={reviews} />}
  </>;
}
