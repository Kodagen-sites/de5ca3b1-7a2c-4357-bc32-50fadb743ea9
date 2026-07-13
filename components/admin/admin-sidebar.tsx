"use client";

// Admin sidebar — omni design: always-dark rail (bg-sidebar tokens), brand
// block, grouped nav sections, role card footer. Nav sections are built by
// AdminShell (engine-aware + permission-filtered) and passed in, so this
// component is pure presentation.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { useRole } from "@/app/admin/role-context";
import type { SiteConfig } from "@/lib/types";
import { cn } from "@/lib/cn";

export type NavItem = {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge: string | null;
};

export type NavSection = { label: string; items: NavItem[] };

function roleLabel(role: string | null | undefined): string {
  if (!role) return "Member";
  return role.charAt(0).toUpperCase() + role.slice(1);
}

export function SidebarNav({
  sections,
  onNavigate,
}: {
  sections: NavSection[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <nav className="flex-1 overflow-y-auto px-2 py-3">
      {sections.map((section) => (
        <div key={section.label} className="mb-4">
          <div className="px-3 py-2 text-[10px] uppercase tracking-wider text-sidebar-foreground/50">
            {section.label}
          </div>
          {section.items.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1 truncate">{item.label}</span>
                {item.badge && (
                  <span className="rounded-md bg-sidebar-primary/20 px-1.5 py-0.5 text-[10px] font-bold text-sidebar-primary">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

export function SidebarBrand({ config }: { config: SiteConfig }) {
  return (
    <div className="h-14 flex items-center gap-2 px-4 border-b border-sidebar-border shrink-0">
      <div className="h-7 w-7 rounded-md bg-gradient-brand grid place-items-center text-xs font-semibold text-white">
        {config.businessName.charAt(0)}
      </div>
      <div className="min-w-0">
        <span className="block font-semibold text-sm text-sidebar-accent-foreground truncate">
          {config.businessName}
        </span>
        <span className="block text-[10px] uppercase tracking-wider text-sidebar-foreground/50">
          Admin
        </span>
      </div>
    </div>
  );
}

export function SidebarFooter({ config }: { config: SiteConfig }) {
  const { role } = useRole();
  return (
    <div className="border-t border-sidebar-border p-3 shrink-0">
      <a
        href={process.env.NEXT_PUBLIC_SITE_URL ?? "/"}
        target="_blank"
        rel="noreferrer"
        className="mb-1 flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
      >
        <ExternalLink className="h-4 w-4" />
        View Live Site
      </a>
      <div className="flex items-center gap-2.5 rounded-md px-2 py-1.5">
        <div className="h-8 w-8 rounded-full bg-gradient-brand grid place-items-center text-xs font-semibold text-white">
          {config.businessName.slice(0, 2).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-medium text-sidebar-accent-foreground truncate">
            {config.businessName}
          </div>
          <div className="text-[11px] text-sidebar-foreground/60 truncate">{roleLabel(role)}</div>
        </div>
      </div>
    </div>
  );
}

export default function AdminSidebar({
  config,
  sections,
}: {
  config: SiteConfig;
  sections: NavSection[];
}) {
  return (
    <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
      <SidebarBrand config={config} />
      <SidebarNav sections={sections} />
      <SidebarFooter config={config} />
    </aside>
  );
}
