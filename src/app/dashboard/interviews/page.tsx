"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faMicrophone, faCircleInfo } from "@fortawesome/free-solid-svg-icons";
import { Skeleton } from "@/components/ui/Skeleton";

export default function InterviewsPage() {
  const [items, setItems] = useState<any[] | null>(null);
  useEffect(() => { fetch("/api/interviews").then((r) => r.json()).then((d) => setItems(d.interviews || [])).catch(() => setItems([])); }, []);

  if (!items) return <Skeleton className="h-64 rounded-2xl" />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-base font-semibold">Interview reports</h2>
          <p className="text-sm text-muted">Structured sessions scored per question with written feedback.</p>
        </div>
        <Link href="/ai-interview" className="btn btn-primary btn-sm">New interview <FontAwesomeIcon icon={faArrowRight} className="h-2.5 w-2.5" /></Link>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-border bg-surface/60 p-3 text-[0.78rem] text-muted">
        <FontAwesomeIcon icon={faCircleInfo} className="mt-0.5 h-3 w-3 text-accent" />
        Without an AI provider key, sessions are scored heuristically and clearly labelled demo mode.
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-strong p-12 text-center">
          <FontAwesomeIcon icon={faMicrophone} className="h-5 w-5 text-muted" />
          <h3 className="mt-2 font-heading text-base font-semibold">No interviews yet</h3>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted">Run a session to add a communication signal to your passport.</p>
          <Link href="/ai-interview" className="btn btn-primary btn-sm mt-4">Start an interview</Link>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((i) => (
            <div key={i.id} className="card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-ui text-sm font-semibold">{i.skill}</div>
                  <div className="text-[0.7rem] capitalize text-muted">{i.difficulty} · {new Date(i.createdAt).toLocaleDateString()}</div>
                </div>
                <span className="badge">{i.status.replace("_", " ")}</span>
              </div>
              <div className="mt-4 flex items-end justify-between">
                <div>
                  <div className="text-[0.62rem] uppercase tracking-[0.12em] text-muted">Overall</div>
                  <div className="font-display text-2xl font-semibold gradient-text">{i.overallScore}<span className="text-xs text-muted">/100</span></div>
                </div>
                <div className="max-w-[60%] text-right text-[0.72rem] leading-relaxed text-muted line-clamp-3">{i.report || "Report pending."}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
