import { FK_COL, KODAGEN_SCHEMA, BOOKING_SCHEMA, withSchema } from '@/lib/db-scope';
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentSite } from "@/lib/site-scope";
import { services } from "@kodagen/crm-engine";
import { loadSiteConfigFromDB } from "@/lib/load-site-config";
import { getSidebarCounts } from "@/lib/admin-counts";
import type { Booking } from "@/lib/admin-types";
import DashboardView, { type DashboardData } from "./dashboard-view";

function startOfDay(d = new Date()) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
function addDays(d: Date, n: number) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }

function timeAgo(d: Date): string {
  const sec = Math.max(1, Math.round((Date.now() - d.getTime()) / 1000));
  if (sec < 60) return `${sec}s ago`;
  const min = Math.round(sec / 60);
  if (min < 60) return `${min} min ago`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr} hour${hr === 1 ? "" : "s"} ago`;
  const day = Math.round(hr / 24);
  if (day === 1) return "Yesterday";
  if (day < 7) return `${day} days ago`;
  const wk = Math.round(day / 7);
  return `${wk} week${wk === 1 ? "" : "s"} ago`;
}

export default async function DashboardPage() {
  const ctx = await getCurrentSite();
  if (!ctx) redirect("/admin/login");

  // Authenticated cookie client — inquiries read via member RLS; engine reads
  // that this site doesn't use return empty under RLS rather than erroring,
  // so the dashboard renders without a service key.
  const supabase = await createClient();

  const today = startOfDay();
  const weekAgo = addDays(today, -7);
  const tomorrow = addDays(today, 1);

  const [contacts, deals, activities, config, counts, { data: txRows }, { data: inquiryRows }] = await Promise.all([
    services.listContacts(supabase, ctx.siteId, { limit: 500 }),
    services.listDeals(supabase, ctx.siteId, { limit: 500 }),
    services.listActivities(supabase, ctx.siteId, { limit: 100 }),
    loadSiteConfigFromDB(ctx.site.slug),
    getSidebarCounts(ctx.siteId),
    withSchema(supabase, BOOKING_SCHEMA).from("transactions")
      .select("amount_cents, status, created_at")
      .eq(FK_COL, ctx.siteId)
      .eq("status", "succeeded")
      .order("created_at", { ascending: false })
      .limit(500),
    withSchema(supabase, KODAGEN_SCHEMA).from("inquiries")
      .select("id, name, status, created_at")
      .eq(FK_COL, ctx.siteId)
      .eq("status", "new")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  type TxRow = { amount_cents: number; status: string; created_at: string };
  const tx = (txRows ?? []) as TxRow[];

  // CRM build: no room/booking lanes — the booking-shaped panels stay empty
  // and the stat/chart slots carry CRM numbers.
  const recentBookings: Booking[] = [];
  const currentGuests: Booking[] = [];

  const newContactsToday = contacts.filter((c) => {
    const s = new Date(c.created_at);
    return s >= today && s < tomorrow;
  }).length;

  // Revenue from REAL transactions when present; otherwise won-deal value.
  const txRevenue = tx.reduce((sum, t) => sum + Math.round(t.amount_cents / 100), 0);
  const wonDealRevenue = deals
    .filter((d) => d.state === "won")
    .reduce((sum, d) => sum + Math.round(d.value_cents / 100), 0);
  const totalRevenue = txRevenue > 0 ? txRevenue : wonDealRevenue;
  const revenueToday = tx
    .filter((t) => new Date(t.created_at) >= today && new Date(t.created_at) < tomorrow)
    .reduce((sum, t) => sum + Math.round(t.amount_cents / 100), 0);

  // 7-day charts from contact + deal creation dates
  const contacts7d: number[] = new Array(7).fill(0);
  const revenue7d: number[] = new Array(7).fill(0);
  for (const c of contacts) {
    const s = new Date(c.created_at);
    const dayIndex = Math.floor((s.getTime() - weekAgo.getTime()) / 86_400_000);
    if (dayIndex >= 0 && dayIndex < 7) contacts7d[dayIndex] += 1;
  }
  for (const t of tx) {
    const s = new Date(t.created_at);
    const dayIndex = Math.floor((s.getTime() - weekAgo.getTime()) / 86_400_000);
    if (dayIndex >= 0 && dayIndex < 7) {
      revenue7d[dayIndex] += Math.round(t.amount_cents / 100);
    }
  }

  // New unread inquiries
  const newInquiryCount = (inquiryRows ?? []).length;

  // Activity feed: latest CRM activities, then recent contacts
  const contactById = new Map(contacts.map((c) => [c.id, c.full_name]));
  const colorByType: Record<string, string> = {
    call: "#3b82f6",
    email: "#8b5cf6",
    meeting: "#22c55e",
    note: "#64748b",
    task: "#f59e0b",
  };
  const activityFeed = activities.slice(0, 10).map((a) => {
    const who = a.contact_id ? (contactById.get(a.contact_id) ?? "A contact") : "Team";
    const verb = a.completed_at ? "completed" : "logged";
    return {
      text: `${who} — ${verb} ${a.type}: ${a.title}`,
      time: timeAgo(new Date(a.created_at)),
      color: colorByType[a.type] ?? "#64748b",
    };
  });

  const data: DashboardData = {
    recentBookings,
    currentGuests,
    newInquiries: [],
    stats: {
      totalRevenue,
      revenueToday,
      bookingsToday: newContactsToday,
      pageViews: 0,
      newInquiries: newInquiryCount,
      conversionRate: 0,
    },
    charts: {
      revenue7d,
      bookings7d: contacts7d,
      pageViews7d: new Array(7).fill(0),
      inquiries7d: new Array(7).fill(0),
    },
    activityFeed,
  };

  return <DashboardView data={data} config={config} counts={counts} />;
}
