"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faGraduationCap } from "@fortawesome/free-solid-svg-icons";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

export default function MyAssessmentsPage() {
  const [attempts, setAttempts] = useState<any[] | null>(null);
  const [names, setNames] = useState<Record<string, string>>({});

  useEffect(() => {
    Promise.all([
      fetch("/api/attempts").then((r) => r.json()),
      fetch("/api/assessments").then((r) => r.json()),
    ]).then(([a, b]) => {
      setAttempts(a.attempts || []);
      const map: Record<string, string> = {};
      for (const x of b.assessments || []) map[x.id] = x.title;
      setNames(map);
    }).catch(() => setAttempts([]));
  }, []);

  if (!attempts) return <Skeleton className="h-64 rounded-2xl" />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-base font-semibold">Assessment history</h2>
          <p className="text-sm text-muted">Every completed attempt stays on your record. Retakes are allowed.</p>
        </div>
        <Link href="/assessments" className="btn btn-primary btn-sm">Take an assessment <FontAwesomeIcon icon={faArrowRight} className="h-2.5 w-2.5" /></Link>
      </div>

      {attempts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-strong p-12 text-center">
          <FontAwesomeIcon icon={faGraduationCap} className="h-5 w-5 text-muted" />
          <h3 className="mt-2 font-heading text-base font-semibold">No attempts yet</h3>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted">A graded attempt is the fastest credible evidence you can add.</p>
          <Link href="/assessments" className="btn btn-primary btn-sm mt-4">Open the assessment center</Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table">
              <thead><tr><th>Assessment</th><th>Score</th><th>Percentage</th><th>Time</th><th>Date</th><th /></tr></thead>
              <tbody>
                {attempts.map((a) => (
                  <tr key={a.id}>
                    <td className="font-medium">{names[a.assessmentId] || "Assessment"}</td>
                    <td>{a.score}/{a.total}</td>
                    <td>
                      <span className={cn("font-semibold", a.percentage >= 60 ? "text-mint" : "text-danger")}>{a.percentage}%</span>
                    </td>
                    <td className="text-muted">{a.timeTaken ? `${Math.round(a.timeTaken / 60)} min` : "—"}</td>
                    <td className="text-muted">{new Date(a.createdAt).toLocaleDateString()}</td>
                    <td className="text-right"><Link href={`/assessments/${a.assessmentId}`} className="text-xs font-semibold text-accent">Retake</Link></td>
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
