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
import { Plus, Search, Contact, ChevronRight, Trash2, Building2, Mail, Phone } from "lucide-react";
import { createContact, updateContact, deleteContact } from "@/app/admin/_actions/crm-contacts";

type ContactRow = {
  id: string; name: string; email: string; phone: string;
  company: string; jobTitle: string; source: string; status: string;
  tags: string[]; lifetimeValue: number; createdAt: string;
};

interface Props { config: SiteConfig; contacts: ContactRow[] }

const statusConfig: Record<string, { label: string; dot: string; text: string; bg: string; ring: string }> = {
  lead:     { label: "Lead",     dot: "bg-blue-400",   text: "text-blue-600",   bg: "bg-blue-500/10",   ring: "ring-blue-500/20" },
  prospect: { label: "Prospect", dot: "bg-amber-400",  text: "text-amber-600",  bg: "bg-amber-500/10",  ring: "ring-amber-500/20" },
  client:   { label: "Client",   dot: "bg-green-400",  text: "text-green-600",  bg: "bg-green-500/10",  ring: "ring-green-500/20" },
  churned:  { label: "Churned",  dot: "bg-gray-400",   text: "text-gray-500",   bg: "bg-gray-500/10",   ring: "ring-gray-500/20" },
};

function StatusPill({ status }: { status: string }) {
  const c = statusConfig[status] ?? statusConfig.lead;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${c.bg} ${c.text} ring-1 ${c.ring}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} /> {c.label}
    </span>
  );
}

function initials(name: string) { return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase(); }

export default function ContactsView({ config, contacts }: Props) {
  return (
    <AdminShell config={config}>
      <ContactsContent contacts={contacts} />
    </AdminShell>
  );
}

