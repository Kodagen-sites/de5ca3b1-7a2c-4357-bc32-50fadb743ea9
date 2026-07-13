import { redirect } from "next/navigation";
import { getCurrentSite } from "@/lib/site-scope";
import { loadSiteConfigFromDB } from "@/lib/load-site-config";
import { createClient } from "@/lib/supabase/server";
import { services } from "@kodagen/crm-engine";
import PipelineView from "./pipeline-view";

export default async function PipelinePage() {
  const ctx = await getCurrentSite();
  if (!ctx) redirect("/admin/login");
  const config = await loadSiteConfigFromDB(ctx.site?.slug ?? "");
  if (!config) redirect("/admin/login");

  const supabase = await createClient();
  const [pipelines, deals] = await Promise.all([
    services.listPipelines(supabase, ctx.siteId),
    services.listDeals(supabase, ctx.siteId, { state: "open" }),
  ]);

  return (
    <PipelineView
      config={config}
      pipelines={pipelines.map((p) => ({
        id: p.id, name: p.name,
        stages: p.stages.map((st) => ({
          id: st.id, name: st.name, color: st.color, isWon: st.is_won, isLost: st.is_lost,
          deals: deals.filter((d) => d.stage_id === st.id).map((d) => ({
            id: d.id, title: d.title, value: d.value_cents / 100, probability: d.probability,
          })),
        })),
      }))}
    />
  );
}
