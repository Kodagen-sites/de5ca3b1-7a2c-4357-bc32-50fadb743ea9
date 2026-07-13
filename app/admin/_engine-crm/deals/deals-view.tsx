"use client";

import { useState, useActionState } from "react";
import AdminShell from "@/components/admin/admin-shell";
import AdminDrawer from "@/components/admin/admin-drawer";
import { useAdminTheme } from "@/lib/admin-theme";
import { getAdminStyles } from "@/lib/admin-styles";
import { useMasked } from "@/lib/use-masked";
import { useRole } from "@/app/admin/role-context";
import { motion } from "framer-motion";
import { SiteConfig } from "@/lib/types";
import { Plus, Search, Handshake, ChevronRight, Trophy, XCircle, DollarSign, TrendingUp } from "lucide-react";
import { createDeal, closeDealWon, closeDealLost } from "@/app/admin/_actions/crm-deals";
import { CURRENCY_SYMBOL } from "@/lib/currency";

type DealRow = {
  id: string; title: string; contactName: string; stageName: string;
  stageColor: string; value: number; probability: number;
  state: string; expectedClose: string; createdAt: string;
};
type PipelineOption = { id: string; name: string; stages: { id: string; name: string; color: string }[] };
type ContactOption = { id: string; name: string };

interface Props { config: SiteConfig; deals: DealRow[]; pipelines: PipelineOption[]; contacts: ContactOption[] }

const stateConfig: Record<string, { label: string; dot: string; text: string; bg: string; ring: string }> = {
  open: { label: "Open",  dot: "bg-blue-400",  text: "text-blue-600",  bg: "bg-blue-500/10",  ring: "ring-blue-500/20" },
  won:  { label: "Won",   dot: "bg-green-400", text: "text-green-600", bg: "bg-green-500/10", ring: "ring-green-500/20" },
  lost: { label: "Lost",  dot: "bg-red-400",   text: "text-red-600",   bg: "bg-red-500/10",   ring: "ring-red-500/20" },
};

export default function DealsView({ config, deals, pipelines, contacts }: Props) {
  return (
    <AdminShell config={config}>
      <DealsContent deals={deals} pipelines={pipelines} contacts={contacts} />
    </AdminShell>
  );
}

