"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faChevronDown, faArrowRight, faBars, faXmark, faMagnifyingGlass,
  faBell, faCompass, faUsers, faGraduationCap, faMicrophone,
  faCode, faPalette, faMobileScreen, faLayerGroup, faPenRuler, faBullhorn,
  faBookOpen, faShieldHalved, faCircleQuestion, faStar, faGlobe,
  faUserShield, faArrowUpRightFromSquare, faBriefcase,
} from "@fortawesome/free-solid-svg-icons";
import { cn } from "@/lib/utils";

type User = { id: string; name: string; email: string; role: string } | null;

type MenuLink = { href: string; label: string; desc?: string; icon?: IconDefinition };
type MenuGroup = { label: string; href: string; icon: IconDefinition; columns: { title: string; links: MenuLink[] }[]; feature?: { title: string; body: string; href: string; cta: string } };

const MENUS: MenuGroup[] = [
  {
    label: "Explore Projects",
    href: "/projects",
    icon: faCompass,
    columns: [
      {
        title: "Browse",
        links: [
          { href: "/projects", label: "All Projects", desc: "Every approved brief", icon: faLayerGroup },
          { href: "/projects?category=Web+Development", label: "Web Development", icon: faCode },
          { href: "/projects?category=UI%2FUX+Design", label: "UI/UX Design", icon: faPalette },
          { href: "/projects?category=Mobile+Development", label: "Mobile Development", icon: faMobileScreen },
        ],
      },
      {
        title: "Specialisms",
        links: [
          { href: "/projects?category=Blockchain+%26+Web3", label: "Blockchain & Web3", icon: faLayerGroup },
          { href: "/projects?category=Marketing", label: "Marketing", icon: faBullhorn },
          { href: "/projects?category=Writing", label: "Writing & Content", icon: faPenRuler },
          { href: "/projects?category=AI", label: "AI & Data", icon: faCode },
        ],
      },
    ],
    feature: { title: "Project Matchmaking", body: "Recommendations scored against your verified skills, portfolio evidence and availability.", href: "/dashboard/projects", cta: "See your matches" },
  },
  {
    label: "Discover Talent",
    href: "/talent",
    icon: faUsers,
    columns: [
      {
        title: "Find people",
        links: [
          { href: "/talent", label: "All Talent", desc: "Search the directory", icon: faUsers },
          { href: "/talent?verified=1", label: "Verified Talent", icon: faShieldHalved },
          { href: "/talent?sort=score", label: "Top Skill Scores", icon: faStar },
          { href: "/talent?availability=available", label: "Available Now", icon: faGlobe },
        ],
      },
      {
        title: "Evidence",
        links: [
          { href: "/skill-passport", label: "Skill Passport", desc: "Public proof of skill", icon: faBookOpen },
          { href: "/talent?portfolio=1", label: "Portfolio Showcase", icon: faLayerGroup },
          { href: "/assessments", label: "Assessment Standards", icon: faGraduationCap },
          { href: "/how-it-works", label: "How Evaluation Works", icon: faCircleQuestion },
        ],
      },
    ],
    feature: { title: "Hire on evidence", body: "Compare assessment scores, reviewed portfolios and completed contracts side by side.", href: "/talent", cta: "Compare talent" },
  },
  {
    label: "Assessments",
    href: "/assessments",
    icon: faGraduationCap,
    columns: [
      {
        title: "Prove your skills",
        links: [
          { href: "/assessments", label: "Assessment Center", desc: "Timed, graded challenges", icon: faGraduationCap },
          { href: "/assessments?category=JavaScript", label: "JavaScript", icon: faCode },
          { href: "/assessments?category=React", label: "React", icon: faCode },
          { href: "/assessments?category=Design", label: "Product Design", icon: faPalette },
        ],
      },
      {
        title: "Results",
        links: [
          { href: "/dashboard/assessments", label: "My Attempts", icon: faLayerGroup },
          { href: "/skill-passport", label: "Skill Passport", icon: faBookOpen },
          { href: "/ai-interview", label: "AI Interview", icon: faMicrophone },
          { href: "/academy", label: "Preparation Guides", icon: faBookOpen },
        ],
      },
    ],
    feature: { title: "Seven Signals of Trust", body: "Assessment evidence, reviewed portfolios, structured interviews and delivery history — together.", href: "/how-it-works", cta: "Read the standard" },
  },
  {
    label: "Resources",
    href: "/how-it-works",
    icon: faBookOpen,
    columns: [
      {
        title: "Platform",
        links: [
          { href: "/how-it-works", label: "How It Works", icon: faCircleQuestion },
          { href: "/resources", label: "Resource Library", desc: "Playbooks and guides", icon: faBookOpen },
          { href: "/about", label: "About FreelanceHub", icon: faGlobe },
          { href: "/trust", label: "Trust & Safety", icon: faShieldHalved },
          { href: "/support", label: "Help Center", icon: faCircleQuestion },
        ],
      },
      {
        title: "Community",
        links: [
          { href: "/community", label: "Community Hub", icon: faUsers },
          { href: "/academy", label: "FreelanceHub Academy", icon: faBookOpen },
          { href: "/academy#assessment-prep", label: "Assessment Prep", icon: faGraduationCap },
          { href: "/trust#verification", label: "Verification Center", icon: faUserShield },
        ],
      },
    ],
    feature: { title: "Build in public", body: "Share case studies, ask for critique and grow with working professionals.", href: "/community", cta: "Join the hub" },
  },
];

