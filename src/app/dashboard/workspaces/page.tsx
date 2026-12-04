"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFolderOpen, faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { Skeleton } from "@/components/ui/Skeleton";

export default function WorkspacesPage() {
  const [contracts, setContracts] = useState<any[] | null>(null);
  useEffect(() => { fetch("/api/contracts").then((r) => r.json()).then((d) => setContracts(d.contracts || [])).catch(() => setContracts([])); }, []);

  if (!contracts) return <Skeleton className="h-64 rounded-2xl" />;

  const open = contracts.filter((c) => c.status !== "completed" && c.status !== "cancelled");
  const closed = contracts.filter((c) => c.status === "completed" || c.status === "cancelled");

  return (
    <div className="space-y-6">
      {[
        { title: "Active workspaces", list: open },
        { title: "Closed workspaces", list: closed },
      ].map((group) => (
        <section key={group.title}>
          <h2 className="mb-3 font-heading text-base font-semibold">{group.title} <span className="text-muted">({group.list.length})</span></h2>
          {group.list.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border-strong p-8 text-center text-sm text-muted">
              <FontAwesomeIcon icon={faFolderOpen} className="mb-2 h-4 w-4" />
              <p>No contracts in this group yet.</p>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {group.list.map((c) => (
                <Link key={c.id} href={`/workspace/${c.id}`} className="card card-hover flex items-center justify-between gap-3 p-4">
                  <div>
                    <div className="font-ui text-sm font-semibold">{c.title}</div>
                    <div className="mt-1 text-[0.72rem] text-muted">${(c.amount || 0).toLocaleString()} · {c.status.replace("_", " ")} · {(c.milestones || []).length} milestones</div>
                  </div>
                  <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3 text-accent" />
                </Link>
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
