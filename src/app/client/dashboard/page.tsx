"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faBriefcase, faFileLines, faWallet, faUsers, faPlus } from "@fortawesome/free-solid-svg-icons";
import { Skeleton } from "@/components/ui/Skeleton";

export default function ClientDashboard() {
  const [projects, setProjects] = useState<any[] | null>(null);
  const [contracts, setContracts] = useState<any[]>([]);
  const [talent, setTalent] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/projects?status=&mine=1").then((r) => r.json()),
      fetch("/api/contracts").then((r) => r.json()),
      fetch("/api/talent?limit=4").then((r) => r.json()),
    ]).then(([p, c, t]) => {
      setProjects(p.projects || []);
      setContracts(c.contracts || []);
      setTalent(t.talent || []);
    }).catch(() => setProjects([]));
  }, []);

  if (!projects) return <div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}</div>;

  const open = projects.filter((p) => p.status === "approved").length;
  const pending = projects.filter((p) => p.status === "pending").length;
  const proposals = projects.reduce((s, p) => s + (p.proposalsCount || 0), 0);
  const spend = contracts.filter((c) => c.status === "completed").reduce((s, c) => s + (c.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { l: "Open briefs", v: open, i: faBriefcase },
          { l: "Awaiting review", v: pending, i: faFileLines },
          { l: "Proposals received", v: proposals, i: faUsers },
          { l: "Completed spend", v: `$${spend.toLocaleString()}`, i: faWallet },
        ].map((k) => (
          <div key={k.l} className="card p-5">
            <div className="flex items-center justify-between">
              <span className="text-[0.68rem] uppercase tracking-[0.12em] text-muted">{k.l}</span>
              <FontAwesomeIcon icon={k.i} className="h-3 w-3 text-accent" />
            </div>
            <div className="mt-2 font-display text-2xl font-semibold">{k.v}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <section className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold">Your briefs</h2>
            <Link href="/client/projects" className="text-xs font-semibold text-accent">Manage all →</Link>
          </div>
          {projects.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-border-strong p-8 text-center">
              <p className="text-sm text-muted">No briefs yet. Draft one and it enters platform review.</p>
              <Link href="/projects/new" className="btn btn-primary btn-sm mt-4"><FontAwesomeIcon icon={faPlus} className="h-2.5 w-2.5" /> Post a project</Link>
            </div>
          ) : (
            <div className="mt-4 space-y-2">
              {projects.slice(0, 5).map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-2/40 p-3.5">
                  <div className="min-w-0">
                    <Link href={`/projects/${p.id}`} className="truncate font-ui text-sm font-medium hover:text-accent">{p.title}</Link>
                    <div className="text-[0.68rem] text-muted">{p.proposalsCount || 0} proposals · ${Number(p.budgetMin).toLocaleString()} – ${Number(p.budgetMax).toLocaleString()}</div>
                  </div>
                  <span className="badge shrink-0 capitalize">{p.status}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold">Recommended talent</h2>
            <Link href="/talent" className="text-xs font-semibold text-accent">Discover →</Link>
          </div>
          <div className="mt-4 space-y-2">
            {talent.length === 0 && <p className="text-sm text-muted">Talent profiles will appear as members join.</p>}
            {talent.map((t) => (
              <Link key={t.id} href={`/talent/${t.userId}`} className="flex items-center justify-between rounded-xl border border-border bg-surface-2/40 p-3 hover:border-accent/40">
                <div>
                  <div className="font-ui text-[0.82rem] font-medium">{t.name}</div>
                  <div className="text-[0.66rem] text-muted">{t.headline || "Freelancer"} · ${t.hourlyRate || 0}/hr</div>
                </div>
                <span className="text-[0.7rem] font-semibold text-accent-3">{t.talentScore || 0}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section className="card p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-base font-semibold">Contracts</h2>
          <Link href="/contracts" className="text-xs font-semibold text-accent">All contracts →</Link>
        </div>
        {contracts.length === 0 ? (
          <p className="mt-4 text-sm text-muted">Award a proposal to create your first contract.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="table">
              <thead><tr><th>Contract</th><th>Value</th><th>Status</th><th /></tr></thead>
              <tbody>
                {contracts.slice(0, 6).map((c) => (
                  <tr key={c.id}>
                    <td className="font-medium">{c.title}</td>
                    <td>${Number(c.amount).toLocaleString()}</td>
                    <td><span className="badge capitalize">{c.status.replace("_", " ")}</span></td>
                    <td className="text-right"><Link href={`/workspace/${c.id}`} className="text-xs font-semibold text-accent">Workspace <FontAwesomeIcon icon={faArrowRight} className="h-2 w-2" /></Link></td>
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
