"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRightFromBracket, faArrowUpRightFromSquare, faBars, faBell, faBriefcase,
  faChartLine, faChevronDown, faChevronRight, faClockRotateLeft, faComments, faCog,
  faEllipsis, faFingerprint, faGaugeHigh, faGraduationCap, faHandshake, faHeadset,
  faImages, faLayerGroup, faMagnifyingGlass, faMicrophone, faMoon, faNewspaper,
  faScaleBalanced, faShieldHalved, faStar, faSun, faUserShield, faUsers, faWallet,
  faFileLines, faXmark, faCircleCheck, faCircleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";

type NavItem = { href: string; label: string; icon: IconDefinition; badge?: keyof Badges };
type Badges = { pendingProjects: number; pendingVerifications: number; openDisputes: number; openTickets: number; pendingWithdrawals: number };

const NAV: { group: string; items: NavItem[] }[] = [
  {
    group: "Overview",
    items: [
      { href: "/admin", label: "Mission Control", icon: faGaugeHigh },
      { href: "/admin/analytics", label: "Analytics", icon: faChartLine },
    ],
  },
  {
    group: "Marketplace",
    items: [
      { href: "/admin/users", label: "Users", icon: faUsers },
      { href: "/admin/projects", label: "Projects", icon: faBriefcase, badge: "pendingProjects" },
      { href: "/admin/proposals", label: "Proposals", icon: faFileLines },
      { href: "/admin/contracts", label: "Contracts", icon: faHandshake },
    ],
  },
  {
    group: "Evidence",
    items: [
      { href: "/admin/assessments", label: "Assessments", icon: faGraduationCap },
      { href: "/admin/interviews", label: "Interviews", icon: faMicrophone },
      { href: "/admin/verifications", label: "Verifications", icon: faFingerprint, badge: "pendingVerifications" },
      { href: "/admin/portfolios", label: "Portfolio Reviews", icon: faLayerGroup },
    ],
  },
  {
    group: "Trust & Safety",
    items: [
      { href: "/admin/payments", label: "Payments", icon: faWallet, badge: "pendingWithdrawals" },
      { href: "/admin/disputes", label: "Disputes", icon: faScaleBalanced, badge: "openDisputes" },
      { href: "/admin/reviews", label: "Reviews", icon: faStar },
    ],
  },
  {
    group: "Community",
    items: [
      { href: "/admin/community", label: "Community Posts", icon: faComments },
      { href: "/admin/support", label: "Support Tickets", icon: faHeadset, badge: "openTickets" },
    ],
  },
  {
    group: "Management",
    items: [
      { href: "/admin/cms", label: "CMS", icon: faNewspaper },
      { href: "/admin/media", label: "Media Library", icon: faImages },
      { href: "/admin/settings", label: "Platform Settings", icon: faCog },
    ],
  },
  {
    group: "System",
    items: [
      { href: "/admin/activity", label: "Admin Activity", icon: faClockRotateLeft },
      { href: "/admin/admins", label: "Admin Users", icon: faUserShield },
      { href: "/admin/security", label: "Security", icon: faShieldHalved },
    ],
  },
];

const SECTION_LABEL: Record<string, string> = {
  admin: "Mission Control",
  analytics: "Analytics",
  users: "Users",
  projects: "Projects",
  proposals: "Proposals",
  contracts: "Contracts",
  assessments: "Assessments",
  interviews: "Interviews",
  verifications: "Verifications",
  portfolios: "Portfolio Reviews",
  payments: "Payments",
  disputes: "Disputes",
  reviews: "Reviews",
  community: "Community",
  support: "Support",
  cms: "CMS",
  media: "Media Library",
  settings: "Settings",
  activity: "Admin Activity",
  admins: "Admin Users",
  security: "Security",
};

const ALL_PAGES = NAV.flatMap((g) => g.items.map((i) => ({ ...i, group: g.group })));

