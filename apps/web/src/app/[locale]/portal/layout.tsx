import "../(public)/studio-home.css";
import "../(public)/public-shell.css";
import { hasLocale } from "next-intl";
import { notFound, redirect } from "next/navigation";
import type { ReactNode } from "react";
import { routing } from "@/i18n/routing";
import { staffDashboardSegmentForRoles } from "@/lib/auth/permissions";
import { requireUser } from "@/lib/auth/guards";
import { getActiveStaffRoleKeys } from "@/lib/supabase/roles";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ChatWidget } from "@/components/chat";
import { PortalNav } from "@/components/portal";
import { PortalMotion } from "@/components/portal/portal-motion";
import { fetchClientProjects } from "@/lib/portal/portal-server";
import { calculatePaymentAlerts } from "@/lib/portal/portal-calc";
import { getPublishedServiceGroups } from "@/lib/services-server";
export default async function PortalLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const { supabase, user } = await requireUser(locale);
  const staffRoleKeys = await getActiveStaffRoleKeys(supabase, user.id);
  if (!staffRoleKeys) throw new Error("Unable to verify portal access");
  if (staffRoleKeys.length) redirect(`/${staffDashboardSegmentForRoles(staffRoleKeys)}`);

  const [projects, serviceGroups] = await Promise.all([
    fetchClientProjects(),
    getPublishedServiceGroups(locale).catch(() => []),
  ]);
  const paymentAlert = calculatePaymentAlerts(projects);

  const accountHref = "/portal";
  const meta = user.user_metadata as Record<string, unknown> | undefined;
  const rawName =
    (typeof meta?.full_name === "string" && meta.full_name) ||
    (typeof meta?.name === "string" && meta.name) ||
    "";
  const headerUser = {
    name: rawName,
    email: user.email ?? "",
    avatarUrl:
      (typeof meta?.avatar_url === "string" && meta.avatar_url) ||
      (typeof meta?.picture === "string" && meta.picture) ||
      null,
  };

  return (
    <div className="public-shell min-h-screen bg-[radial-gradient(ellipse_at_top_left,_rgba(176,0,53,0.09),_transparent_46%),radial-gradient(ellipse_at_bottom_right,_rgba(225,29,72,0.07),_transparent_46%)] bg-[#fffafb] text-foreground flex flex-col">
      <Header
        accountHref={accountHref}
        user={headerUser}
        serviceGroups={serviceGroups}
        locale={locale}
        hasActiveProject={projects.some((p) => p.status === "active")}
      />
      <div className="pt-24">
        <PortalNav
          locale={locale}
          userName={headerUser.name || headerUser.email}
          projectCount={projects.length}
          paymentAlert={paymentAlert}
        />
      </div>
      <main id="main-content" tabIndex={-1} className="flex-1 !pt-6 pb-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full focus:outline-none">
        <PortalMotion>{children}</PortalMotion>
      </main>
      <Footer accountHref={accountHref} />
      <ChatWidget turnstileSiteKey={process.env.TURNSTILE_SITE_KEY?.trim() ?? ""} />
    </div>
  );
}
