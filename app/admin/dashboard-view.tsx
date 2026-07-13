"use client";

// ============================================================
// Dashboard — omni admin design: KPI stat cards, recharts area/bar
// charts, recent-activity feed, system health. Data contract is
// unchanged (DashboardData below) — app/admin/page.tsx feeds it from
// the CRM engine + transactions + inquiries, so this file is pure view.
// ============================================================

import type { SiteConfig } from "@/lib/types";
import type { Booking, Inquiry } from "@/lib/admin-types";

export type DashboardData = {
  recentBookings: Booking[];
  currentGuests: Booking[];
  newInquiries: Inquiry[];
  stats: {
    totalRevenue: number;
    revenueToday: number;
    bookingsToday: number;
    pageViews: number;
    newInquiries: number;
    conversionRate: number;
  };
  charts: {
    revenue7d: number[];
    bookings7d: number[];
    pageViews7d: number[];
    inquiries7d: number[];
  };
  activityFeed: { text: string; time: string; color: string }[];
};

import AdminShell from "@/components/admin/admin-shell";
import PageHeader from "@/components/admin/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DollarSign, TrendingUp, MessageSquare, Users, Activity as ActivityIcon,
} from "lucide-react";
import {
  Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid,
  BarChart, Bar,
} from "recharts";
import { CURRENCY_SYMBOL } from "@/lib/currency";
import { getAdminLabels } from "@/lib/industry-labels";

function last7DayLabels(): string[] {
  const out: string[] = [];
  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - (7 - i));
    out.push(d.toLocaleDateString("en-US", { weekday: "short" }));
  }
  return out;
}

const tooltipStyle = {
  background: "hsl(var(--popover))",
  border: "1px solid hsl(var(--border))",
  borderRadius: 8,
  fontSize: 12,
  color: "hsl(var(--popover-foreground))",
} as const;

function DashboardContent({ data }: { data: DashboardData }) {
  const labels = getAdminLabels();
  const stats = data.stats;
  const days = last7DayLabels();

  const revenueSeries = data.charts.revenue7d.map((v, i) => ({ name: days[i], value: v }));
  const contactsSeries = data.charts.bookings7d.map((v, i) => ({ name: days[i], value: v }));

  const kpis = [
    {
      label: "Total Revenue",
      value: `${CURRENCY_SYMBOL}${stats.totalRevenue.toLocaleString()}`,
      sub: "All time",
      icon: TrendingUp,
    },
    {
      label: "Revenue Today",
      value: `${CURRENCY_SYMBOL}${stats.revenueToday.toLocaleString()}`,
      sub: "Since midnight",
      icon: DollarSign,
    },
    {
      label: `New ${labels.contacts}`,
      value: stats.bookingsToday.toLocaleString(),
      sub: "Today",
      icon: Users,
    },
    {
      label: `New ${labels.inquiries}`,
      value: stats.newInquiries.toLocaleString(),
      sub: "Unread",
      icon: MessageSquare,
    },
  ];

  const systemHealth = [
    { name: "Website", status: "Active" },
    { name: "Admin Workspace", status: "Active" },
    { name: "Email Notifications", status: "Active" },
    { name: "Database", status: "Active" },
  ];

  return (
    <div className="mx-auto max-w-7xl p-6">
      <PageHeader
        title={labels.dashboard}
        description="Overview of your business performance over the last 7 days."
      />

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <Card key={k.label} className="shadow-card">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div className="text-xs text-muted-foreground">{k.label}</div>
                  <Icon className="h-4 w-4 text-accent" />
                </div>
                <div className="mt-1.5 flex items-end justify-between">
                  <div className="text-2xl font-semibold tracking-tight truncate">{k.value}</div>
                  <div className="text-xs text-muted-foreground shrink-0">{k.sub}</div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <Card className="lg:col-span-2 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold">Revenue trend</CardTitle>
            <div className="flex gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-accent" /> Last 7 days
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={revenueSeries}>
                <defs>
                  <linearGradient id="dash-g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="value" name="Revenue" stroke="hsl(var(--accent))" strokeWidth={2} fill="url(#dash-g1)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">New {labels.contacts.toLowerCase()}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={contactsSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="value" name={labels.contacts} fill="hsl(var(--accent))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Recent activity</CardTitle>
          </CardHeader>
          <CardContent>
            {data.activityFeed.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No activity yet — it will appear here as your team works.
              </p>
            ) : (
              <div className="divide-y divide-border">
                {data.activityFeed.map((event, i) => (
                  <div key={i} className="flex items-start gap-3 py-3">
                    <span
                      className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: event.color }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm leading-snug truncate">{event.text}</p>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">{event.time}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">System health</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-border">
              {systemHealth.map((item) => (
                <div key={item.name} className="flex items-center justify-between py-3">
                  <span className="text-sm text-muted-foreground">{item.name}</span>
                  <Badge variant="outline" className="gap-1.5 border-success/20 bg-success/10 text-success">
                    <span className="h-1.5 w-1.5 rounded-full bg-success" />
                    {item.status}
                  </Badge>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
              <ActivityIcon className="h-3.5 w-3.5" />
              All systems operational
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function DashboardView({
  data, config, counts,
}: { data: DashboardData; config: SiteConfig; counts?: { bookings: number; inquiries: number } }) {
  return (
    <AdminShell config={config} counts={counts}>
      <DashboardContent data={data} />
    </AdminShell>
  );
}