function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-[linear-gradient(135deg,#367BFF,#367BFF_55%,#28B8F5)] shadow-[0_10px_24px_-10px_rgba(54,123,255,0.9)]">
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" width="18" height="18" fill="none" aria-hidden>
          <path d="M5 5.5 12 12l-7 6.5M19 5.5 12 12l7 6.5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-cyan" />
      </span>
      <span className="font-display text-[1.02rem] font-bold leading-none tracking-tight">
        FreelanceHub <span className="text-accent-3">X</span>
      </span>
    </span>
  );
}

export function Navbar() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  const router = useRouter();
  const [user, setUser] = useState<User>(null);
  const [unread, setUnread] = useState(0);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => setUser(d.user)).catch(() => {});
    fetch("/api/notifications").then((r) => r.json()).then((d) => setUnread(d.unread || 0)).catch(() => {});
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((s) => !s);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen || searchOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen, searchOpen]);

  const dashboardHref = useMemo(() => {
    if (!user) return "/login";
    if (user.role.includes("admin")) return "/admin";
    if (user.role === "client") return "/client/dashboard";
    return "/dashboard";
  }, [user]);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    router.push(q ? `/projects?q=${encodeURIComponent(q)}` : "/projects");
  }

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 transition-all duration-500",
          scrolled
            ? "border-b border-border bg-background/75 backdrop-blur-xl shadow-[0_18px_50px_-30px_rgba(0,0,0,0.9)]"
            : "border-b border-transparent bg-background/20 backdrop-blur-md"
        )}
        onMouseLeave={() => setOpenMenu(null)}
      >
        <div className="shell flex h-[68px] items-center justify-between gap-4">
          <Link href="/" aria-label="FreelanceHub X home" className="shrink-0">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {MENUS.map((menu) => {
              const active = pathname === menu.href || pathname.startsWith(`${menu.href}/`);
              return (
                <div key={menu.label} className="relative">
                  <button
                    onMouseEnter={() => setOpenMenu(menu.label)}
                    onFocus={() => setOpenMenu(menu.label)}
                    onClick={() => setOpenMenu(openMenu === menu.label ? null : menu.label)}
                    aria-expanded={openMenu === menu.label}
                    className={cn(
                      "flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 font-ui text-[0.82rem] font-medium transition-colors",
                      active || openMenu === menu.label ? "text-foreground" : "text-muted hover:text-foreground"
                    )}
                  >
                    {menu.label}
                    <FontAwesomeIcon icon={faChevronDown} className={cn("h-2 w-2 transition-transform", openMenu === menu.label && "rotate-180")} />
                  </button>
                  {active && <span className="absolute inset-x-4 -bottom-[13px] h-px bg-[linear-gradient(90deg,transparent,#367BFF,#28B8F5,transparent)]" />}
                </div>
              );
            })}
            <Link
              href="/community"
              className={cn("whitespace-nowrap rounded-full px-3 py-2 font-ui text-[0.82rem] font-medium transition-colors", pathname.startsWith("/community") ? "text-foreground" : "text-muted hover:text-foreground")}
            >
              Community
            </Link>
          </nav>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setSearchOpen(true)}
              className="hidden items-center gap-2 rounded-full border border-border bg-surface/60 px-3 py-1.5 text-xs text-muted transition-colors hover:border-border-strong hover:text-foreground sm:flex"
              aria-label="Search FreelanceHub"
            >
              <FontAwesomeIcon icon={faMagnifyingGlass} className="h-3 w-3" />
              <span className="hidden md:inline">Search</span>
              <kbd className="hidden rounded border border-border bg-surface-2 px-1.5 py-0.5 font-ui text-[0.6rem] md:inline">⌘K</kbd>
            </button>

            {user && (
              <Link href="/notifications" className="relative grid h-9 w-9 place-items-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-foreground" aria-label="Notifications">
                <FontAwesomeIcon icon={faBell} className="h-3.5 w-3.5" />
                {unread > 0 && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-accent-3" />}
              </Link>
            )}

            <div className="mx-1 hidden h-5 w-px bg-border sm:block" />

            {/* Wrapped in a span: `.btn` sets `display:inline-flex`, which would
                otherwise override Tailwind's `hidden` and crowd the mobile bar. */}
            {user ? (
              <span className="hidden sm:inline-flex">
                <Link href={dashboardHref} className="btn btn-primary btn-sm btn-shine">
                  <FontAwesomeIcon icon={faBriefcase} className="h-3 w-3" />
                  Dashboard
                </Link>
              </span>
            ) : (
              <>
                <Link href="/login" className="hidden whitespace-nowrap rounded-full px-3 py-2 font-ui text-[0.82rem] font-medium text-muted transition-colors hover:text-foreground sm:block">
                  Log in
                </Link>
                <span className="hidden sm:inline-flex">
                  <Link href="/register" className="btn btn-primary btn-sm btn-shine">
                    Get Started
                    <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
                  </Link>
                </span>
              </>
            )}

            <button
              className="grid h-9 w-9 place-items-center rounded-full text-foreground transition-colors hover:bg-surface-2 lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <FontAwesomeIcon icon={faBars} className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mega menu */}
        <div
          className={cn(
            "absolute inset-x-0 top-full hidden overflow-hidden border-b border-border bg-background/95 backdrop-blur-2xl transition-all duration-300 lg:block",
            openMenu ? "max-h-[560px] opacity-100 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)]" : "pointer-events-none max-h-0 opacity-0"
          )}
        >
          {MENUS.filter((m) => m.label === openMenu).map((menu) => (
            <div key={menu.label} className="shell grid grid-cols-12 gap-8 py-8">
              <div className="col-span-2">
                <div className="eyebrow mb-4">{menu.label}</div>
                <p className="font-editorial text-sm leading-relaxed text-muted">{menu.feature?.body}</p>
                <Link href={menu.feature?.href || menu.href} className="mt-4 inline-flex items-center gap-2 font-ui text-xs font-semibold text-accent hover:text-accent-3">
                  {menu.feature?.cta}
                  <FontAwesomeIcon icon={faArrowRight} className="h-2.5 w-2.5" />
                </Link>
              </div>
              {menu.columns.map((col) => (
                <div key={col.title} className="col-span-3">
                  <div className="mb-3 font-ui text-[0.65rem] font-bold uppercase tracking-[0.18em] text-muted">{col.title}</div>
                  <ul className="space-y-1">
                    {col.links.map((l) => (
                      <li key={l.href + l.label}>
                        <Link href={l.href} className="group flex items-start gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-surface-2">
                          {l.icon && (
                            <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-border bg-surface text-accent transition-colors group-hover:border-accent/40 group-hover:text-accent-3">
                              <FontAwesomeIcon icon={l.icon} className="h-3 w-3" />
                            </span>
                          )}
                          <span>
                            <span className="block font-ui text-[0.82rem] font-medium leading-tight">{l.label}</span>
                            {l.desc && <span className="mt-0.5 block text-[0.72rem] leading-snug text-muted">{l.desc}</span>}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div className="col-span-4 rounded-2xl border border-border bg-[linear-gradient(150deg,var(--surface-2),var(--surface))] p-2">
                <div className="relative h-full min-h-[190px] overflow-hidden rounded-xl">
                  <img
                    src={menu.label === "Discover Talent" ? "/media/images/talent-ibsam.jpg" : menu.label === "Assessments" ? "/media/images/designer-desk.jpg" : menu.label === "Resources" ? "/media/images/community.jpg" : "/media/images/collaborate.jpg"}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover opacity-70"
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,6,8,0.1),rgba(5,6,8,0.88))]" />
                  <div className="absolute inset-x-4 bottom-4">
                    <div className="font-heading text-sm font-semibold text-white">{menu.feature?.title}</div>
                    <Link href={menu.feature?.href || menu.href} className="mt-2 inline-flex items-center gap-1.5 font-ui text-[0.7rem] font-semibold text-cyan">
                      Explore <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="h-2 w-2" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </header>

      {/* Search command palette */}
      {searchOpen && (
        <div className="fixed inset-0 z-[90] flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-sm" onClick={() => setSearchOpen(false)} role="dialog" aria-modal="true" aria-label="Search">
          <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={submitSearch} className="flex items-center gap-3 border-b border-border px-5">
              <FontAwesomeIcon icon={faMagnifyingGlass} className="h-4 w-4 text-muted" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects, talent, skills…"
                className="border-0 bg-transparent px-0 py-4 text-base focus:shadow-none"
              />
              <kbd className="rounded border border-border px-1.5 py-0.5 text-[0.6rem] text-muted">ESC</kbd>
            </form>
            <div className="p-3">
              <div className="px-2 py-1 font-ui text-[0.62rem] font-bold uppercase tracking-[0.16em] text-muted">Quick destinations</div>
              {[
                { href: "/projects", label: "Explore all projects", icon: faCompass },
                { href: "/talent", label: "Discover verified talent", icon: faUsers },
                { href: "/assessments", label: "Take a skill assessment", icon: faGraduationCap },
                { href: "/ai-interview", label: "Start an AI interview", icon: faMicrophone },
                { href: "/community", label: "Community discussions", icon: faUsers },
                { href: "/skill-passport", label: "Open your Skill Passport", icon: faBookOpen },
              ].map((l) => (
                <Link key={l.href} href={l.href} onClick={() => setSearchOpen(false)} className="flex items-center gap-3 rounded-lg px-2 py-2.5 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-foreground">
                  <FontAwesomeIcon icon={l.icon} className="h-3 w-3 text-accent" />
                  {l.label}
                  <FontAwesomeIcon icon={faArrowRight} className="ml-auto h-2.5 w-2.5 opacity-40" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile drawer */}
      <div className={cn("fixed inset-0 z-[95] lg:hidden", mobileOpen ? "" : "pointer-events-none")}>
        <div className={cn("absolute inset-0 bg-black/70 transition-opacity", mobileOpen ? "opacity-100" : "opacity-0")} onClick={() => setMobileOpen(false)} />
        <div className={cn("absolute right-0 top-0 h-full w-[min(88vw,380px)] overflow-y-auto border-l border-border bg-background transition-transform duration-300", mobileOpen ? "translate-x-0" : "translate-x-full")}>
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <Logo />
            <button onClick={() => setMobileOpen(false)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-surface-2" aria-label="Close menu">
              <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-5 p-5">
            {MENUS.map((m) => (
              <div key={m.label}>
                <div className="mb-2 flex items-center gap-2 font-ui text-[0.65rem] font-bold uppercase tracking-[0.16em] text-muted">
                  <FontAwesomeIcon icon={m.icon} className="h-2.5 w-2.5 text-accent" />
                  {m.label}
                </div>
                <ul className="space-y-0.5">
                  {m.columns.flatMap((c) => c.links).slice(0, 5).map((l) => (
                    <li key={l.href + l.label}>
                      <Link href={l.href} onClick={() => setMobileOpen(false)} className="block rounded-lg px-2 py-1.5 text-sm text-muted hover:bg-surface-2 hover:text-foreground">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="grid gap-2 border-t border-border pt-4">
              {user ? (
                <Link href={dashboardHref} onClick={() => setMobileOpen(false)} className="btn btn-primary w-full">Dashboard</Link>
              ) : (
                <>
                  <Link href="/login" onClick={() => setMobileOpen(false)} className="btn btn-secondary w-full">Log in</Link>
                  <Link href="/register" onClick={() => setMobileOpen(false)} className="btn btn-primary w-full">Get Started</Link>
                </>
              )}
              <button onClick={() => { setMobileOpen(false); setSearchOpen(true); }} className="btn btn-ghost w-full justify-start">
                <FontAwesomeIcon icon={faMagnifyingGlass} className="h-3 w-3" /> Search
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
