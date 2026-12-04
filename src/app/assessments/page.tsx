"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faClock, faGraduationCap, faSignal, faListCheck } from "@fortawesome/free-solid-svg-icons";
import { PageHero } from "@/components/layout/PageHero";
import { scenes } from "@/lib/media";
import { cn } from "@/lib/utils";

const FILTERS = ["All", "JavaScript", "React", "Design", "Node.js", "Python"];

export default function AssessmentsPage() {
  const [assessments, setAssessments] = useState<any[] | null>(null);
  const [filter, setFilter] = useState("All");

  useEffect(() => { fetch("/api/assessments").then((r) => r.json()).then((d) => setAssessments(d.assessments || [])).catch(() => setAssessments([])); }, []);

  const list = (assessments || []).filter((a) => filter === "All" || a.category === filter);

  return (
    <div>
      <PageHero
        eyebrow="Assessment center"
        title={<>Prove the skill. <span className="bg-[linear-gradient(110deg,#4DD9F2,#367BFF,#28B8F5)] bg-clip-text text-transparent">Keep the record.</span></>}
        copy="Timed challenges with objective scoring and permanent results. Every completed attempt becomes evidence on your Skill Passport."
        scene={scenes.designer}
      >
        <Link href="/dashboard/assessments" className="btn btn-secondary border-white/20 bg-white/5 text-white hover:text-white">My attempts</Link>
        <Link href="/academy" className="btn btn-primary btn-shine">Preparation guide <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" /></Link>
      </PageHero>

      <div className="shell py-9">
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={cn("rounded-full border px-3.5 py-1.5 font-ui text-[0.74rem] font-medium transition-colors", filter === f ? "border-accent bg-accent/10 text-accent" : "border-border text-muted hover:text-foreground")}>
              {f}
            </button>
          ))}
          <span className="ml-auto text-[0.72rem] text-muted">{list.length} assessment{list.length === 1 ? "" : "s"}</span>
        </div>

        {assessments === null ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-56 rounded-3xl" />)}</div>
        ) : list.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border-strong py-20 text-center">
            <FontAwesomeIcon icon={faGraduationCap} className="h-6 w-6 text-muted" />
            <h2 className="mt-3 font-heading text-lg font-semibold">No assessments in this category</h2>
            <p className="mt-1 text-sm text-muted">Published assessments will appear here as the library grows.</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {list.map((a) => (
              <div key={a.id} className="card card-hover flex flex-col p-6">
                <div className="flex items-center justify-between">
                  <span className="badge badge-accent">{a.category}</span>
                  <span className="badge capitalize">{a.difficulty}</span>
                </div>
                <h2 className="mt-4 font-heading text-lg font-semibold">{a.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {a.mode === "mcq" ? "Multiple-choice questions with objective grading and explanations." : a.mode === "coding" ? "Practical coding challenge reviewed against a rubric." : "Scenario-based problem set scored against a rubric."}
                </p>
                <div className="mt-4 flex items-center gap-4 text-[0.72rem] text-muted">
                  <span className="flex items-center gap-1.5"><FontAwesomeIcon icon={faClock} className="h-2.5 w-2.5" />{a.timeLimit} min</span>
                  <span className="flex items-center gap-1.5"><FontAwesomeIcon icon={faListCheck} className="h-2.5 w-2.5" />{a.questions?.length || 0} questions</span>
                  <span className="flex items-center gap-1.5 capitalize"><FontAwesomeIcon icon={faSignal} className="h-2.5 w-2.5" />{a.mode}</span>
                </div>
                <Link href={`/assessments/${a.id}`} className="btn btn-primary mt-5 w-full">
                  Start assessment <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
                </Link>
              </div>
            ))}
          </div>
        )}

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            { t: "Objective scoring", d: "Answers are compared to stored correct values; the result is immediate." },
            { t: "Retakes allowed", d: "Earlier attempts remain visible, so evidence is never erased." },
            { t: "Portable result", d: "Passed assessments appear on your public Skill Passport." },
          ].map((x) => (
            <div key={x.t} className="rounded-2xl border border-border bg-surface/60 p-5">
              <h3 className="font-heading text-sm font-semibold">{x.t}</h3>
              <p className="mt-1.5 text-[0.8rem] leading-relaxed text-muted">{x.d}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
