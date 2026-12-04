"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faBookmark } from "@fortawesome/free-solid-svg-icons";
import { Skeleton } from "@/components/ui/Skeleton";

export default function SavedPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => { fetch("/api/saved").then((r) => r.json()).then(setData).catch(() => setData({ projects: [], talent: [] })); }, []);

  if (!data) return <div className="grid gap-4 md:grid-cols-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}</div>;

  const projects = data.projects || [];
  const talent = data.talent || [];

  return (
    <div className="space-y-6">
      <section>
        <h2 className="mb-3 font-heading text-base font-semibold">Saved projects <span className="text-muted">({projects.length})</span></h2>
        {projects.length === 0 ? (
          <Empty text="Save a brief from the marketplace to keep it here." href="/projects" cta="Browse projects" />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {projects.map((p: any) => (
              <Link key={p.id} href={`/projects/${p.id}`} className="card card-hover flex items-start justify-between gap-3 p-4">
                <div>
                  <div className="font-ui text-sm font-semibold">{p.title}</div>
                  <div className="mt-1 text-[0.72rem] text-muted">{p.category} · ${Number(p.budgetMin).toLocaleString()} – ${Number(p.budgetMax).toLocaleString()}</div>
                </div>
                <FontAwesomeIcon icon={faArrowRight} className="mt-1 h-3 w-3 text-accent" />
              </Link>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 font-heading text-base font-semibold">Saved talent <span className="text-muted">({talent.length})</span></h2>
        {talent.length === 0 ? (
          <Empty text="Save freelancers while comparing candidates." href="/talent" cta="Discover talent" />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {talent.map((t: any) => (
              <Link key={t.id} href={`/talent/${t.userId}`} className="card card-hover flex items-start justify-between gap-3 p-4">
                <div>
                  <div className="font-ui text-sm font-semibold">{t.name}</div>
                  <div className="mt-1 text-[0.72rem] text-muted">{t.headline || "Freelancer"} · ${Number(t.hourlyRate || 0).toLocaleString()}/hr</div>
                </div>
                <FontAwesomeIcon icon={faArrowRight} className="mt-1 h-3 w-3 text-accent" />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Empty({ text, href, cta }: { text: string; href: string; cta: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border-strong p-8 text-center">
      <FontAwesomeIcon icon={faBookmark} className="h-4 w-4 text-muted" />
      <p className="mt-2 text-sm text-muted">{text}</p>
      <Link href={href} className="btn btn-secondary btn-sm mt-3">{cta}</Link>
    </div>
  );
}
