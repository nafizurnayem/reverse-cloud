import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { requirePermission } from "@/lib/auth/guards";
import { staffDashboardPath } from "@/lib/auth/permissions";
import { Link } from "@/i18n/navigation";
import { ActionMessage, ContentHeader } from "@/components/admin-content";
import { saveHomepageServices } from "./actions";

export default async function HomepageServicesPage({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const [{ supabase, access }, t, query] = await Promise.all([
    requirePermission(locale, "content.manage"), getTranslations({ locale, namespace: "AdminHomepageServices" }), searchParams,
  ]);
  const { data, error } = await supabase.from("services").select("id,name_en,name_bn,is_published,archived_at,show_on_home").order("sort_order").order("name_en");
  const missingSetup = error && (error.code === "42703" || error.code === "PGRST204");
  if (error && !missingSetup) throw new Error("Unable to load homepage service selection");
  const items = data ?? [];
  const errorKey = ["setupRequired", "invalidSelection", "saveFailed"].includes(query.error ?? "") ? query.error : undefined;
  return <div className="admin-page content-page">
    <ContentHeader title={t("title")} description={t("description")} backLabel={t("back")} backHref={staffDashboardPath(access)} />
    <ActionMessage saved={query.saved ? t("saved") : null} error={missingSetup ? t("setupRequired") : errorKey ? t(errorKey) : null} />
    {!missingSetup && <form action={saveHomepageServices}>
      <input type="hidden" name="locale" value={locale} />
      <p className="mb-4 text-sm text-muted-foreground">{t("hint")}</p>
      <div className="space-y-3">
        {items.map((service) => <label key={service.id} className="flex cursor-pointer items-center gap-4 rounded-xl border border-border bg-card p-4 text-card-foreground focus-within:ring-2 focus-within:ring-primary">
          <input type="hidden" name="listed_ids" value={service.id} />
          <input type="checkbox" name="selected_ids" value={service.id} defaultChecked={service.show_on_home === true} className="h-5 w-5 shrink-0 accent-current" />
          <span className="min-w-0 flex-1"><strong className="block break-words text-sm">{locale === "bn" ? service.name_bn || service.name_en : service.name_en}</strong>
            <small className="text-muted-foreground">{service.archived_at ? t("archived") : service.is_published ? t("published") : t("draft")}</small>
          </span>
        </label>)}
        {!items.length && <p>{t("empty")}</p>}
      </div>
      <div className="content-form-actions mt-6">
        <button type="submit" className="content-primary-button" disabled={!items.length}>{t("save")}</button>
        <Link href="/" className="content-secondary-button">{t("viewHomepage")}</Link>
      </div>
    </form>}
  </div>;
}
