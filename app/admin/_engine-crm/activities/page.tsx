import { redirect } from "next/navigation";
import { getCurrentSite } from "@/lib/site-scope";
import { loadSiteConfigFromDB } from "@/lib/load-site-config";
import { createClient } from "@/lib/supabase/server";
import { services } from "@kodagen/crm-engine";
import ActivitiesView from "./activities-view";

export default async function ActivitiesPage() {
  const ctx = await getCurrentSite();
  if (!ctx) redirect("/admin/login");
  const config = await loadSiteConfigFromDB(ctx.site?.slug ?? "");
  if (!config) redirect("/admin/login");

  const supabase = await createClient();
  const activities = await services.listActivities(supabase, ctx.siteId, { limit: 100 });

  return (
    <ActivitiesView
      config={config}
      activities={activities.map((a) => ({
        id: a.id, type: a.type, title: a.title,
        description: a.description ?? "", dueAt: a.due_at ?? "",
        completedAt: a.completed_at ?? "", createdAt: a.created_at,
      }))}
    />
  );
}
