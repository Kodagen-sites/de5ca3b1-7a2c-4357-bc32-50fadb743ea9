import { redirect } from "next/navigation";
import { getCurrentSite } from "@/lib/site-scope";
import { loadSiteConfigFromDB } from "@/lib/load-site-config";
import { createClient } from "@/lib/supabase/server";
import { services } from "@kodagen/crm-engine";
import ProposalsView from "./proposals-view";

export default async function ProposalsPage() {
  const ctx = await getCurrentSite();
  if (!ctx) redirect("/admin/login");
  const config = await loadSiteConfigFromDB(ctx.site?.slug ?? "");
  if (!config) redirect("/admin/login");

  const supabase = await createClient();
  const proposals = await services.listProposals(supabase, ctx.siteId, { limit: 100 });

  const contactIds = [...new Set(proposals.map((p) => p.contact_id))];
  let contactMap: Record<string, string> = {};
  if (contactIds.length > 0) {
    const { data } = await supabase.schema("crm").from("contacts").select("id, full_name").in("id", contactIds);
    contactMap = Object.fromEntries((data ?? []).map((c) => [c.id, c.full_name as string]));
  }

  return (
    <ProposalsView
      config={config}
      proposals={proposals.map((p) => ({
        id: p.id, reference: p.reference, title: p.title,
        contactName: contactMap[p.contact_id] ?? "—",
        total: p.total_cents / 100, status: p.status,
        validUntil: p.valid_until ?? "", createdAt: p.created_at,
      }))}
    />
  );
}
