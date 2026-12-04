"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUsers, faBriefcase, faHandshake, faGraduationCap, faWallet,
  faFingerprint, faArrowRight, faClockRotateLeft, faChartLine,
} from "@fortawesome/free-solid-svg-icons";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Skeleton } from "@/components/ui/Skeleton";

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [activity, setActivity] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/admin/stats").then((r) => r.json()).then((d) => setStats(d.stats)).catch(() => {});
    fetch("/api/admin/resource/activity").then((r) => r.json()).then((d) => setActivity((d.items || []).slice(0, 6))).catch(() => {});
  }, []);

  if (!stats) return <div className="grid gap-4 md:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}</div>;

  const chart = [
    { k: "Users", v: stats.users }, { k: "Projects", v: stats.projects }, { k: "Contracts", v: stats.contracts },
    { k: "Attempts", v: stats.attempts }, { k: "Portfolios", v: stats.portfolios }, { k: "Payments", v: stats.transactions },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-xl font-semibold">Mission control</h1>
          <p className="mt-1 text-sm text-muted">Platform state from live database counts. Actions are audited automatically.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/analytics" className="btn btn-secondary btn-sm"><FontAwesomeIcon icon={faChartLine} className="h-2.5 w-2.5" /> Analytics</Link>
          <Link href="/admin/projects" className="btn btn-primary btn-sm">Review queue <FontAwesomeIcon icon={faArrowRight} className="h-2.5 w-2.5" /></Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { l: "Members", v: stats.users, sub: `${stats.freelancers} freelancers · ${stats.clients} clients`, i: faUsers },
          { l: "Projects", v: stats.projects, sub: `${stats.pendingProjects} pending review`, i: faBriefcase },
          { l: "Contracts", v: stats.contracts, sub: `${stats.activeContracts} active · ${stats.completedContracts} completed`, i: faHandshake },
          { l: "Assessment attempts", v: stats.attempts, sub: `${stats.assessments} assessments live`, i: faGraduationCap },
        ].map((k) => (
          <div key={k.l} className="card p-5">
            <div className="flex items-center justify-between"><span className="text-[0.66rem] uppercase tracking-[0.12em] text-muted">{k.l}</span><FontAwesomeIcon icon={k.i} className="h-3 w-3 text-accent" /></div>
            <div className="mt-2 font-display text-2xl font-semibold">{k.v}</div>
            <div className="mt-0.5 text-[0.68rem] text-muted">{k.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <section className="card p-6">
          <h2 className="font-heading text-base font-semibold">Platform volume</h2>
          <div className="mt-4 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="k" tick={{ fontSize: 10, fill: "var(--muted)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "var(--muted)" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="v" fill="#367BFF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card p-6">
          <h2 className="font-heading text-base font-semibold">Operational state</h2>
          <div className="mt-4 space-y-2.5 text-sm">
            {[
              { l: "Pending project reviews", v: stats.pendingProjects, href: "/admin/projects" },
              { l: "Verification queue", v: "Open", href: "/admin/verifications" },
              { l: "Support tickets", v: "Open", href: "/admin/support" },
              { l: "Disputes", v: "Review", href: "/admin/disputes" },
              { l: "Recorded transactions", v: stats.transactions, href: "/admin/payments" },
            ].map((x) => (
              <Link key={x.l} href={x.href} className="flex items-center justify-between rounded-lg border border-border bg-surface-2/40 px-3 py-2 hover:border-accent/40">
                <span className="text-muted">{x.l}</span>
                <span className="flex items-center gap-1 font-medium">{x.v} <FontAwesomeIcon icon={faArrowRight} className="h-2.5 w-2.5 text-accent" /></span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section className="card p-6">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-heading text-base font-semibold"><FontAwesomeIcon icon={faClockRotateLeft} className="h-3 w-3 text-accent" /> Recent admin activity</h2>
          <Link href="/admin/activity" className="text-xs font-semibold text-accent">Full audit log →</Link>
        </div>
        {activity.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No administrative actions recorded yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-border">
            {activity.map((a) => (
              <li key={a.id} className="flex items-center justify-between py-2 text-sm">
                <div><span className="font-medium">{a.action}</span> <span className="text-muted">by {a.personName || "admin"}</span></div>
                <span className="text-[0.68rem] text-muted">{new Date(a.createdAt).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