function ContactsContent({ contacts }: { contacts: ContactRow[] }) {
  const { has } = useRole();
  const { theme } = useAdminTheme();
  const dark = theme === "dark";
  const s = getAdminStyles(dark);
  const m = useMasked();

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<ContactRow | null>(null);

  const [createState, createAction, createPending] = useActionState(createContact, null);
  const [updateState, updateAction, updatePending] = useActionState(updateContact, null);
  const [deleteState, deleteAction] = useActionState(deleteContact, null);

  const filtered = contacts.filter((c) => {
    if (search && !c.name.toLowerCase().includes(search.toLowerCase()) && !c.email.toLowerCase().includes(search.toLowerCase()) && !c.company.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterStatus && c.status !== filterStatus) return false;
    return true;
  });

  const openCreate = () => { setEditing(null); setDrawerOpen(true); };
  const openEdit = (c: ContactRow) => { setEditing(c); setDrawerOpen(true); };

  return (
    <div className="p-5 sm:p-6 lg:p-8 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className={`text-xl font-bold ${s.textPrimary}`}>Contacts</h1>
          <p className={`text-sm mt-0.5 ${s.textMuted}`}>{contacts.length} total &middot; {contacts.filter((c) => c.status === "lead").length} leads &middot; {contacts.filter((c) => c.status === "client").length} clients</p>
        </div>
        {has("contacts.edit") && (
          <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white shadow-lg" style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-accent))" }}>
            <Plus className="w-4 h-4" /> Add Contact
          </button>
        )}
      </motion.div>

      {/* Stats */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total", value: contacts.length, color: "#3b82f6" },
          { label: "Leads", value: contacts.filter((c) => c.status === "lead").length, color: "#6366f1" },
          { label: "Prospects", value: contacts.filter((c) => c.status === "prospect").length, color: "#f59e0b" },
          { label: "Clients", value: contacts.filter((c) => c.status === "client").length, color: "#22c55e" },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.04 }} className={`${s.cardBg} rounded-2xl border ${s.cardBorder} p-4`}>
            <p className={`text-2xl font-bold ${s.textPrimary}`}>{stat.value}</p>
            <p className={`text-[11px] ${s.textMuted}`}>{stat.label}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Filters */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.12 }} className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${s.textMuted}`} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search contacts..." className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-1 ${s.inputBg} ${s.inputRing}`} />
        </div>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className={`px-4 py-2.5 rounded-xl text-sm border focus:outline-none ${s.inputBg}`}>
          <option value="">All Status</option>
          {Object.entries(statusConfig).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </motion.div>

      {/* List */}
      {filtered.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`text-center py-20 ${s.cardBg} rounded-2xl border ${s.cardBorder}`}>
          <Contact className={`w-12 h-12 mx-auto mb-4 ${s.textMuted}`} />
          <p className={s.textSecondary}>No contacts found</p>
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className={`${s.cardBg} rounded-2xl border ${s.cardBorder} overflow-hidden`}>
          <div className={`divide-y ${s.divider}`}>
            {filtered.map((c, i) => (
              <motion.div key={c.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.18 + i * 0.03 }} className={`flex items-center gap-4 px-5 py-4 cursor-pointer transition-colors ${s.hoverBg}`} onClick={() => openEdit(c)}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0" style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-accent))" }}>
                  {initials(c.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold ${s.textPrimary}`}>{m.name(c.name)}</p>
                  <p className={`text-xs mt-0.5 ${s.textMuted}`}>
                    {c.company && <><Building2 className="w-3 h-3 inline mr-1" />{c.company} &middot; </>}
                    {c.email && <>{m.email(c.email)}</>}
                  </p>
                </div>
                <div className="flex-shrink-0 hidden sm:block text-right">
                  {c.lifetimeValue > 0 && <p className={`text-sm font-bold ${s.textPrimary}`}>{m.money(c.lifetimeValue)}</p>}
                </div>
                <StatusPill status={c.status} />
                <ChevronRight className={`w-4 h-4 ${s.textMuted} flex-shrink-0`} />
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Drawer */}
      <AdminDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title={editing ? "Edit Contact" : "Add Contact"}>
        <form action={editing ? updateAction : createAction} className="space-y-4">
          {editing && <input type="hidden" name="id" value={editing.id} />}
          <div>
            <label className={`text-[10px] font-semibold uppercase tracking-wider ${s.textLabel} mb-1.5 block`}>Full Name *</label>
            <input name="name" defaultValue={editing?.name ?? ""} required className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-1 ${s.inputBg} ${s.inputRing}`} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`text-[10px] font-semibold uppercase tracking-wider ${s.textLabel} mb-1.5 block`}>Email</label>
              <input name="email" type="email" defaultValue={editing?.email ?? ""} className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-1 ${s.inputBg} ${s.inputRing}`} />
            </div>
            <div>
              <label className={`text-[10px] font-semibold uppercase tracking-wider ${s.textLabel} mb-1.5 block`}>Phone</label>
              <input name="phone" defaultValue={editing?.phone ?? ""} className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-1 ${s.inputBg} ${s.inputRing}`} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`text-[10px] font-semibold uppercase tracking-wider ${s.textLabel} mb-1.5 block`}>Company</label>
              <input name="company" defaultValue={editing?.company ?? ""} className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-1 ${s.inputBg} ${s.inputRing}`} />
            </div>
            <div>
              <label className={`text-[10px] font-semibold uppercase tracking-wider ${s.textLabel} mb-1.5 block`}>Job Title</label>
              <input name="jobTitle" defaultValue={editing?.jobTitle ?? ""} className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-1 ${s.inputBg} ${s.inputRing}`} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`text-[10px] font-semibold uppercase tracking-wider ${s.textLabel} mb-1.5 block`}>Source</label>
              <select name="source" defaultValue={editing?.source ?? "manual"} className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none ${s.inputBg}`}>
                <option value="manual">Manual</option><option value="website">Website</option><option value="referral">Referral</option>
                <option value="cold">Cold Outreach</option><option value="social">Social Media</option><option value="import">Import</option>
              </select>
            </div>
            <div>
              <label className={`text-[10px] font-semibold uppercase tracking-wider ${s.textLabel} mb-1.5 block`}>Status</label>
              <select name="status" defaultValue={editing?.status ?? "lead"} className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none ${s.inputBg}`}>
                <option value="lead">Lead</option><option value="prospect">Prospect</option>
                <option value="client">Client</option><option value="churned">Churned</option>
              </select>
            </div>
          </div>
          <div>
            <label className={`text-[10px] font-semibold uppercase tracking-wider ${s.textLabel} mb-1.5 block`}>Notes</label>
            <textarea name="notes" rows={3} defaultValue={editing ? "" : ""} className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-1 resize-none ${s.inputBg} ${s.inputRing}`} />
          </div>

          {(createState && !createState.ok) && <p className="text-sm text-red-500">{createState.error}</p>}
          {(updateState && !updateState.ok) && <p className="text-sm text-red-500">{updateState.error}</p>}

          <div className="flex gap-2 pt-2">
            <button type="submit" disabled={createPending || updatePending} className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white disabled:opacity-50 shadow-lg" style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-accent))" }}>
              {createPending || updatePending ? "Saving..." : editing ? "Update" : "Create Contact"}
            </button>
            {editing && has("contacts.edit") && (
              <form action={deleteAction}>
                <input type="hidden" name="id" value={editing.id} />
                <button type="submit" className="px-4 py-2.5 rounded-xl border border-red-500/20 text-red-500 text-sm hover:bg-red-500/10"><Trash2 className="w-4 h-4" /></button>
              </form>
            )}
          </div>
        </form>
      </AdminDrawer>
    </div>
  );
}
