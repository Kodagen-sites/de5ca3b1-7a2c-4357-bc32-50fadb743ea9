"use client";

import AdminShell from "@/components/admin/admin-shell";
import { useAdminTheme } from "@/lib/admin-theme";
import { getAdminStyles } from "@/lib/admin-styles";
import { useMasked } from "@/lib/use-masked";
import { motion } from "framer-motion";
import { SiteConfig } from "@/lib/types";
import { ClipboardList, DollarSign } from "lucide-react";
import { CURRENCY_SYMBOL } from "@/lib/currency";

type DealCard = { id: string; title: string; value: number; probability: number };
type StageCol = { id: string; name: string; color: string; isWon: boolean; isLost: boolean; deals: DealCard[] };
type PipelineRow = { id: string; name: string; stages: StageCol[] };

interface Props { config: SiteConfig; pipelines: PipelineRow[] }

export default function PipelineView({ config, pipelines }: Props) {
  return (
    <AdminShell config={config}>
      <PipelineContent pipelines={pipelines} />
    </AdminShell>
  );
}

function PipelineContent({ pipelines }: { pipelines: PipelineRow[] }) {
  const { theme } = useAdminTheme();
  const dark = theme === "dark";
  const s = getAdminStyles(dark);
  const m = useMasked();

  if (pipelines.length === 0) {
    return (
      <div className="p-5 sm:p-6 lg:p-8">
        <h1 className={`text-xl font-bold mb-4 ${s.textPrimary}`}>Pipeline</h1>
        <div className={`text-center py-20 ${s.cardBg} rounded-2xl border ${s.cardBorder}`}>
          <ClipboardList className={`w-12 h-12 mx-auto mb-4 ${s.textMuted}`} />
          <p className={s.textSecondary}>No pipelines created yet. Seed data to see the Kanban board.</p>
        </div>
      </div>
    );
  }

  const pipeline = pipelines[0];

  return (
    <div className="p-5 sm:p-6 lg:p-8 space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className={`text-xl font-bold ${s.textPrimary}`}>{pipeline.name}</h1>
        <p className={`text-sm mt-0.5 ${s.textMuted}`}>{pipeline.stages.reduce((s, st) => s + st.deals.length, 0)} open deals</p>
      </motion.div>

      {/* Kanban board */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex gap-4 overflow-x-auto pb-4">
        {pipeline.stages.map((stage, si) => {
          const stageValue = stage.deals.reduce((sum, d) => sum + d.value, 0);
          return (
            <div key={stage.id} className={`flex-shrink-0 w-72 ${s.cardBg} rounded-2xl border ${s.cardBorder} flex flex-col`}>
              {/* Stage header */}
              <div className="p-4 border-b" style={{ borderColor: dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.06)" }}>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: stage.color }} />
                  <h3 className={`text-sm font-semibold ${s.textPrimary}`}>{stage.name}</h3>
                  <span className={`ml-auto text-xs font-bold ${s.textMuted}`}>{stage.deals.length}</span>
                </div>
                {stageValue > 0 && (
                  <p className={`text-xs ${s.textMuted}`}>{CURRENCY_SYMBOL}{stageValue.toLocaleString()}</p>
                )}
              </div>

              {/* Deal cards */}
              <div className="p-2 flex-1 space-y-2 min-h-[100px]">
                {stage.deals.map((deal, di) => (
                  <motion.div
                    key={deal.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + si * 0.05 + di * 0.03 }}
                    className={`p-3 rounded-xl ${s.sectionBg} border ${s.cardBorder} cursor-pointer ${s.hoverBg} transition-colors`}
                  >
                    <p className={`text-sm font-medium ${s.textPrimary} truncate`}>{deal.title}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className={`text-xs font-bold ${s.textSecondary}`}>{m.money(deal.value)}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded ${deal.probability >= 70 ? "bg-green-500/10 text-green-600" : deal.probability >= 40 ? "bg-amber-500/10 text-amber-600" : "bg-red-500/10 text-red-500"}`}>
                        {deal.probability}%
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
