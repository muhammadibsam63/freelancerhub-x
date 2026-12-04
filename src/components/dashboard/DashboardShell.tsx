"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faBars, faXmark, faArrowUpRightFromSquare, faBell, faGear,
  faMagnifyingGlass, faRightFromBracket,
} from "@fortawesome/free-solid-svg-icons";
import { scenes } from "@/lib/media";
import { AutoplayVideo } from "@/components/media/AutoplayVideo";
import { cn } from "@/lib/utils";

export type NavItem = { href: string; label: string; icon: IconDefinition };

export function DashboardShell({
  items,
  kind,
  title,
  subtitle,
  children,
  actions,
}: {
  items: NavItem[];
  kind: "freelancer" | "client";
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [me, setMe] = useState<{ name: string; role: string } | null>(null);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => setMe(d.user)).catch(() => {});
    fetch("/api/notifications").then((r) => r.json()).then((d) => setUnread(d.unread || 0)).catch(() => {});
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="px-5 py-5">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[linear-gradient(135deg,#367BFF,#367BFF_55%,#28B8F5)]">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden>
              <path d="M5 5.5 12 12l-7 6.5M19 5.5 12 12l7 6.5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="font-display text-[0.8rem] font-bold">FreelanceHub <span className="text-accent-3">X</span></span>
        </Link>
        <div className="mt-4 rounded-xl border border-border bg-surface-2/60 px-3 py-2">
          <div className="text-[0.6rem] uppercase tracking-[0.14em] text-muted">{kind === "client" ? "Client" : "Freelancer"} workspace</div>
          <div className="mt-0.5 truncate font-ui text-[0.8rem] font-semibold">{me?.name || "Loading…"}</div>
        </div>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4" aria-label="Dashboard">
        {items.map((item) => {
          const active = pathname === item.href || (item.href !== "/dashboard" && item.href !== "/client/dashboard" && pathname.startsWith(`${item.href}/`));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-2.5 rounded-lg px-3 py-2 font-ui text-[0.78rem] transition-colors",
                active ? "bg-accent/12 text-accent" : "text-muted hover:bg-surface-2 hover:text-foreground"
              )}
            >
              <FontAwesomeIcon icon={item.icon} className="h-3 w-3 shrink-0" />
              <span className="truncate">{item.label}</span>
              {active && <span className="ml-auto h-1 w-1 rounded-full bg-accent" />}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border p-3">
        <Link href="/notifications" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[0.78rem] text-muted hover:bg-surface-2 hover:text-foreground">
          <FontAwesomeIcon icon={faBell} className="h-3 w-3" /> Notifications
          {unread > 0 && <span className="ml-auto rounded-full bg-accent px-1.5 text-[0.6rem] text-white">{unread}</span>}
        </Link>
        <Link href={kind === "client" ? "/client/settings" : "/dashboard/settings"} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[0.78rem] text-muted hover:bg-surface-2 hover:text-foreground">
          <FontAwesomeIcon icon={faGear} className="h-3 w-3" /> Settings
        </Link>
        <button
          onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); window.location.href = "/"; }}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[0.78rem] text-muted hover:bg-surface-2 hover:text-foreground"
        >
          <FontAwesomeIcon icon={faRightFromBracket} className="h-3 w-3" /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-68px)] bg-midnight/30">
      <div className="mx-auto flex max-w-[1440px]">
        <aside className="sticky top-[68px] hidden h-[calc(100vh-68px)] w-60 shrink-0 border-r border-border bg-background lg:block">
          {sidebar}
        </aside>

        <div className="min-w-0 flex-1">
          {/* Welcome banner */}
          <div className="relative overflow-hidden border-b border-border">
            <AutoplayVideo
              src={(kind === "client" ? scenes.office : scenes.hero).video}
              poster={(kind === "client" ? scenes.office : scenes.hero).still}
              alt=""
              overlay="none"
            />
            <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(5,6,8,0.92),rgba(5,6,8,0.62))]" />
            <div className="relative flex flex-wrap items-end justify-between gap-4 px-5 py-8 text-white md:px-8">
              <div>
                <div className="font-ui text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-white/50">
                  {kind === "client" ? "Client command center" : "Freelancer workspace"}
                </div>
                <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
                {subtitle && <p className="mt-1.5 max-w-xl text-sm text-white/65">{subtitle}</p>}
              </div>
              <div className="flex items-center gap-2">
                {actions}
                <Link href="/projects" className="btn btn-secondary btn-sm border-white/20 bg-white/10 text-white hover:text-white">
                  <FontAwesomeIcon icon={faMagnifyingGlass} className="h-2.5 w-2.5" /> Browse
                </Link>
                <Link href="/messages" className="btn btn-secondary btn-sm border-white/20 bg-white/10 text-white hover:text-white">
                  Messages <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="h-2.5 w-2.5" />
                </Link>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-b border-border bg-background/60 px-4 py-2 lg:hidden">
            <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-xs">
              <FontAwesomeIcon icon={faBars} className="h-3 w-3" /> Menu
            </button>
            <span className="font-ui text-[0.65rem] uppercase tracking-[0.14em] text-muted">{kind === "client" ? "Client" : "Freelancer"}</span>
          </div>

          <div className="p-4 md:p-6 lg:p-8">{children}</div>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-[95] lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-64 overflow-y-auto border-r border-border bg-background">
            <button onClick={() => setOpen(false)} className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full hover:bg-surface-2" aria-label="Close menu">
              <FontAwesomeIcon icon={faXmark} className="h-3.5 w-3.5" />
            </button>
            {sidebar}
          </div>
        </div>
      )}
    </div>
  );
}
