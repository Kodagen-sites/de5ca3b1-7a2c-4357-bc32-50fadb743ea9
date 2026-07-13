"use client";

// ============================================================
// AdminShell — omni admin design (Linear/Vercel-inspired).
// Always-dark sidebar rail + sticky topbar (search / theme / bell / user
// menu) + scrolling main column. Same contract as the previous shell:
//   <AdminShell config={config} counts={counts}>{page}</AdminShell>
// Engine-aware nav (crm / catalog / bookings / tickets), permission
// filtering via the admin role context, badge counts, mobile drawer.
// Vocabulary comes from lib/industry-labels.ts (site-config adminLabels).
// ============================================================

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, FileText, ImageIcon, MessageSquare,
  Settings, CalendarCheck, Car, X, Users, Plug, Star,
  Receipt, BarChart3, PartyPopper, ShieldCheck,
  ShoppingBag, FolderTree, Package, Warehouse, Newspaper,
  Contact, Handshake, ClipboardList, FileCheck, Activity,
  Ticket, CalendarDays, UserCheck, LifeBuoy, ListTodo, BedDouble,
} from "lucide-react";
import { useRole } from "@/app/admin/role-context";
import { SiteConfig } from "@/lib/types";
import { getIndustryModule, getIndustryLabel } from "@/lib/admin-types";
import { AdminThemeProvider, useAdminTheme } from "@/lib/admin-theme";
import { getAdminLabels } from "@/lib/industry-labels";
import AdminSidebar, {
  SidebarBrand, SidebarNav, SidebarFooter, type NavSection,
} from "@/components/admin/admin-sidebar";
import AdminTopbar from "@/components/admin/admin-topbar";

const industryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  bookings: CalendarCheck,
  rentals: Car,
  appointments: CalendarCheck,
  catalog: Package,
  crm: Handshake,
  tickets: Ticket,
};

interface AdminShellProps {
  config: SiteConfig;
  /** Live counts shown as sidebar badges. Pass real numbers from the page's
   *  server fetch — omitted = no badge. */
  counts?: { bookings?: number; inquiries?: number };
  children: React.ReactNode;
}

