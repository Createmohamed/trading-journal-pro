"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LineChart } from "lucide-react";
import { NAV_LINKS } from "@/lib/constants";
import { NAV_ICONS } from "@/components/layout/nav-icons";
import { cn } from "@/lib/utils";

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1 px-3">
      {NAV_LINKS.map((link) => {
        const Icon = NAV_ICONS[link.icon];
        const active =
          link.href === "/trades"
            ? pathname === "/trades"
            : pathname === link.href ||
              (link.href !== "/dashboard" && pathname.startsWith(link.href));
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            {Icon && <Icon className="h-4 w-4" />}
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-border bg-card/40 lg:flex lg:flex-col">
      <div className="flex h-16 items-center gap-2 border-b border-border px-6 text-lg font-bold">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <LineChart className="h-5 w-5" />
        </span>
        <span className="leading-tight">
          Trading Journal
          <span className="block text-xs font-normal text-muted-foreground">
            Professional Pro
          </span>
        </span>
      </div>
      <div className="flex-1 overflow-y-auto py-4 scrollbar-thin">
        <SidebarNav />
      </div>
      <div className="border-t border-border p-4 text-xs text-muted-foreground">
        v1.0 · Built for serious traders
      </div>
    </aside>
  );
}
