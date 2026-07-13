"use client";

// Admin topbar — omni design: global search, theme toggle, live-updates
// bell, user menu. Sits sticky above the scrolling main column.

import { useRouter } from "next/navigation";
import { Menu, Moon, Search, Sun, LogOut, ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import AdminLiveUpdates from "@/components/admin/admin-live-updates";
import { useRole } from "@/app/admin/role-context";
import { useAdminTheme } from "@/lib/admin-theme";
import { getAdminLabels } from "@/lib/industry-labels";
import type { SiteConfig } from "@/lib/types";

function roleLabel(role: string | null | undefined): string {
  if (!role) return "Member";
  return role.charAt(0).toUpperCase() + role.slice(1);
}

export default function AdminTopbar({
  config,
  onMenuClick,
}: {
  config: SiteConfig;
  onMenuClick?: () => void;
}) {
  const router = useRouter();
  const { theme, toggle } = useAdminTheme();
  const { role } = useRole();
  const labels = getAdminLabels();
  const dark = theme === "dark";

  const signOut = () => {
    fetch("/api/auth/signout", { method: "POST" }).then(() => {
      window.location.href = "/admin/login";
    });
  };

  return (
    <header className="h-14 border-b border-border bg-background/80 backdrop-blur sticky top-0 z-30 flex items-center gap-3 px-4 shrink-0">
      {/* Mobile menu */}
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden -ml-1"
        onClick={onMenuClick}
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </Button>

      {/* Search */}
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={labels.searchPlaceholder}
          className="pl-9 h-9 bg-muted/50 border-transparent focus-visible:bg-background"
        />
      </div>

      <div className="flex items-center gap-1.5 ml-auto">
        <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle theme">
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
        <AdminLiveUpdates />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 ml-1 rounded-md px-2 py-1.5 hover:bg-muted transition-colors">
              <div className="h-7 w-7 rounded-full bg-gradient-brand grid place-items-center text-[11px] font-semibold text-white">
                {config.businessName.slice(0, 2).toUpperCase()}
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-sm font-medium leading-tight">{config.businessName}</div>
                <div className="text-[10px] text-muted-foreground leading-tight">{roleLabel(role)}</div>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span>Account</span>
              <Badge variant="secondary" className="font-normal">{roleLabel(role)}</Badge>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push("/admin/settings")}>
              Settings
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/admin/team")}>
              Team
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "/"} target="_blank" rel="noreferrer">
                <ExternalLink className="h-4 w-4 mr-2" />
                View Live Site
              </a>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={signOut} className="text-destructive">
              <LogOut className="h-4 w-4 mr-2" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
