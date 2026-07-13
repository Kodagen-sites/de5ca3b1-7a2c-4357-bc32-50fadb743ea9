"use client";

import AdminShell from "@/components/admin/admin-shell";
import { useAdminTheme } from "@/lib/admin-theme";
import { getAdminStyles } from "@/lib/admin-styles";
import { useMasked } from "@/lib/use-masked";
import { motion } from "framer-motion";
import { SiteConfig } from "@/lib/types";
import { FileCheck, ChevronRight } from "lucide-react";

type ProposalRow = { id: string; reference: string; title: string; contactName: string; total: number; status: string; validUntil: string; createdAt: string };
interface Props { config: SiteConfig; proposals: ProposalRow[] }

const statusConfig: Record<string, { label: string; dot: string; text: string; bg: string; ring: string }> = {
  draft:    { label: "Draft",    dot: "bg-gray-400",   text: "text-gray-500",   bg: "bg-gray-500/10",   ring: "ring-gray-500/20" },
  sent:     { label: "Sent",     dot: "bg-blue-400",   text: "text-blue-600",   bg: "bg-blue-500/10",   ring: "ring-blue-500/20" },
  viewed:   { label: "Viewed",   dot: "bg-amber-400",  text: "text-amber-600",  bg: "bg-amber-500/10",  ring: "ring-amber-500/20" },
  accepted: { label: "Accepted", dot: "bg-green-400",  text: "text-green-600",  bg: "bg-green-500/10",  ring: "ring-green-500/20" },
  rejected: { label: "Rejected", dot: "bg-red-400",    text: "text-red-600",    bg: "bg-red-500/10",    ring: "ring-red-500/20" },
  expired:  { label: "Expired",  dot: "bg-orange-400", text: "text-orange-600", bg: "bg-orange-500/10", ring: "ring-orange-500/20" },
};

export default function ProposalsView({ config, proposals }: Props) {
  return (
    <AdminShell config={config}>
      <ProposalsContent proposals={proposals} />
    </AdminShell>
  );
}

function ProposalsContent({ proposals }: { proposals: ProposalRow[] }) {
  const { theme } = useAdminTheme();
  const dark = theme === "dark";
  const s = getAdminStyles(dark);
  const m = useMasked();

  const fmtDate = (iso: string) => iso ? new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" }) : "—";

  return (
    <div className="p-5 sm:p-6 lg:p-8 space-y-6 max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className={`text-xl font-bold ${s.textPrimary}`}>Proposals</h1>
        <p className={`text-sm mt-0.5 ${s.textMuted}`}>{proposals.length} total &middot; {proposals.filter((p) => p.status === "accepted").length} accepted</p>
      </motion.div>

      {proposals.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`text-center py-20 ${s.cardBg} rounded-2xl border ${s.cardBorder}`}>
          <FileCheck className={`w-12 h-12 mx-auto mb-4 ${s.textMuted}`} />
          <p className={s.textSecondary}>No proposals yet</p>
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className={`${s.cardBg} rounded-2xl border ${s.cardBorder} overflow-hidden`}>
          <div className={`divide-y ${s.divider}`}>
            {proposals.map((p, i) => {
              const sc = statusConfig[p.status] ?? statusConfig.draft;
              return (
                <motion.div key={p.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + i * 0.03 }} className={`flex items-center gap-4 px-5 py-4 ${s.hoverBg} transition-colors`}>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-mono font-bold ${s.textPrimary}`}>{p.reference}</span>
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${sc.bg} ${sc.text} ring-1 ${sc.ring}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} /> {sc.label}
                      </span>
                    </div>
                    <p className={`text-xs mt-0.5 ${s.textMuted}`}>{p.title} &middot; {m.name(p.contactName)} &middot; {fmtDate(p.createdAt)}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className={`text-sm font-bold ${s.textPrimary}`}>{m.money(p.total)}</p>
                  </div>
                  <ChevronRight className={`w-4 h-4 ${s.textMuted} flex-shrink-0`} />
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
