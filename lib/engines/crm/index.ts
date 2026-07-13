/* eslint-disable @typescript-eslint/no-explicit-any */
// CRM engine — keyless implementation for Web App + Admin builds on the
// shared tenant DB (mirrors lib/engines/catalog/index.ts, the canonical
// catalog lane). Do NOT replace the implemented surfaces with a permissive
// no-op stub: a services layer that "degrades gracefully" silently discards
// every contact/deal/activity the owner creates.
//
// Store: the PUBLIC schema crm_* tables (crm_contacts / crm_pipelines /
// crm_pipeline_stages / crm_deals / crm_activities — tenant migration
// 005_crm_engine.sql). RLS grants site members full access via user_sites,
// so every call works with the authenticated cookie client — never require a
// service-role client.
//
// public.crm_pipeline_stages has no is_won / is_lost columns; the flags are
// derived from the stage name ("won" / "lost") so the pipeline board and
// moveDealToStage close deals landing on a terminal stage.

type Db = any; // authenticated server client (member RLS) — createClient()

async function must(p: PromiseLike<{ data: any; error: { message: string } | null }>): Promise<any> {
  const { data, error } = await p;
  if (error) throw new Error(error.message);
  return data;
}

const isWonStage = (name: string | null | undefined) => /\bwon\b/i.test(name ?? "");
const isLostStage = (name: string | null | undefined) => /\blost\b/i.test(name ?? "");

// ── Row mappers ─────────────────────────────────────────────────────────────

