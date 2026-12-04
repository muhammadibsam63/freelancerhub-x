"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faBookmark } from "@fortawesome/free-solid-svg-icons";
import { Skeleton } from "@/components/ui/Skeleton";

export default function ClientSavedPage() {
  const [data, setData] = useState<any>(null);
  useEffect(() => { fetch("/api/saved?kind=talent").then((r) => r.json()).then(setData).catch(() => setData({ talent: [] })); }, []);

  if (!data) return <Skeleton className="h-56 rounded-2xl" />;
  const talent = data.talent || [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-base font-semibold">Saved talent</h2>
          <p className="text-sm text-muted">Candidates you bookmarked for comparison.</p>
        </div>
        <Link href="/talent" className="btn btn-secondary btn-sm">Discover talent</Link>
      </div>
      {talent.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-strong p-12 text-center">
          <FontAwesomeIcon icon={faBookmark} className="h-4 w-4 text-muted" />
          <p className="mt-2 text-sm text-muted">Save freelancers while browsing to build a shortlist.</p>
          <Link href="/talent" className="btn btn-primary btn-sm mt-4">Browse talent</Link>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {talent.map((t: any) => (
            <Link key={t.id} href={`/talent/${t.userId}`} className="card card-hover flex items-center justify-between p-4">
              <div>
                <div className="font-ui text-sm font-semibold">{t.name}</div>
                <div className="text-[0.72rem] text-muted">{t.headline || "Freelancer"} · {t.availability} · ${t.hourlyRate || 0}/hr</div>
              </div>
              <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3 text-accent" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
