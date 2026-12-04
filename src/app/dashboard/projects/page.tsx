"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faCircleCheck, faWandMagicSparkles } from "@fortawesome/free-solid-svg-icons";
import { Skeleton } from "@/components/ui/Skeleton";

type Match = {
  id: string; title: string; category: string; budgetMin: number; budgetMax: number;
  experienceLevel: string; skills: string[]; matchedSkills: string[]; score: number; reasons: string[];
};

export default function MatchesPage() {
  const [matches, setMatches] = useState<Match[] | null>(null);
  const [message, setMessage] = useState("");
  const [avg, setAvg] = useState(0);

  useEffect(() => {
    fetch("/api/recommendations").then((r) => r.json()).then((d) => {
      setMatches(d.matches || []);
      setMessage(d.message || "");
      setAvg(d.averageAssessment || 0);
    }).catch(() => setMatches([]));
  }, []);

  return (
    <div className="space-y-5">
      <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h2 className="flex items-center gap-2 font-heading text-base font-semibold">
            <FontAwesomeIcon icon={faWandMagicSparkles} className="h-3.5 w-3.5 text-accent-3" /> Project matchmaking
          </h2>
          <p className="mt-1 max-w-xl text-sm text-muted">
            Matches combine required-skill overlap, your assessment evidence and availability. Every score explains itself.
          </p>
        </div>
        <div className="text-right">
          <div className="text-[0.62rem] uppercase tracking-[0.14em] text-muted">Assessment evidence</div>
          <div className="font-display text-xl font-semibold gradient-text">{avg}%</div>
        </div>
      </div>

      {matches === null ? (
        <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}</div>
      ) : matches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-strong p-12 text-center">
          <h3 className="font-heading text-base font-semibold">{message || "No matches yet"}</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">Add skills to your profile and complete an assessment so the engine has evidence to compare.</p>
          <div className="mt-5 flex justify-center gap-2">
            <Link href="/dashboard/profile" className="btn btn-secondary btn-sm">Edit profile</Link>
            <Link href="/assessments" className="btn btn-primary btn-sm">Take an assessment</Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {matches.map((m) => (
            <div key={m.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-heading text-base font-semibold">{m.title}</h3>
                    <span className="badge badge-accent">{m.category}</span>
                    <span className="badge capitalize">{m.experienceLevel}</span>
                  </div>
                  <div className="mt-1 text-sm text-muted">${m.budgetMin.toLocaleString()} – ${m.budgetMax.toLocaleString()}</div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {m.skills.slice(0, 6).map((s) => (
                      <span key={s} className={m.matchedSkills.includes(s) ? "badge badge-mint" : "badge"}>{s}</span>
                    ))}
                  </div>
                  <ul className="mt-3 space-y-1">
                    {m.reasons.map((r) => (
                      <li key={r} className="flex items-center gap-1.5 text-[0.74rem] text-muted">
                        <FontAwesomeIcon icon={faCircleCheck} className="h-2.5 w-2.5 text-mint" /> {r}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="shrink-0 text-right">
                  <div className="font-display text-2xl font-semibold gradient-text">{m.score}%</div>
                  <div className="text-[0.62rem] uppercase tracking-[0.12em] text-muted">match</div>
                  <Link href={`/projects/${m.id}`} className="btn btn-primary btn-sm mt-3">View brief <FontAwesomeIcon icon={faArrowRight} className="h-2.5 w-2.5" /></Link>
                </div>
              </div>
            </div>
          ))}
          <div className="pt-2">
            <Link href="/projects" className="btn btn-secondary">Browse every approved brief <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" /></Link>
          </div>
        </div>
      )}
    </div>
  );
}
