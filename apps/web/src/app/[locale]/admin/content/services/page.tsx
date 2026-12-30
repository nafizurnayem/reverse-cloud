import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { requirePermission } from "@/lib/auth/guards";
import { ActionMessage, CheckboxField, ContentHeader, EditorPanel, Field, FormActions, SelectField, StatusBadge, TextareaField } from "@/components/admin-content";
import { ServiceIconPicker } from "@/components/service-icon-picker";
import { ServiceIcon } from "@/components/service-icon";
import { AdminServiceImageForm } from "@/components/admin-service-image-form";
import { AdminServiceDetailSections } from "@/components/admin-service-detail-sections";
import { SERVICES_CATALOG } from "@/lib/services-catalog";
import { deliverablesOrFallback, processOrFallback } from "@/lib/service-detail-sections";
import { saveService, setServiceArchived } from "../actions";

type Search = { edit?: string; saved?: string; error?: string };

export default async function ServicesPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Search> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const [{ supabase }, query, t] = await Promise.all([requirePermission(locale, "content.manage"), searchParams, getTranslations({ locale, namespace: "AdminContent" })]);
  const [{ data, error }, { error: catErr }] = await Promise.all([
    supabase.from("services").select("*").order("sort_order").order("name_en"),
    supabase.from("services").select("category").limit(1),
  ]);
  if (error) throw new Error("Unable to load services");
  const missingCategoryColumn = Boolean(catErr && (catErr.message?.includes("category") || catErr.code === "PGRST204" || catErr.code === "42703"));
  const items = data ?? [];
  const selected = items.find((item) => item.id === query.edit);
  const catalog = SERVICES_CATALOG.find((item) => item.slug === selected?.slug);
  const errorMessage = query.error ? t(`errors.${query.error}`) : null;
  return (
    <main className="admin-page content-page">
      <ContentHeader eyebrow={t("eyebrow")} title={t("resources.services.title")} description={t("resources.services.description")} backLabel={t("back")} />
      {missingCategoryColumn && (
        <div style={{ background: "#fef2f2", border: "1px solid #f87171", borderRadius: "0.75rem", padding: "1rem 1.25rem", marginBottom: "1.5rem", color: "#991b1b" }}>
          <strong>{locale === "bn" ? "ডাটাবেস মাইগ্রেশন প্রয়োজন:" : "Database migration required:"}</strong>
          <p style={{ marginTop: "0.25rem", fontSize: "0.875rem" }}>
            {locale === "bn"
              ? "সফটওয়্যার ও হার্ডওয়্যার ক্যাটাগরি সক্রিয় করতে অনুগ্রহ করে Supabase SQL Editor-এ 'supabase/migrations/0038_service_categories.sql' ফাইলের কোড চালান।"
              : "To save Software vs Hardware categories, please run 'supabase/migrations/0038_service_categories.sql' in your Supabase SQL Editor."}
          </p>
        </div>
      )}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.75rem 1rem", background: "var(--card, #fff)", border: "1px solid var(--border, #e5e7eb)", borderRadius: "0.75rem", marginBottom: "1rem", fontSize: "0.875rem" }}>
        <span>{locale === "bn" ? "নেভিগেশন মেগামেনুর জন্য সার্ভিস গ্রুপ পরিচালনা করুন:" : "Organize services into mega-menu navigation groups:"}</span>
        <Link href="/admin/content/service-groups" style={{ fontWeight: 600, color: "var(--primary)" }}>
          {locale === "bn" ? "সার্ভিস গ্রুপ →" : "Service Groups →"}
        </Link>
      </div>
      <ActionMessage saved={query.saved ? t("saved") : null} error={errorMessage} />
      <EditorPanel title={selected ? t("editItem") : t("newService")} defaultOpen={Boolean(selected)}>
        <AdminServiceImageForm key={selected?.id ?? "new"} action={saveService} locale={locale} currentImage={selected?.image_url} currentDetailImages={Array.isArray(selected?.detail_image_urls) ? selected.detail_image_urls.filter((url: unknown): url is string => typeof url === "string") : []}>
          <input type="hidden" name="locale" value={locale} /><input type="hidden" name="id" value={selected?.id ?? ""} />
          <Field label={t("fields.nameEn")} name="name_en" defaultValue={selected?.name_en} required />
          <Field label={t("fields.nameBn")} name="name_bn" defaultValue={selected?.name_bn} />
          <Field label={t("fields.slug")} name="slug" defaultValue={selected?.slug} placeholder="website-development" />
          <SelectField label={t("fields.category")} name="category" defaultValue={selected?.category ?? "software"}>
            <option value="software">{t("options.software")}</option>
            <option value="hardware">{t("options.hardware")}</option>
          </SelectField>
          <ServiceIconPicker label={t("fields.icon")} defaultValue={selected?.icon} locale={locale} />
          <TextareaField label={t("fields.summaryEn")} name="summary_en" defaultValue={selected?.summary_en} />
          <TextareaField label={t("fields.summaryBn")} name="summary_bn" defaultValue={selected?.summary_bn} />
          <TextareaField label={t("fields.bodyEn")} name="body_en" defaultValue={selected?.body_en} rows={8} />
          <TextareaField label={t("fields.bodyBn")} name="body_bn" defaultValue={selected?.body_bn} rows={8} />
          <AdminServiceDetailSections
            locale={locale}
            deliverablesEn={deliverablesOrFallback(selected?.deliverables_en, catalog?.deliverables_en ?? [])}
            deliverablesBn={deliverablesOrFallback(selected?.deliverables_bn, catalog?.deliverables_bn ?? [])}
            processEn={processOrFallback(selected?.process_en, catalog?.process_en ?? [])}
            processBn={processOrFallback(selected?.process_bn, catalog?.process_bn ?? [])}
          />
          <SelectField label={t("fields.pricingModel")} name="pricing_model" defaultValue={selected?.pricing_model ?? "custom"}><option value="fixed">{t("options.fixed")}</option><option value="hourly">{t("options.hourly")}</option><option value="retainer">{t("options.retainer")}</option><option value="custom">{t("options.custom")}</option></SelectField>
          <Field label={t("fields.startingUsd")} name="starting_from_usd" type="number" min="0" step="0.01" defaultValue={selected?.starting_from_usd} />
          <Field label={t("fields.sortOrder")} name="sort_order" type="number" defaultValue={selected?.sort_order ?? 0} />
          <CheckboxField label={t("fields.published")} name="is_published" defaultChecked={selected ? selected.is_published : true} hint={t("hints.servicePublish")} />
          <FormActions saveLabel={t("save")} cancelLabel={t("cancel")} cancelHref="/admin/content/services" />
        </AdminServiceImageForm>
      </EditorPanel>
      <section className="content-list"><div className="content-list-heading"><h2>{t("allItems")}</h2><span>{items.length}</span></div>
        <div className="content-table-wrap"><table className="content-table"><thead><tr><th>{t("fields.nameEn")}</th><th>{t("fields.category")}</th><th>{t("fields.pricingModel")}</th><th>{t("status")}</th><th>{t("actions")}</th></tr></thead><tbody>{items.map((item) => <tr key={item.id}><td><div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}><div style={{ width: "2rem", height: "2rem", display: "grid", placeItems: "center", borderRadius: "0.5rem", background: "rgba(var(--primary), 0.1)", flexShrink: 0, overflow: "hidden", padding: "0.25rem" }}><ServiceIcon icon={item.icon} className="h-4 w-4 text-primary" imgClassName="h-4 w-4 object-contain" /></div><div><strong>{item.name_en}</strong><small>{item.slug}</small></div></div></td><td><span style={{ display: "inline-block", padding: "0.15rem 0.5rem", borderRadius: "999px", fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", background: item.category === "hardware" ? "rgba(245, 158, 11, 0.12)" : "rgba(59, 130, 246, 0.12)", color: item.category === "hardware" ? "#d97706" : "#2563eb", border: `1px solid ${item.category === "hardware" ? "rgba(245, 158, 11, 0.3)" : "rgba(59, 130, 246, 0.3)"}` }}>{t(`options.${item.category ?? "software"}`)}</span></td><td>{t(`options.${item.pricing_model}`)}</td><td><StatusBadge active={Boolean(item.archived_at) || item.is_published} activeLabel={item.archived_at ? t("archived") : t("published")} inactiveLabel={t("draft")} warning={Boolean(item.archived_at)} /></td><td><div className="content-row-actions"><Link href={`/admin/content/services?edit=${item.id}`}>{t("edit")}</Link><form action={setServiceArchived}><input type="hidden" name="locale" value={locale}/><input type="hidden" name="id" value={item.id}/><input type="hidden" name="archived" value={item.archived_at ? "false" : "true"}/><button type="submit">{item.archived_at ? t("restore") : t("archive")}</button></form></div></td></tr>)}</tbody></table></div>
      </section>
    </main>
  );
}