export type Contact = ReturnType<typeof mapContact>;
function mapContact(row: any) {
  return {
    id: row.id,
    full_name: row.full_name,
    email: row.email ?? null,
    phone: row.phone ?? null,
    company: row.company ?? null,
    job_title: row.job_title ?? null,
    source: row.source ?? "manual",
    status: row.status ?? "lead",
    tags: (row.tags ?? []) as string[],
    notes: row.notes ?? null,
    lifetime_value_cents: row.lifetime_value_cents ?? 0,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export type Deal = ReturnType<typeof mapDeal>;
function mapDeal(row: any) {
  return {
    id: row.id,
    title: row.title,
    contact_id: row.contact_id ?? null,
    pipeline_id: row.pipeline_id ?? null,
    stage_id: row.stage_id ?? null,
    value_cents: row.value_cents ?? 0,
    currency: row.currency ?? "USD",
    probability: row.probability ?? 50,
    state: row.state ?? "open",
    expected_close_date: row.expected_close_date ?? null,
    notes: row.notes ?? null,
    fields: (row.fields ?? {}) as Record<string, unknown>,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export type Activity = ReturnType<typeof mapActivity>;
function mapActivity(row: any) {
  return {
    id: row.id,
    contact_id: row.contact_id ?? null,
    deal_id: row.deal_id ?? null,
    type: row.type ?? "task",
    title: row.title,
    description: row.description ?? null,
    due_at: row.due_at ?? null,
    completed_at: row.completed_at ?? null,
    assigned_to: row.assigned_to ?? null,
    created_at: row.created_at,
  };
}

// ── Input shapes (what the admin actions pass) ──────────────────────────────

type ContactInput = {
  full_name?: string;
  email?: string | null;
  phone?: string | null;
  company?: string | null;
  job_title?: string | null;
  source?: string;
  status?: string;
  tags?: string[];
  notes?: string | null;
};

type DealInput = {
  title?: string;
  contact_id?: string | null;
  pipeline_id?: string | null;
  stage_id?: string | null;
  value_cents?: number;
  currency?: string;
  probability?: number;
  expected_close_date?: string | null;
  notes?: string | null;
  fields?: Record<string, unknown>;
};

type ActivityInput = {
  title?: string;
  type?: string;
  contact_id?: string | null;
  deal_id?: string | null;
  description?: string | null;
  due_at?: string | null;
  assigned_to?: string | null;
};

export type PipelineStage = {
  id: string;
  name: string;
  color: string;
  sort_order: number;
  is_won: boolean;
  is_lost: boolean;
};

export type Pipeline = {
  id: string;
  name: string;
  created_at: string;
  stages: PipelineStage[];
};

const crmServices = {
  // ── Contacts ──────────────────────────────────────────────────────────────
  async listContacts(sb: Db, siteId: string, opts?: { limit?: number; status?: string }): Promise<Contact[]> {
    let q = sb.from("crm_contacts").select("*").eq("site_id", siteId)
      .order("created_at", { ascending: false });
    if (opts?.status) q = q.eq("status", opts.status);
    if (opts?.limit) q = q.limit(opts.limit);
    const rows = await must(q);
    return (rows ?? []).map(mapContact);
  },

  async createContact(sb: Db, siteId: string, input: ContactInput): Promise<Contact> {
    const row = await must(sb.from("crm_contacts").insert({
      site_id: siteId,
      full_name: input.full_name ?? "",
      email: input.email ?? null,
      phone: input.phone ?? null,
      company: input.company ?? null,
      job_title: input.job_title ?? null,
      source: input.source ?? "manual",
      status: input.status ?? "lead",
      tags: input.tags ?? [],
      notes: input.notes ?? null,
    }).select("*").single());
    return mapContact(row);
  },

  async updateContact(sb: Db, siteId: string, id: string, input: ContactInput): Promise<Contact> {
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (input.full_name !== undefined) patch.full_name = input.full_name;
    if (input.email !== undefined) patch.email = input.email;
    if (input.phone !== undefined) patch.phone = input.phone;
    if (input.company !== undefined) patch.company = input.company;
    if (input.job_title !== undefined) patch.job_title = input.job_title;
    if (input.source !== undefined) patch.source = input.source;
    if (input.status !== undefined) patch.status = input.status;
    if (input.tags !== undefined) patch.tags = input.tags;
    if (input.notes !== undefined) patch.notes = input.notes;
    const row = await must(sb.from("crm_contacts").update(patch)
      .eq("site_id", siteId).eq("id", id).select("*").single());
    return mapContact(row);
  },

  async deleteContact(sb: Db, siteId: string, id: string) {
    await must(sb.from("crm_contacts").delete().eq("site_id", siteId).eq("id", id).select("id"));
    return { id };
  },

  // ── Pipelines (stages joined; is_won / is_lost derived from name) ─────────
  async listPipelines(sb: Db, siteId: string): Promise<Pipeline[]> {
    const pipelines = await must(sb.from("crm_pipelines").select("*")
      .eq("site_id", siteId).order("created_at", { ascending: true }));
    if (!pipelines?.length) return [];
    const stages = await must(sb.from("crm_pipeline_stages").select("*")
      .in("pipeline_id", pipelines.map((p: any) => p.id))
      .order("sort_order", { ascending: true }));
    return pipelines.map((p: any) => ({
      id: p.id,
      name: p.name,
      created_at: p.created_at,
      stages: (stages ?? []).filter((s: any) => s.pipeline_id === p.id).map((s: any) => ({
        id: s.id,
        name: s.name,
        color: s.color ?? "#3b82f6",
        sort_order: s.sort_order ?? 0,
        is_won: isWonStage(s.name),
        is_lost: isLostStage(s.name),
      })),
    }));
  },

  // ── Deals ─────────────────────────────────────────────────────────────────
  async listDeals(sb: Db, siteId: string, opts?: { limit?: number; state?: string }): Promise<Deal[]> {
    let q = sb.from("crm_deals").select("*").eq("site_id", siteId)
      .order("created_at", { ascending: false });
    if (opts?.state) q = q.eq("state", opts.state);
    if (opts?.limit) q = q.limit(opts.limit);
    const rows = await must(q);
    return (rows ?? []).map(mapDeal);
  },

  async createDeal(sb: Db, siteId: string, input: DealInput): Promise<Deal> {
    const row = await must(sb.from("crm_deals").insert({
      site_id: siteId,
      title: input.title ?? "",
      contact_id: input.contact_id || null,
      pipeline_id: input.pipeline_id || null,
      stage_id: input.stage_id || null,
      value_cents: input.value_cents ?? 0,
      currency: input.currency ?? "USD",
      probability: input.probability ?? 50,
      state: "open",
      expected_close_date: input.expected_close_date || null,
      notes: input.notes ?? null,
      fields: input.fields ?? {},
    }).select("*").single());
    return mapDeal(row);
  },

  async moveDealToStage(sb: Db, siteId: string, dealId: string, stageId: string): Promise<Deal> {
    const stage = await must(sb.from("crm_pipeline_stages").select("id, name")
      .eq("id", stageId).single());
    const state = isWonStage(stage?.name) ? "won" : isLostStage(stage?.name) ? "lost" : "open";
    const row = await must(sb.from("crm_deals")
      .update({ stage_id: stageId, state, updated_at: new Date().toISOString() })
      .eq("site_id", siteId).eq("id", dealId).select("*").single());
    return mapDeal(row);
  },

  async markDealWon(sb: Db, siteId: string, dealId: string): Promise<Deal> {
    const row = await must(sb.from("crm_deals")
      .update({ state: "won", probability: 100, updated_at: new Date().toISOString() })
      .eq("site_id", siteId).eq("id", dealId).select("*").single());
    return mapDeal(row);
  },

  async markDealLost(sb: Db, siteId: string, dealId: string, reason?: string): Promise<Deal> {
    const patch: Record<string, unknown> = { state: "lost", probability: 0, updated_at: new Date().toISOString() };
    if (reason) patch.notes = reason;
    const row = await must(sb.from("crm_deals").update(patch)
      .eq("site_id", siteId).eq("id", dealId).select("*").single());
    return mapDeal(row);
  },

  // ── Activities ────────────────────────────────────────────────────────────
  async listActivities(sb: Db, siteId: string, opts?: { limit?: number }): Promise<Activity[]> {
    let q = sb.from("crm_activities").select("*").eq("site_id", siteId)
      .order("created_at", { ascending: false });
    if (opts?.limit) q = q.limit(opts.limit);
    const rows = await must(q);
    return (rows ?? []).map(mapActivity);
  },

  async createActivity(sb: Db, siteId: string, input: ActivityInput): Promise<Activity> {
    const row = await must(sb.from("crm_activities").insert({
      site_id: siteId,
      title: input.title ?? "",
      type: input.type ?? "task",
      contact_id: input.contact_id || null,
      deal_id: input.deal_id || null,
      description: input.description ?? null,
      due_at: input.due_at || null,
      assigned_to: input.assigned_to ?? null,
    }).select("*").single());
    return mapActivity(row);
  },

  async completeActivity(sb: Db, siteId: string, id: string): Promise<Activity> {
    const row = await must(sb.from("crm_activities")
      .update({ completed_at: new Date().toISOString() })
      .eq("site_id", siteId).eq("id", id).select("*").single());
    return mapActivity(row);
  },
};

// Unimplemented engine calls (e.g. listProposals — no crm_proposals table in
// the shared lane) resolve to [] so they type-check and no-op — but every CRM
// surface above is real. The awaited result behaves both as an array (so
// `.map`/`.find` callbacks receive a typed `any` element instead of an
// implicit-any error) and as an object (so single-record calls can read
// properties).
type AnyResult = any[] & Record<string, any>;
type ServiceFn = (...args: any[]) => Promise<AnyResult>;
// Intersection keeps the REAL signatures for implemented methods (so pages
// get typed rows and nested `.map` callbacks infer) while unknown method
// names fall back to the permissive index signature.
type Services = typeof crmServices & Record<string, ServiceFn>;
export const services: Services = new Proxy(crmServices, {
  get(target, prop: string) {
    if (prop in target) return target[prop as keyof typeof target];
    return async () => [] as unknown as AnyResult;
  },
}) as Services;

export type ContactSource = string;
export type ContactStatus = string;
export type ActivityType = string;
export type DealState = string;
