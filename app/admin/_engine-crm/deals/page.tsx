import { redirect } from "next/navigation";
import { getCurrentSite } from "@/lib/site-scope";
import { loadSiteConfigFromDB } from "@/lib/load-site-config";
import { createClient } from "@/lib/supabase/server";
import { services } from "@kodagen/crm-engine";
import DealsView from "./deals-view";

export default async function DealsPage() {
  const ctx = await getCurrentSite();
  if (!ctx) redirect("/admin/login");
  const config = await loadSiteConfigFromDB(ctx.site?.slug ?? "");
  if (!config) redirect("/admin/login");

  const supabase = await createClient();
  const [deals, pipelines, contacts] = await Promise.all([
    services.listDeals(supabase, ctx.siteId, { limit: 200 }),
    services.listPipelines(supabase, ctx.siteId),
    services.listContacts(supabase, ctx.siteId, { limit: 500 }),
  ]);

  const contactMap = Object.fromEntries(contacts.map((c) => [c.id, c.full_name]));
  const stageMap = new Map<string, { name: string; color: string }>();
  for (const p of pipelines) for (const st of p.stages) stageMap.set(st.id, { name: st.name, color: st.color });

  return (
    <DealsView
      config={config}
      deals={deals.map((d) => ({
        id: d.id, title: d.title,
        contactName: d.contact_id ? (contactMap[d.contact_id] ?? "—") : "—",
        stageName: stageMap.get(d.stage_id)?.name ?? "—",
        stageColor: stageMap.get(d.stage_id)?.color ?? "#3b82f6",
        value: d.value_cents / 100, probability: d.probability,
        state: d.state, expectedClose: d.expected_close_date ?? "",
        createdAt: d.created_at,
      }))}
      pipelines={pipelines.map((p) => ({
        id: p.id, name: p.name,
        stages: p.stages.map((st) => ({ id: st.id, name: st.name, color: st.color })),
      }))}
      contacts={contacts.map((c) => ({ id: c.id, name: c.full_name }))}
    />
  );
}