function AdminShellInner({ config, counts, children }: AdminShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { theme } = useAdminTheme();
  const industryMod = getIndustryModule(config);
  const labels = getAdminLabels();

  // Role + permissions from DB via the admin layout context
  const { role: userRole, permissions: userPermissions } = useRole();
  const IndustryIcon = industryIcons[industryMod];

  // Radix menus/dialogs portal to <body>, outside AdminThemeProvider's .dark
  // wrapper — mirror the theme class onto <html> so portals get the right
  // tokens. Removed on unmount (login page stays light).
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    return () => root.classList.remove("dark");
  }, [theme]);

  const fmtBadge = (n: number | undefined) => (n && n > 0 ? String(n > 99 ? "99+" : n) : null);
  const bookingsBadge = fmtBadge(counts?.bookings);
  const inquiriesBadge = fmtBadge(counts?.inquiries);

  // Check if the current user has a specific permission
  const perms = userPermissions ?? [];
  const has = (p: string) => {
    // Owner/admin see everything
    if (userRole === "owner" || userRole === "admin" || !userRole) return true;
    return perms.includes(p);
  };

  type PermNavItem = NavSection["items"][number] & { perm?: string };
  const allNavSections: { label: string; items: PermNavItem[] }[] = [
    {
      label: "Overview",
      items: [
        { label: labels.dashboard, href: "/admin", icon: LayoutDashboard, badge: null, perm: "dashboard.view" },
      ],
    },
    {
      label: "Operations",
      items: [
        // Booking-engine industries (hotel bookings / rentals / appointments).
        ...(industryMod === "bookings" || industryMod === "rentals" || industryMod === "appointments" ? [
          { label: getIndustryLabel(industryMod), href: "/admin/bookings", icon: IndustryIcon, badge: bookingsBadge, perm: "bookings.view" },
          ...(industryMod === "bookings" ? [
            { label: labels.rooms, href: "/admin/rooms", icon: BedDouble, badge: null, perm: "rooms.view" },
            { label: labels.events, href: "/admin/events", icon: PartyPopper, badge: null, perm: "events.view" },
            { label: labels.security, href: "/admin/security", icon: ShieldCheck, badge: null, perm: "security.view" },
          ] : []),
          ...(industryMod === "rentals" ? [{ label: labels.fleet, href: "/admin/rooms", icon: Car, badge: null, perm: "rooms.view" }] : []),
          ...(industryMod === "appointments" ? [{ label: labels.services, href: "/admin/services", icon: ListTodo, badge: null, perm: "rooms.view" }] : []),
        ] : []),
        // Catalog-based industries
        ...(industryMod === "catalog" ? [
          { label: labels.products, href: "/admin/products", icon: ShoppingBag, badge: null, perm: "products.view" },
          { label: labels.categories, href: "/admin/categories", icon: FolderTree, badge: null, perm: "categories.view" },
          { label: labels.orders, href: "/admin/orders", icon: Package, badge: bookingsBadge, perm: "orders.view" },
          { label: labels.inventory, href: "/admin/inventory", icon: Warehouse, badge: null, perm: "inventory.view" },
        ] : []),
        // Tickets-based industries
        ...(industryMod === "tickets" ? [
          { label: labels.eventsManage, href: "/admin/events-manage", icon: CalendarDays, badge: null, perm: "events.view" },
          { label: labels.registrations, href: "/admin/registrations", icon: UserCheck, badge: bookingsBadge, perm: "registrations.view" },
          { label: labels.supportTickets, href: "/admin/support-tickets", icon: LifeBuoy, badge: null, perm: "tickets.view" },
          { label: labels.schedules, href: "/admin/schedules", icon: ListTodo, badge: null, perm: "schedules.view" },
        ] : []),
        // CRM-based industries
        ...(industryMod === "crm" ? [
          { label: labels.contacts, href: "/admin/contacts", icon: Contact, badge: null, perm: "contacts.view" },
          { label: labels.deals, href: "/admin/deals", icon: Handshake, badge: bookingsBadge, perm: "deals.view" },
          { label: labels.pipeline, href: "/admin/pipeline", icon: ClipboardList, badge: null, perm: "pipeline.view" },
          { label: labels.activities, href: "/admin/activities", icon: Activity, badge: null, perm: "activities.view" },
          { label: labels.proposals, href: "/admin/proposals", icon: FileCheck, badge: null, perm: "proposals.view" },
        ] : []),
        { label: labels.inquiries, href: "/admin/inquiries", icon: MessageSquare, badge: inquiriesBadge, perm: "inquiries.view" },
      ],
    },
    {
      label: "Finance",
      items: [
        { label: labels.transactions, href: "/admin/transactions", icon: Receipt, badge: null, perm: "transactions.view" },
        { label: labels.reports, href: "/admin/reports", icon: BarChart3, badge: null, perm: "reports.view" },
      ],
    },
    {
      label: "Website",
      items: [
        { label: labels.content, href: "/admin/content", icon: FileText, badge: null, perm: "content.edit" },
        { label: labels.media, href: "/admin/media", icon: ImageIcon, badge: null, perm: "media.upload" },
        { label: labels.testimonials, href: "/admin/testimonials", icon: Star, badge: null, perm: "testimonials.edit" },
        { label: labels.journal, href: "/admin/journal", icon: Newspaper, badge: null, perm: "content.edit" },
        { label: labels.integrations, href: "/admin/integrations", icon: Plug, badge: null, perm: "integrations.edit" },
      ],
    },
    {
      label: "Account",
      items: [
        { label: labels.settings, href: "/admin/settings", icon: Settings, badge: null, perm: "settings.edit" },
        { label: labels.team, href: "/admin/team", icon: Users, badge: null, perm: "team.manage" },
      ],
    },
  ];

  // Filter sidebar based on permissions — hide sections the user can't access
  const navSections: NavSection[] = allNavSections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => !item.perm || has(item.perm)),
    }))
    .filter((section) => section.items.length > 0);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground">
      {/* Desktop sidebar */}
      <AdminSidebar config={config} sections={navSections} />

      {/* Main column */}
      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopbar config={config} onMenuClick={() => setSidebarOpen(true)} />
        <main
          className="flex-1 overflow-y-auto"
          style={{
            "--color-primary": config.theme.primaryColor,
            "--color-secondary": config.theme.secondaryColor,
            "--color-accent": config.theme.accentColor,
            "--font-heading": config.theme.fontHeading,
          } as React.CSSProperties}
        >
          {children}
        </main>
      </div>

      {/* Mobile sidebar drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 z-50 bg-black/50"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="lg:hidden fixed left-0 top-0 bottom-0 z-50 w-64 flex flex-col bg-sidebar text-sidebar-foreground shadow-elevated"
            >
              <div className="relative">
                <SidebarBrand config={config} />
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  aria-label="Close menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <SidebarNav sections={navSections} onNavigate={() => setSidebarOpen(false)} />
              <SidebarFooter config={config} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AdminShell(props: AdminShellProps) {
  return (
    <AdminThemeProvider>
      <AdminShellInner {...props} />
    </AdminThemeProvider>
  );
}

export type { AdminShellProps };
