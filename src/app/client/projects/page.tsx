"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faPlus, faCircleInfo } from "@fortawesome/free-solid-svg-icons";
import { Skeleton } from "@/components/ui/Skeleton";

export default function ClientProjectsPage() {
  const [projects, setProjects] = useState<any[] | null>(null);

  useEffect(() => { fetch("/api/projects?status=&mine=1").then((r) => r.json()).then((d) => setProjects(d.projects || [])).catch(() => setProjects([])); }, []);

  if (!projects) return <Skeleton className="h-64 rounded-2xl" />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-base font-semibold">My projects</h2>
          <p className="text-sm text-muted">Drafts and submitted briefs. Only approved briefs are visible to freelancers.</p>
        </div>
        <Link href="/projects/new" className="btn btn-primary btn-sm"><FontAwesomeIcon icon={faPlus} className="h-2.5 w-2.5" /> Post a project</Link>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-strong p-12 text-center">
          <p className="text-sm text-muted">You have not posted a project yet.</p>
          <Link href="/projects/new" className="btn btn-primary btn-sm mt-4">Draft your first brief</Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table">
              <thead><tr><th>Project</th><th>Category</th><th>Budget</th><th>Proposals</th><th>Status</th><th /></tr></thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p.id}>
                    <td className="max-w-[260px] truncate font-medium">{p.title}</td>
                    <td className="text-muted">{p.category}</td>
                    <td>${Number(p.budgetMin).toLocaleString()} – ${Number(p.budgetMax).toLocaleString()}</td>
                    <td>{p.proposalsCount || 0}</td>
                    <td>
                      <span className="badge capitalize">{p.status}</span>
                      {p.status === "rejected" && p.rejectionReason && (
                        <div className="mt-1 flex items-start gap-1 text-[0.68rem] text-danger"><FontAwesomeIcon icon={faCircleInfo} className="mt-0.5 h-2 w-2" />{p.rejectionReason}</div>
                      )}
                    </td>
                    <td className="text-right"><Link href={`/projects/${p.id}`} className="text-xs font-semibold text-accent">Open <FontAwesomeIcon icon={faArrowRight} className="h-2 w-2" /></Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