function DealsContent({ deals, pipelines, contacts }: Omit<Props, "config">) {
  const { has } = useRole();
  const { theme } = useAdminTheme();
  const dark = theme === "dark";
  const s = getAdminStyles(dark);
  const m = useMasked();

  const [search, setSearch] = useState("");
  const [filterState, setFilterState] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selected, setSelected] = useState<DealRow | null>(null);

  const [createState, createAction, createPending] = useActionState(createDeal, null);
  const [wonState, wonAction] = useActionState(closeDealWon, null);
  const [lostState, lostAction] = useActionState(closeDealLost, null);

  const filtered = deals.filter((d) => {
    if (search && !d.title.toLowerCase().includes(search.toLowerCase()) && !d.contactName.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterState && d.state !== filterState) return false;
    return true;
  });

  const openDeals = deals.filter((d) => d.state === "open");
  const pipelineValue = openDeals.reduce((sum, d) => sum + d.value, 0);
  const wonValue = deals.filter((d) => d.state === "won").reduce((sum, d) => sum + d.value, 0);

  const defaultPipeline = pipelines[0];

  return (
    <div className="p-5 sm:p-6 lg:p-8 space-y-6 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className={`text-xl font-bold ${s.textPrimary}`}>Deals</h1>
          <p className={`text-sm mt-0.5 ${s.textMuted}`}>{deals.length} total &middot; {openDeals.length} open</p>
        </div>
        {has("deals.edit") && (
          <button onClick={() => { setSelected(null); setDrawerOpen(true); }} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white shadow-lg" style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-accent))" }}>
            <Plus className="w-4 h-4" /> New Deal
          </button>
        )}
      </motion.div>

      {/* Stats */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Pipeline Value", value: `${CURRENCY_SYMBOL}${pipelineValue.toLocaleString()}`, icon: DollarSign, color: "#3b82f6" },
          { label: "Won Revenue", value: `${CURRENCY_SYMBOL}${wonValue.toLocaleString()}`, icon: Trophy, color: "#22c55e" },
          { label: "Open Deals", value: String(openDeals.length), icon: Handshake, color: "#a855f7" },
          { label: "Avg. Probability", value: openDeals.length > 0 ? `${Math.round(openDeals.reduce((s, d) => s + d.probability, 0) / openDeals.length)}%` : "—", icon: TrendingUp, color: "#f59e0b" },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.04 }} className={`${s.cardBg} rounded-2xl border ${s.cardBorder} p-4`}>
              <div className="mb-2" style={{ color: stat.color }}><Icon className="w-4 h-4" /></div>
              <p className={`text-xl font-bold ${s.textPrimary}`}>{stat.value}</p>
              <p className={`text-[11px] ${s.textMuted}`}>{stat.label}</p>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Filters */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.12 }} className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${s.textMuted}`} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search deals..." className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-1 ${s.inputBg} ${s.inputRing}`} />
        </div>
        <select value={filterState} onChange={(e) => setFilterState(e.target.value)} className={`px-4 py-2.5 rounded-xl text-sm border focus:outline-none ${s.inputBg}`}>
          <option value="">All</option><option value="open">Open</option><option value="won">Won</option><option value="lost">Lost</option>
        </select>
      </motion.div>

      {/* Deal list */}
      {filtered.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`text-center py-20 ${s.cardBg} rounded-2xl border ${s.cardBorder}`}>
          <Handshake className={`w-12 h-12 mx-auto mb-4 ${s.textMuted}`} />
          <p className={s.textSecondary}>No deals found</p>
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className={`${s.cardBg} rounded-2xl border ${s.cardBorder} overflow-hidden`}>
          <div className={`divide-y ${s.divider}`}>
            {filtered.map((d, i) => {
              const sc = stateConfig[d.state] ?? stateConfig.open;
              return (
                <motion.div key={d.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.18 + i * 0.03 }} className={`flex items-center gap-4 px-5 py-4 cursor-pointer transition-colors ${s.hoverBg}`} onClick={() => setSelected(d)}>
                  <div className="w-2 h-10 rounded-full flex-shrink-0" style={{ backgroundColor: d.stageColor }} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold ${s.textPrimary}`}>{d.title}</p>
                    <p className={`text-xs mt-0.5 ${s.textMuted}`}>{m.name(d.contactName)} &middot; {d.stageName}</p>
                  </div>
                  <div className="text-right flex-shrink-0 hidden sm:block">
                    <p className={`text-sm font-bold ${s.textPrimary}`}>{m.money(d.value)}</p>
                    <p className={`text-[11px] ${s.textMuted}`}>{d.probability}% likely</p>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${sc.bg} ${sc.text} ring-1 ${sc.ring}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} /> {sc.label}
                  </span>
                  <ChevronRight className={`w-4 h-4 ${s.textMuted} flex-shrink-0`} />
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Detail / Create drawer */}
      <AdminDrawer open={drawerOpen || !!selected} onClose={() => { setDrawerOpen(false); setSelected(null); }} title={selected ? selected.title : "New Deal"}>
        {selected ? (
          <div className="space-y-5">
            <div className={`p-4 rounded-xl ${s.sectionBg} space-y-2`}>
              {[
                { label: "Contact", value: m.name(selected.contactName) },
                { label: "Stage", value: selected.stageName },
                { label: "Value", value: m.money(selected.value), bold: true },
                { label: "Probability", value: `${selected.probability}%` },
                { label: "Expected Close", value: selected.expectedClose || "—" },
              ].map((r) => (
                <div key={r.label} className="flex justify-between">
                  <span className={`text-[10px] font-semibold uppercase tracking-wider ${s.textMuted}`}>{r.label}</span>
                  <span className={`text-sm ${r.bold ? `font-bold ${s.textPrimary}` : s.textSecondary}`}>{r.value}</span>
                </div>
              ))}
            </div>
            {selected.state === "open" && has("deals.close") && (
              <div className="flex gap-2">
                <form action={wonAction} className="flex-1">
                  <input type="hidden" name="dealId" value={selected.id} />
                  <button type="submit" className="w-full py-2.5 rounded-xl text-sm font-medium bg-green-500/10 text-green-600 ring-1 ring-green-500/20 hover:bg-green-500/20 flex items-center justify-center gap-2">
                    <Trophy className="w-4 h-4" /> Mark Won
                  </button>
                </form>
                <form action={lostAction} className="flex-1">
                  <input type="hidden" name="dealId" value={selected.id} />
                  <button type="submit" className="w-full py-2.5 rounded-xl text-sm font-medium bg-red-500/10 text-red-500 ring-1 ring-red-500/20 hover:bg-red-500/20 flex items-center justify-center gap-2">
                    <XCircle className="w-4 h-4" /> Mark Lost
                  </button>
                </form>
              </div>
            )}
          </div>
        ) : (
          <form action={createAction} className="space-y-4">
            <div>
              <label className={`text-[10px] font-semibold uppercase tracking-wider ${s.textLabel} mb-1.5 block`}>Deal Title *</label>
              <input name="title" required className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-1 ${s.inputBg} ${s.inputRing}`} placeholder="e.g. Vehicle Insurance — Adebayo" />
            </div>
            <div>
              <label className={`text-[10px] font-semibold uppercase tracking-wider ${s.textLabel} mb-1.5 block`}>Contact</label>
              <select name="contactId" className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none ${s.inputBg}`}>
                <option value="">None</option>
                {contacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            {defaultPipeline && (
              <>
                <input type="hidden" name="pipelineId" value={defaultPipeline.id} />
                <div>
                  <label className={`text-[10px] font-semibold uppercase tracking-wider ${s.textLabel} mb-1.5 block`}>Stage</label>
                  <select name="stageId" className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none ${s.inputBg}`}>
                    {defaultPipeline.stages.map((st) => <option key={st.id} value={st.id}>{st.name}</option>)}
                  </select>
                </div>
              </>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={`text-[10px] font-semibold uppercase tracking-wider ${s.textLabel} mb-1.5 block`}>Value ({CURRENCY_SYMBOL})</label>
                <input name="value" type="number" step="0.01" min="0" className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-1 ${s.inputBg} ${s.inputRing}`} />
              </div>
              <div>
                <label className={`text-[10px] font-semibold uppercase tracking-wider ${s.textLabel} mb-1.5 block`}>Probability %</label>
                <input name="probability" type="number" min="0" max="100" defaultValue="50" className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-1 ${s.inputBg} ${s.inputRing}`} />
              </div>
            </div>
            <div>
              <label className={`text-[10px] font-semibold uppercase tracking-wider ${s.textLabel} mb-1.5 block`}>Expected Close</label>
              <input name="expectedClose" type="date" className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-1 ${s.inputBg} ${s.inputRing}`} />
            </div>
            {createState && !createState.ok && <p className="text-sm text-red-500">{createState.error}</p>}
            <button type="submit" disabled={createPending} className="w-full py-2.5 rounded-xl text-sm font-medium text-white disabled:opacity-50 shadow-lg" style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-accent))" }}>
              {createPending ? "Creating..." : "Create Deal"}
            </button>
          </form>
        )}
      </AdminDrawer>
    </div>
  );
}
