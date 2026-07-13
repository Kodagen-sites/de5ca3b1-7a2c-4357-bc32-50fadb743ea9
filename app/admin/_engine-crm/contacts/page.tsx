import { redirect } from "next/navigation";
import { getCurrentSite } from "@/lib/site-scope";
import { loadSiteConfigFromDB } from "@/lib/load-site-config";
import { createClient } from "@/lib/supabase/server";
import { services } from "@kodagen/crm-engine";
import ContactsView from "./contacts-view";

export default async function ContactsPage() {
  const ctx = await getCurrentSite();
  if (!ctx) redirect("/admin/login");
  const config = await loadSiteConfigFromDB(ctx.site?.slug ?? "");
  if (!config) redirect("/admin/login");

  const supabase = await createClient();
  const contacts = await services.listContacts(supabase, ctx.siteId, { limit: 200 });

  return (
    <ContactsView
      config={config}
      contacts={contacts.map((c) => ({
        id: c.id, name: c.full_name, email: c.email ?? "",
        phone: c.phone ?? "", company: c.company ?? "",
        jobTitle: c.job_title ?? "", source: c.source,
        status: c.status, tags: c.tags,
        lifetimeValue: c.lifetime_value_cents / 100,
        createdAt: c.created_at,
      }))}
    />
  );
}
