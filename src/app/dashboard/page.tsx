"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight, faArrowTrendUp, faCircleCheck, faFileLines,
  faGraduationCap, faLayerGroup, faMicrophone, faWallet, faCompass,
} from "@fortawesome/free-solid-svg-icons";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Counter } from "@/components/ui/Counter";
import { cn } from "@/lib/utils";

type Growth = {
  completion: number;
  checks: { key: string; label: string; done: boolean; weight: number }[];
  stats: Record<string, number>;
  recommendations: { title: string; body: string; href: string }[];
  profile: { headline: string; skills: string[]; availability: string };
};
type Contract = { id: string; title: string; amount: number; status: string; createdAt: string; milestones: any[] };
type Match = { id: string; title: string; score: number; category: string; budgetMin: number; budgetMax: number; reasons: string[] };

export default function FreelancerOverview() {
  const [growth, setGrowth] = useState<Growth | null>(null);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);

  useEffect(() => {
    fetch("/api/growth").then((r) => r.json()).then(setGrowth).catch(() => {});
    fetch("/api/contracts").then((r) => r.json()).then((d) => setContracts(d.contracts || [])).catch(() => {});
    fetch("/api/recommendations").then((r) => r.json()).then((d) => setMatches(d.matches || [])).catch(() => {});
  }, []);

  const stats = growth?.stats || {};
  const earned = contracts.filter((c) => c.status === "completed").reduce((s, c) => s + (c.amount || 0), 0);
  const active = contracts.filter((c) => ["active", "awarded", "in_review"].includes(c.status)).length;

  const chart = [
    { m: "Assessments", v: stats.assessments || 0 },
    { m: "Portfolio", v: stats.portfolio || 0 },
    { m: "Interviews", v: stats.interviews || 0 },
    { m: "Proposals", v: stats.proposals || 0 },
    { m: "Contracts", v: stats.contracts || 0 },
    { m: "Completed", v: stats.completedContracts || 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { l: "Profile completion", v: growth?.completion || 0, suffix: "%", i: faCircleCheck, href: "/dashboard/profile" },
          { l: "Average assessment", v: stats.averageAssessment || 0, suffix: "%", i: faGraduationCap, href: "/dashboard/assessments" },
          { l: "Active contracts", v: active, suffix: "", i: faFileLines, href: "/contracts" },
          { l: "Recorded earnings", v: earned, suffix: "", i: faWallet, href: "/dashboard/earnings", money: true },
        ].map((k) => (
          <Link key={k.l} href={k.href} className="card card-hover p-5">
            <div className="flex items-center justify-between">
              <span className="text-[0.68rem] uppercase tracking-[0.12em] text-muted">{k.l}</span>
              <FontAwesomeIcon icon={k.i} className="h-3 w-3 text-accent" />
            </div>
            <div className="mt-2 font-display text-2xl font-semibold">
              {k.money ? `$${(k.v as number).toLocaleString()}` : <Counter value={k.v as number} suffix={k.suffix} />}
            </div>
          </Link>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <section className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-heading text-base font-semibold">Evidence portfolio</h2>
              <p className="text-[0.75rem] text-muted">Every signal recorded against your account.</p>
            </div>
            <Link href="/skill-passport" className="text-xs font-semibold text-accent">Open passport →</Link>
          </div>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chart} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <defs>
                  <linearGradient id="evidenceFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#367BFF" stopOpacity={0.55} />
                    <stop offset="100%" stopColor="#367BFF" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="m" tick={{ fontSize: 10, fill: "var(--muted)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "var(--muted)" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
                <Area type="monotone" dataKey="v" stroke="#367BFF" strokeWidth={2} fill="url(#evidenceFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 border-t border-border pt-4 text-center">
            {[
              { l: "Portfolio items", v: stats.portfolio || 0 },
              { l: "Interviews", v: stats.interviews || 0 },
              { l: "Proposals sent", v: stats.proposals || 0 },
            ].map((s) => (
              <div key={s.l}><div className="font-display text-lg font-semibold">{s.v}</div><div className="text-[0.62rem] uppercase tracking-[0.1em] text-muted">{s.l}</div></div>
            ))}
          </div>
        </section>

        <section className="card p-6">
          <h2 className="font-heading text-base font-semibold">Profile strength</h2>
          <div className="mt-4 flex items-center gap-4">
            <div className="relative grid h-20 w-20 place-items-center">
              <svg viewBox="0 0 36 36" className="h-20 w-20 -rotate-90">
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--surface-3)" strokeWidth="3" />
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="url(#ringGrad)" strokeWidth="3" strokeLinecap="round"
                  strokeDasharray={`${((growth?.completion || 0) / 100) * 97.4} 97.4`} />
                <defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#367BFF" /><stop offset="100%" stopColor="#28B8F5" /></linearGradient></defs>
              </svg>
              <span className="absolute font-display text-sm font-semibold">{growth?.completion || 0}%</span>
            </div>
            <p className="text-[0.78rem] leading-relaxed text-muted">Completion is calculated from real profile fields and evidence, not self-reported progress.</p>
          </div>
          <div className="mt-4 space-y-1.5">
            {(growth?.checks || []).slice(0, 7).map((c) => (
              <div key={c.key} className="flex items-center gap-2 text-[0.76rem]">
                <FontAwesomeIcon icon={faCircleCheck} className={cn("h-2.5 w-2.5", c.done ? "text-mint" : "text-muted/30")} />
                <span className={c.done ? "text-muted" : "text-foreground"}>{c.label}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold">Matched opportunities</h2>
            <Link href="/dashboard/projects" className="text-xs font-semibold text-accent">All matches →</Link>
          </div>
          <div className="mt-4 space-y-2">
            {matches.slice(0, 3).map((m) => (
              <Link key={m.id} href={`/projects/${m.id}`} className="block rounded-xl border border-border bg-surface-2/40 p-3.5 transition-colors hover:border-accent/40">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-ui text-sm font-medium leading-snug">{m.title}</div>
                    <div className="mt-0.5 text-[0.68rem] text-muted">{m.category} · ${m.budgetMin?.toLocaleString()} – ${m.budgetMax?.toLocaleString()}</div>
                  </div>
                  <span className="badge badge-accent shrink-0">{m.score}% fit</span>
                </div>
              </Link>
            ))}
            {matches.length === 0 && <p className="text-sm text-muted">Add skills and complete an assessment to unlock matchmaking.</p>}
          </div>
        </section>

        <section className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold">Growth recommendations</h2>
            <Link href="/dashboard/growth" className="text-xs font-semibold text-accent">Growth center →</Link>
          </div>
          <div className="mt-4 space-y-3">
            {(growth?.recommendations || []).slice(0, 3).map((r) => (
              <Link key={r.title} href={r.href} className="group flex gap-3 rounded-xl p-2 transition-colors hover:bg-surface-2">
                <FontAwesomeIcon icon={faArrowTrendUp} className="mt-1 h-3 w-3 shrink-0 text-accent-3" />
                <div>
                  <div className="font-ui text-[0.82rem] font-medium">{r.title}</div>
                  <p className="mt-0.5 text-[0.74rem] leading-relaxed text-muted">{r.body}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section className="card p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-base font-semibold">Active contracts</h2>
          <Link href="/contracts" className="text-xs font-semibold text-accent">All contracts →</Link>
        </div>
        {contracts.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-border-strong p-6 text-center">
            <FontAwesomeIcon icon={faCompass} className="h-5 w-5 text-muted" />
            <p className="mt-2 text-sm text-muted">No contracts yet. Submit a proposal on a reviewed brief to get started.</p>
            <Link href="/projects" className="btn btn-primary btn-sm mt-4">Find projects <FontAwesomeIcon icon={faArrowRight} className="h-2.5 w-2.5" /></Link>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="table">
              <thead><tr><th>Contract</th><th>Amount</th><th>Milestones</th><th>Status</th><th /></tr></thead>
              <tbody>
                {contracts.slice(0, 5).map((c) => (
                  <tr key={c.id}>
                    <td className="font-medium">{c.title}</td>
                    <td>${(c.amount || 0).toLocaleString()}</td>
                    <td>{(c.milestones || []).length}</td>
                    <td><span className="badge">{c.status.replace("_", " ")}</span></td>
                    <td className="text-right"><Link href={`/workspace/${c.id}`} className="text-xs font-semibold text-accent">Open</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
