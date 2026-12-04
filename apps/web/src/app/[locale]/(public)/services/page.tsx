import { ServicesStitch } from "@/components/services-stitch";
import LegacyServices from "./legacy-services";
import { getPublishedServices, getPublishedServiceGroups } from "@/lib/services-server";
import { getApprovedReviews } from "@/lib/reviews-catalog";
export { generateMetadata } from "./legacy-services";
export default async function Page(props: { params: Promise<{ locale: string }>; searchParams: Promise<{ group?: string; category?: string }> }) {
  const [{ locale }, query] = await Promise.all([props.params, props.searchParams]);

  const [services, groups, reviews] = await Promise.all([
    getPublishedServices(),
    getPublishedServiceGroups(locale),
    getApprovedReviews(locale, false),
  ]);
  if (locale === "bn") return <LegacyServices {...props} />;
  return <ServicesStitch key={`${query.group ?? ""}:${query.category ?? ""}`} services={services} groups={groups} reviews={reviews} activeGroup={query.group ?? null} activeCategory={query.category ?? null} />;
}
