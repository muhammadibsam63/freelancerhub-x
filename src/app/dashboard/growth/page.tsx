"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faArrowTrendUp, faCircleCheck, faBullseye, faChartSimple } from "@fortawesome/free-solid-svg-icons";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

export default function GrowthCenterPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => { fetch("/api/growth").then((r) => r.json()).then(setData).catch(() => {}); }, []);

  if (!data) return <div className="space-y-4"><Skeleton className="h-36 rounded-2xl" /><Skeleton className="h-64 rounded-2xl" /></div>;

  const s = data.stats;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { l: "Profile completion", v: `${data.completion}%`, i: faBullseye },
          { l: "Average assessment", v: `${s.averageAssessment}%`, i: faChartSimple },
          { l: "Proposals accepted", v: `${s.proposalsAccepted}/${s.proposals}`, i: faArrowTrendUp },
          { l: "Contracts completed", v: `${s.completedContracts}/${s.contracts}`, i: faCircleCheck },
        ].map((k) => (
          <div key={k.l} className="card p-5">
            <FontAwesomeIcon icon={k.i} className="h-3.5 w-3.5 text-accent" />
            <div className="mt-2 font-display text-xl font-semibold">{k.v}</div>
            <div className="text-[0.64rem] uppercase tracking-[0.12em] text-muted">{k.l}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="card p-6">
          <h2 className="font-heading text-base font-semibold">Profile completeness audit</h2>
          <p className="mt-1 text-sm text-muted">Weighted by how much each item improves discovery.</p>
          <div className="mt-5 space-y-2.5">
            {data.checks.map((c: any) => (
              <div key={c.key} className="flex items-center gap-3 rounded-lg border border-border bg-surface-2/40 px-3 py-2.5">
                <FontAwesomeIcon icon={faCircleCheck} className={cn("h-3 w-3", c.done ? "text-mint" : "text-muted/30")} />
                <span className={cn("text-[0.82rem]", c.done ? "text-muted" : "font-medium")}>{c.label}</span>
                <span className="ml-auto text-[0.66rem] text-muted">+{c.weight}</span>
              </div>
            ))}
          </div>
          <Link href="/dashboard/profile" className="btn btn-secondary mt-5">Edit profile <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" /></Link>
        </section>

        <section className="space-y-3">
          <h2 className="font-heading text-base font-semibold">Next best actions</h2>
          {data.recommendations.map((r: any) => (
            <Link key={r.title} href={r.href} className="card card-hover block p-4">
              <div className="flex items-center gap-2 font-ui text-sm font-semibold">
                <FontAwesomeIcon icon={faArrowTrendUp} className="h-3 w-3 text-accent-3" /> {r.title}
              </div>
              <p className="mt-1.5 text-[0.8rem] leading-relaxed text-muted">{r.body}</p>
            </Link>
          ))}
          <div className="rounded-2xl border border-accent/30 bg-accent/[0.06] p-5">
            <h3 className="font-heading text-sm font-semibold">Performance insight</h3>
            <p className="mt-1.5 text-[0.8rem] leading-relaxed text-muted">
              {s.proposals > 0
                ? `You have sent ${s.proposals} proposal${s.proposals === 1 ? "" : "s"} and had ${s.proposalsAccepted} accepted. ${s.proposalsAccepted === 0 ? "Add assessment evidence to strengthen the next one." : "Keep your acceptance rate high by applying only to well-matched briefs."}`
                : "You have not submitted a proposal yet. Start with a brief where most required skills match your profile."}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
