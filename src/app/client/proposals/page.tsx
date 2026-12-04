"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFileLines, faCheck, faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { Skeleton } from "@/components/ui/Skeleton";

export default function ClientProposalsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<any[] | null>(null);
  const [byProject, setByProject] = useState<Record<string, any[]>>({});
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    (async () => {
      const p = await fetch("/api/projects?status=&mine=1").then((r) => r.json());
      const list = p.projects || [];
      setProjects(list);
      const entries = await Promise.all(list.map(async (proj: any) => {
        const r = await fetch(`/api/projects/${proj.id}/proposals`).then((x) => x.json());
        return [proj.id, r.proposals || []] as const;
      }));
      setByProject(Object.fromEntries(entries));
    })().catch(() => setProjects([]));
  }, []);

  async function award(proposalId: string) {
    if (!confirm("Award this proposal? Other proposals will be rejected and a contract created.")) return;
    setBusy(proposalId); setMsg("");
    const res = await fetch("/api/contracts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ proposalId }) });
    const data = await res.json();
    setBusy("");
    if (!res.ok) { setMsg(data.error || "Could not award contract."); return; }
    router.push(`/workspace/${data.contract.id}`);
  }

  if (!projects) return <Skeleton className="h-64 rounded-2xl" />;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-base font-semibold">Proposals</h2>
        <p className="text-sm text-muted">Compare bids and evidence, then award a contract. Awarding rejects the remaining proposals.</p>
      </div>
      {msg && <p className="text-sm text-danger">{msg}</p>}

      {projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-strong p-12 text-center text-sm text-muted">Post a project to start receiving proposals.</div>
      ) : projects.map((p) => {
        const list = byProject[p.id] || [];
        return (
          <section key={p.id} className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Link href={`/projects/${p.id}`} className="font-heading text-sm font-semibold hover:text-accent">{p.title}</Link>
                <div className="text-[0.7rem] text-muted">{p.category} · {list.length} proposals · <span className="capitalize">{p.status}</span></div>
              </div>
              <span className="badge badge-accent">${Number(p.budgetMin).toLocaleString()} – ${Number(p.budgetMax).toLocaleString()}</span>
            </div>
            <div className="mt-4 space-y-2">
              {list.length === 0 && <p className="text-[0.8rem] text-muted">No proposals yet.</p>}
              {list.map((pr) => (
                <div key={pr.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-border bg-surface-2/40 p-3.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-ui text-sm font-semibold">{pr.freelancerName}</span>
                      <span className="badge">{pr.status}</span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[0.8rem] text-muted">{pr.coverLetter}</p>
                    <div className="mt-1 text-[0.68rem] text-muted">{pr.deliveryDays} days delivery</div>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-sm font-semibold gradient-text">${Number(pr.bidAmount).toLocaleString()}</div>
                    {pr.status === "submitted" && (
                      <button onClick={() => award(pr.id)} disabled={busy === pr.id} className="btn btn-primary btn-sm mt-2">
                        <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5" /> {busy === pr.id ? "Awarding…" : "Award"}
                      </button>
                    )}
                    {pr.status === "accepted" && <Link href="/contracts" className="mt-2 inline-flex items-center gap-1 text-[0.7rem] font-semibold text-accent">View contract <FontAwesomeIcon icon={faArrowRight} className="h-2 w-2" /></Link>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
