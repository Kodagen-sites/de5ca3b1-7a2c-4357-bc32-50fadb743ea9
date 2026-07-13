"use client";

import { useState, useActionState } from "react";
import AdminShell from "@/components/admin/admin-shell";
import AdminDrawer from "@/components/admin/admin-drawer";
import { useAdminTheme } from "@/lib/admin-theme";
import { getAdminStyles } from "@/lib/admin-styles";
import { useRole } from "@/app/admin/role-context";
import { motion } from "framer-motion";
import { SiteConfig } from "@/lib/types";
import { Plus, Activity, Phone, Mail, Users, FileText, CheckSquare, Check, Clock, AlertTriangle } from "lucide-react";
import { createActivity, completeActivity } from "@/app/admin/_actions/crm-activities";

type ActivityRow = { id: string; type: string; title: string; description: string; dueAt: string; completedAt: string; createdAt: string };
interface Props { config: SiteConfig; activities: ActivityRow[] }

const typeIcons: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = { call: Phone, email: Mail, meeting: Users, note: FileText, task: CheckSquare };
const typeColors: Record<string, string> = { call: "#22c55e", email: "#3b82f6", meeting: "#a855f7", note: "#6b7280", task: "#f59e0b" };

export default function ActivitiesView({ config, activities }: Props) {
  return (
    <AdminShell config={config}>
      <ActivitiesContent activities={activities} />
    </AdminShell>
  );
}

function ActivitiesContent({ activities }: { activities: ActivityRow[] }) {
  const { has } = useRole();
  const { theme } = useAdminTheme();
  const dark = theme === "dark";
  const s = getAdminStyles(dark);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [createState, createAction, createPending] = useActionState(createActivity, null);
  const [, completeAction] = useActionState(completeActivity, null);

  const pending = activities.filter((a) => !a.completedAt);
  const completed = activities.filter((a) => a.completedAt);
  const overdue = pending.filter((a) => a.dueAt && new Date(a.dueAt) < new Date());

  const fmtDate = (iso: string) => iso ? new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "—";

  return (
    <div className="p-5 sm:p-6 lg:p-8 space-y-6 max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className={`text-xl font-bold ${s.textPrimary}`}>Activities</h1>
          <p className={`text-sm mt-0.5 ${s.textMuted}`}>{pending.length} pending &middot; {overdue.length} overdue</p>
        </div>
        {has("activities.edit") && (
          <button onClick={() => setDrawerOpen(true)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white shadow-lg" style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-accent))" }}>
            <Plus className="w-4 h-4" /> Add Activity
          </button>
        )}
      </motion.div>

      {/* Stats */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="grid grid-cols-3 gap-3">
        {[
          { label: "Pending", value: pending.length, color: "#3b82f6" },
          { label: "Overdue", value: overdue.length, color: "#ef4444" },
          { label: "Completed", value: completed.length, color: "#22c55e" },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.04 }} className={`${s.cardBg} rounded-2xl border ${s.cardBorder} p-4`}>
            <p className={`text-2xl font-bold ${s.textPrimary}`}>{stat.value}</p>
            <p className={`text-[11px] ${s.textMuted}`}>{stat.label}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Pending activities */}
      {pending.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} className={`${s.cardBg} rounded-2xl border ${s.cardBorder} overflow-hidden`}>
          <div className={`px-5 py-3 border-b ${s.borderLight}`}>
            <h2 className={`text-sm font-semibold ${s.textPrimary}`}>Pending</h2>
          </div>
          <div className={`divide-y ${s.divider}`}>
            {pending.map((a, i) => {
              const Icon = typeIcons[a.type] ?? Activity;
              const isOverdue = a.dueAt && new Date(a.dueAt) < new Date();
              return (
                <motion.div key={a.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.03 }} className={`flex items-center gap-4 px-5 py-3.5 ${s.hoverBg}`}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${typeColors[a.type] ?? "#6b7280"}15` }}>
                    <Icon className="w-4 h-4" style={{ color: typeColors[a.type] ?? "#6b7280" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${s.textPrimary}`}>{a.title}</p>
                    <p className={`text-xs ${isOverdue ? "text-red-500 font-medium" : s.textMuted}`}>
                      {isOverdue && <AlertTriangle className="w-3 h-3 inline mr-1" />}
                      {a.dueAt ? `Due ${fmtDate(a.dueAt)}` : `Created ${fmtDate(a.createdAt)}`}
                    </p>
                  </div>
                  {has("activities.edit") && (
                    <form action={completeAction}>
                      <input type="hidden" name="id" value={a.id} />
                      <button type="submit" className="p-2 rounded-lg text-green-500 hover:bg-green-500/10 transition-colors">
                        <Check className="w-4 h-4" />
                      </button>
                    </form>
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Drawer */}
      <AdminDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Add Activity">
        <form action={createAction} className="space-y-4">
          <div>
            <label className={`text-[10px] font-semibold uppercase tracking-wider ${s.textLabel} mb-1.5 block`}>Type</label>
            <select name="type" className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none ${s.inputBg}`}>
              <option value="task">Task</option><option value="call">Call</option><option value="email">Email</option>
              <option value="meeting">Meeting</option><option value="note">Note</option>
            </select>
          </div>
          <div>
            <label className={`text-[10px] font-semibold uppercase tracking-wider ${s.textLabel} mb-1.5 block`}>Title *</label>
            <input name="title" required className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-1 ${s.inputBg} ${s.inputRing}`} placeholder="e.g. Follow up on policy renewal" />
          </div>
          <div>
            <label className={`text-[10px] font-semibold uppercase tracking-wider ${s.textLabel} mb-1.5 block`}>Description</label>
            <textarea name="description" rows={3} className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-1 resize-none ${s.inputBg} ${s.inputRing}`} />
          </div>
          <div>
            <label className={`text-[10px] font-semibold uppercase tracking-wider ${s.textLabel} mb-1.5 block`}>Due Date</label>
            <input name="dueAt" type="datetime-local" className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-1 ${s.inputBg} ${s.inputRing}`} />
          </div>
          {createState && !createState.ok && <p className="text-sm text-red-500">{createState.error}</p>}
          <button type="submit" disabled={createPending} className="w-full py-2.5 rounded-xl text-sm font-medium text-white disabled:opacity-50 shadow-lg" style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-accent))" }}>
            {createPending ? "Creating..." : "Create Activity"}
          </button>
        </form>
      </AdminDrawer>
    </div>
  );
}
