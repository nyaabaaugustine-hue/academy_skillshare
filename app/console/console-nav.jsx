"use client";

import {
  BookOpen,
  Bell,
  ExternalLink,
  Flag,
  LayoutDashboard,
  Megaphone,
  Newspaper,
  Trophy,
  Users,
} from "lucide-react";
import { usePathname } from "next/navigation";

import { cn } from "../../lib/cn";

const groups = [
  {
    label: "Console",
    links: [
      { href: "/console", label: "Overview", icon: LayoutDashboard, exact: true },
      { href: "/console/rankings", label: "Rankings", icon: Trophy },
      { href: "/console/courses", label: "Courses", icon: BookOpen },
      { href: "/console/reports", label: "AI reports", icon: Flag },
    ],
  },
  {
    label: "Website content",
    links: [
      { href: "/admin/learners", label: "Learners", icon: Users, legacy: true },
      { href: "/admin/news", label: "News", icon: Newspaper, legacy: true },
      { href: "/admin/announcements", label: "Announcements", icon: Megaphone, legacy: true },
      { href: "/admin/notifications", label: "Notifications", icon: Bell, legacy: true },
    ],
  },
];

export default function ConsoleNav() {
  const pathname = usePathname() ?? "/console";

  return (
    <nav aria-label="Console sections" className="flex flex-col gap-6">
      {groups.map((group) => (
        <div key={group.label} className="flex flex-col gap-1">
          <span className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-sidebar-muted">
            {group.label}
          </span>
          {group.links.map(({ href, label, icon: Icon, exact, legacy }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <a
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-white/10 text-white"
                    : "text-sidebar-foreground/80 hover:bg-white/5 hover:text-white",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span className="flex-1">{label}</span>
                {legacy ? <ExternalLink className="size-3 opacity-50" aria-hidden="true" /> : null}
              </a>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
