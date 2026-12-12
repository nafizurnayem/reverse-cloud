"use server";

import { hasLocale } from "next-intl";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { routing } from "@/i18n/routing";
import { requirePermission } from "@/lib/auth/guards";
import { staffDashboardPath } from "@/lib/auth/permissions";
import { stringValues, text } from "@/lib/admin/content-values";

export async function saveHomepageServices(formData: FormData) {
  const value = text(formData, "locale");
  const locale = hasLocale(routing.locales, value) ? value : routing.defaultLocale;
  const { supabase, access } = await requirePermission(locale, "content.manage");
  const path = staffDashboardPath(access, "/homepage-services");
  const listed = [...new Set(stringValues(formData, "listed_ids"))];
  const selected = [...new Set(stringValues(formData, "selected_ids"))];
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!listed.length || listed.some((id) => !uuid.test(id)) || selected.some((id) => !uuid.test(id) || !listed.includes(id))) redirect(`${path}?error=invalidSelection`);
  const { error } = await supabase.rpc("set_homepage_services", { p_listed_ids: listed, p_selected_ids: selected });
  if (error) {
    const setupMissing = error.code === "PGRST202" || error.code === "42883" || error.code === "42703";
    redirect(`${path}?error=${setupMissing ? "setupRequired" : "saveFailed"}`);
  }
  for (const lang of routing.locales) {
    revalidatePath(`/${lang}`);
    revalidatePath(`/${lang}/admin/homepage-services`);
  }
  revalidatePath("/");
  revalidatePath(path);
  redirect(`${path}?saved=1`);
}