export function AdminShell({
  user,
  children,
}: {
  user: { name: string; email: string; role: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "/admin";
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [badges, setBadges] = useState<Badges>({ pendingProjects: 0, pendingVerifications: 0, openDisputes: 0, openTickets: 0, pendingWithdrawals: 0 });
  const [pending, setPending] = useState<{ label: string; count: number; href: string }[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("fh-admin-ui");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (typeof parsed.collapsed === "boolean") setCollapsed(parsed.collapsed);
      }
    } catch {
      /* preference storage is optional */
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem("fh-admin-ui", JSON.stringify({ collapsed }));
    } catch {
      /* ignore */
    }
  }, [collapsed]);

  const loadBadges = useCallback(() => {
    fetch("/api/admin/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d?.stats) return;
        const s = d.stats;
        setBadges({
          pendingProjects: s.pendingProjects || 0,
          pendingVerifications: s.pendingVerifications || 0,
          openDisputes: s.openDisputes || 0,
          openTickets: s.openTickets || 0,
          pendingWithdrawals: s.pendingWithdrawals || 0,
        });
        setPending(d.pending || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadBadges();
    const id = window.setInterval(loadBadges, 60_000);
    return () => window.clearInterval(id);
  }, [loadBadges, pathname]);

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  const totalPending = pending.reduce((sum, p) => sum + p.count, 0);

  const segment = pathname.replace(/^\/admin\/?/, "").split("/")[0];
  const currentLabel = SECTION_LABEL[segment] || "Mission Control";
  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="admin-ui">
      <div className="flex min-h-screen">
        {mobileOpen && (
          <div
            className="fixed inset-0 z-30 bg-[rgba(16,24,40,0.4)] backdrop-blur-[2px] lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
        )}

        <aside className="a-sidebar hidden lg:flex flex-col" data-collapsed={collapsed} data-open={mobileOpen}>
          <SidebarInner
            collapsed={collapsed}
            pathname={pathname}
            badges={badges}
            isActive={isActive}
            onToggle={() => setCollapsed((v) => !v)}
            onNavigate={() => setMobileOpen(false)}
          />
        </aside>

        {/* Mobile drawer reuses the same sidebar markup. */}
        <aside className="a-sidebar flex flex-col lg:hidden" data-collapsed={false} data-open={mobileOpen} aria-hidden={!mobileOpen}>
          <SidebarInner
            collapsed={false}
            pathname={pathname}
            badges={badges}
            isActive={isActive}
            onToggle={() => setMobileOpen(false)}
            onNavigate={() => setMobileOpen(false)}
          />
        </aside>

        <div className="min-w-0 flex-1">
          <header className="a-topbar">
            <button className="a-icon-btn lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
              <FontAwesomeIcon icon={faBars} />
            </button>

            <nav className="a-crumb hidden sm:flex" aria-label="Breadcrumb">
              <Link href="/admin">Admin</Link>
              <FontAwesomeIcon icon={faChevronRight} className="text-[0.5rem] opacity-60" />
              {segment ? (
                <>
                  <span className="hidden md:inline">{currentLabel}</span>
                  <FontAwesomeIcon icon={faChevronRight} className="hidden text-[0.5rem] opacity-60 md:inline" />
                  <span className="a-crumb-current">{currentLabel}</span>
                </>
              ) : (
                <span className="a-crumb-current">Mission Control</span>
              )}
            </nav>

            <div className="ml-auto flex items-center gap-1">
              <button
                className="a-btn a-btn-ghost a-btn-sm hidden md:inline-flex"
                onClick={() => setPaletteOpen(true)}
                aria-label="Open command palette"
              >
                <FontAwesomeIcon icon={faMagnifyingGlass} className="text-[0.7rem]" />
                <span className="text-[var(--a-muted)]">Search…</span>
                <span className="a-kbd">⌘K</span>
              </button>
              <button className="a-icon-btn md:hidden" onClick={() => setPaletteOpen(true)} aria-label="Search">
                <FontAwesomeIcon icon={faMagnifyingGlass} />
              </button>

              <div className="relative">
                <button
                  className="a-icon-btn"
                  onClick={() => {
                    setNotifOpen((v) => !v);
                    setProfileOpen(false);
                  }}
                  aria-label="Notifications"
                  aria-expanded={notifOpen}
                >
                  <FontAwesomeIcon icon={faBell} />
                  {totalPending > 0 && (
                    <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[var(--a-red)]" />
                  )}
                </button>
                {notifOpen && (
                  <div className="a-card a-rise absolute right-0 top-11 z-50 w-80 overflow-hidden p-0">
                    <div className="flex items-center justify-between border-b border-[var(--a-line)] px-4 py-2.5">
                      <span className="a-section-title text-[0.85rem]">Needs attention</span>
                      <span className="a-badge a-badge-blue">{totalPending}</span>
                    </div>
                    <ul className="max-h-80 overflow-y-auto">
                      {pending.map((p) => (
                        <li key={p.href}>
                          <Link
                            href={p.href}
                            className="flex items-center justify-between gap-3 px-4 py-2.5 text-[0.8rem] hover:bg-[var(--a-surface-2)]"
                          >
                            <span className="text-[var(--a-muted)]">{p.label}</span>
                            <span className={p.count > 0 ? "a-badge a-badge-amber" : "a-badge"}>{p.count}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href="/admin/activity"
                      className="block border-t border-[var(--a-line)] px-4 py-2.5 text-center text-[0.76rem] font-semibold text-[var(--a-blue)]"
                    >
                      Open audit log
                    </Link>
                  </div>
                )}
              </div>


              <Link href="/" className="a-icon-btn hidden sm:grid" aria-label="View public site" title="View public site">
                <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
              </Link>

              <div className="relative">
                <button
                  className="flex items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-[var(--a-surface-3)]"
                  onClick={() => {
                    setProfileOpen((v) => !v);
                    setNotifOpen(false);
                  }}
                  aria-label="Admin profile"
                  aria-expanded={profileOpen}
                >
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-[var(--a-grad)] text-[0.7rem] font-bold text-white">
                    {user.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="hidden text-left md:block">
                    <span className="block text-[0.74rem] font-semibold leading-tight">{user.name}</span>
                    <span className="block text-[0.62rem] capitalize text-[var(--a-faint)]">{user.role.replace("_", " ")}</span>
                  </span>
                  <FontAwesomeIcon icon={faChevronDown} className="hidden text-[0.55rem] text-[var(--a-faint)] md:block" />
                </button>
                {profileOpen && (
                  <div className="a-card a-rise absolute right-0 top-11 z-50 w-64 overflow-hidden p-0">
                    <div className="border-b border-[var(--a-line)] px-4 py-3">
                      <div className="text-[0.8rem] font-semibold">{user.name}</div>
                      <div className="truncate text-[0.72rem] text-[var(--a-muted)]">{user.email}</div>
                      <span className="a-badge a-badge-violet mt-2">{user.role.replace("_", " ")}</span>
                    </div>
                    <Link href="/admin/settings" className="flex items-center gap-2 px-4 py-2.5 text-[0.8rem] hover:bg-[var(--a-surface-2)]">
                      <FontAwesomeIcon icon={faCog} className="w-3 text-[var(--a-faint)]" /> Platform settings
                    </Link>
                    <Link href="/admin/security" className="flex items-center gap-2 px-4 py-2.5 text-[0.8rem] hover:bg-[var(--a-surface-2)]">
                      <FontAwesomeIcon icon={faShieldHalved} className="w-3 text-[var(--a-faint)]" /> Security
                    </Link>
                    <Link href="/" className="flex items-center gap-2 px-4 py-2.5 text-[0.8rem] hover:bg-[var(--a-surface-2)]">
                      <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="w-3 text-[var(--a-faint)]" /> Public site
                    </Link>
                    <button
                      onClick={async () => {
                        await fetch("/api/auth/logout", { method: "POST" });
                        window.location.href = "/admin/login";
                      }}
                      className="flex w-full items-center gap-2 border-t border-[var(--a-line)] px-4 py-2.5 text-left text-[0.8rem] text-[var(--a-red)] hover:bg-[var(--a-surface-2)]"
                    >
                      <FontAwesomeIcon icon={faArrowRightFromBracket} className="w-3" /> Sign out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1440px] px-4 py-6 md:px-6 lg:px-8">{children}</main>
        </div>
      </div>

      {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} onNavigate={(href) => router.push(href)} />}
    </div>
  );
}

function SidebarInner({
  collapsed,
  pathname,
  badges,
  isActive,
  onToggle,
  onNavigate,
}: {
  collapsed: boolean;
  pathname: string;
  badges: Badges;
  isActive: (href: string) => boolean;
  onToggle: () => void;
  onNavigate: () => void;
}) {
  return (
    <>
      <div className="a-brand">
        <span className="a-brand-mark">
          <FontAwesomeIcon icon={faLayerGroup} className="text-[0.85rem]" />
        </span>
        {!collapsed && (
          <span className="min-w-0">
            <span className="a-brand-name block">
              FreelanceHub <span className="text-[var(--a-violet)]">X</span>
            </span>
            <span className="a-brand-tag">Mission control</span>
          </span>
        )}
        <button
          className="a-icon-btn ml-auto hidden lg:grid"
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand" : "Collapse"}
        >
          <FontAwesomeIcon icon={collapsed ? faEllipsis : faBars} className="text-[0.75rem]" />
        </button>
      </div>

      <nav className="a-nav" aria-label="Admin navigation">
        {NAV.map((group) => (
          <div key={group.group} className="a-nav-group">
            <div className="a-nav-label">{group.group}</div>
            {group.items.map((item) => {
              const active = isActive(item.href);
              const count = item.badge ? badges[item.badge] : 0;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className="a-nav-item"
                  data-active={active}
                  aria-current={active ? "page" : undefined}
                >
                  <FontAwesomeIcon icon={item.icon} />
                  <span className="a-nav-text">{item.label}</span>
                  {count > 0 && (
                    <span className={cnBadge(item.badge)}>{count > 99 ? "99+" : count}</span>
                  )}
                  {collapsed && <span className="a-nav-tip">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="a-sidebar-foot">
        <Link href="/" className="a-nav-item" title="View public site">
          <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
          <span className="a-nav-text">Public site</span>
        </Link>
        <Link href="/admin/analytics" className="a-nav-item" title="Analytics">
          <FontAwesomeIcon icon={faChartLine} />
          <span className="a-nav-text">Analytics</span>
        </Link>
      </div>
      {pathname === "/admin/login" ? null : null}
    </>
  );
}

function cnBadge(badge?: keyof Badges) {
  return badge === "openDisputes" ? "a-nav-badge a-nav-badge-red" : "a-nav-badge";
}

const PALETTE_QUICK = ALL_PAGES.slice(0, 8);

function CommandPalette({ onClose, onNavigate }: { onClose: () => void; onNavigate: (href: string) => void }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<{ id: string; kind: string; label: string; detail: string; href: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (q.trim().length < 2) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    const id = window.setTimeout(() => {
      setLoading(true);
      fetch(`/api/admin/search?q=${encodeURIComponent(q.trim())}`, { signal: controller.signal })
        .then((r) => (r.ok ? r.json() : { results: [] }))
        .then((d) => setResults(d.results || []))
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 220);
    return () => {
      controller.abort();
      window.clearTimeout(id);
    };
  }, [q]);

  const pages = useMemo(
    () => ALL_PAGES.filter((p) => p.label.toLowerCase().includes(q.toLowerCase())).slice(0, 5),
    [q]
  );

  return (
    <div className="a-palette-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Command palette">
      <div className="a-palette" onClick={(e) => e.stopPropagation()}>
        <input
          ref={inputRef}
          className="a-palette-input"
          placeholder="Search users, projects, proposals or jump to a page…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="a-palette-list">
          {q.trim().length < 2 ? (
            <>
              <div className="a-eyebrow px-2 pb-1 pt-2">Jump to</div>
              {PALETTE_QUICK.map((p) => (
                <button key={p.href} className="a-palette-item" onClick={() => onNavigate(p.href)}>
                  <FontAwesomeIcon icon={p.icon} className="w-3 text-[var(--a-faint)]" />
                  {p.label}
                  <span className="a-palette-hint">{p.group}</span>
                </button>
              ))}
            </>
          ) : (
            <>
              {loading && <div className="px-3 py-2 text-[0.78rem] text-[var(--a-faint)]">Searching…</div>}
              {pages.map((p) => (
                <button key={p.href} className="a-palette-item" onClick={() => onNavigate(p.href)}>
                  <FontAwesomeIcon icon={p.icon} className="w-3 text-[var(--a-faint)]" />
                  {p.label}
                  <span className="a-palette-hint">Page</span>
                </button>
              ))}
              {results.map((r) => (
                <button key={r.id} className="a-palette-item" onClick={() => onNavigate(r.href)}>
                  <FontAwesomeIcon icon={faMagnifyingGlass} className="w-3 text-[var(--a-faint)]" />
                  <span className="min-w-0">
                    <span className="block truncate">{r.label}</span>
                    <span className="block truncate text-[0.7rem] text-[var(--a-faint)]">{r.detail}</span>
                  </span>
                  <span className="a-palette-hint">{r.kind}</span>
                </button>
              ))}
              {!loading && pages.length === 0 && results.length === 0 && (
                <div className="flex items-center gap-2 px-3 py-4 text-[0.8rem] text-[var(--a-muted)]">
                  <FontAwesomeIcon icon={faCircleExclamation} className="text-[var(--a-amber)]" />
                  No matching records.
                </div>
              )}
            </>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-[var(--a-line)] px-3 py-2 text-[0.68rem] text-[var(--a-faint)]">
          <span className="flex items-center gap-1.5">
            <FontAwesomeIcon icon={faCircleCheck} className="text-[var(--a-green)]" /> Live database results
          </span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}
