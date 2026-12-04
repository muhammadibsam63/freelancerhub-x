"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";

export default function ClientSettingsPage() {
  const [me, setMe] = useState<any>(null);
  useEffect(() => { fetch("/api/auth/me").then((r) => r.json()).then((d) => setMe(d.user)).catch(() => {}); }, []);

  return (
    <div className="max-w-2xl space-y-5">
      <section className="card p-6">
        <h2 className="font-heading text-base font-semibold">Client account</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between border-b border-border pb-2"><dt className="text-muted">Name</dt><dd>{me?.name || "—"}</dd></div>
          <div className="flex justify-between border-b border-border pb-2"><dt className="text-muted">Email</dt><dd>{me?.email || "—"}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Role</dt><dd className="capitalize">{me?.role || "—"}</dd></div>
        </dl>
        <div className="mt-5 flex gap-2">
          <Link href="/projects/new" className="btn btn-primary btn-sm">Post a project</Link>
          <Link href="/talent" className="btn btn-secondary btn-sm">Find talent <FontAwesomeIcon icon={faArrowRight} className="h-2.5 w-2.5" /></Link>
        </div>
      </section>

      <section className="card p-6">
        <h2 className="font-heading text-base font-semibold">Appearance</h2>
        <p className="mt-2 text-sm text-muted">FreelanceHub X uses one permanent dark-blue theme. No light mode is available.</p>
      </section>
    </div>
  );
}
