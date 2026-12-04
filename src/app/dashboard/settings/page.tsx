"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";

export default function SettingsPage() {
  const [me, setMe] = useState<any>(null);

  useEffect(() => { fetch("/api/auth/me").then((r) => r.json()).then((d) => setMe(d.user)).catch(() => {}); }, []);

  return (
    <div className="max-w-2xl space-y-5">
      <section className="card p-6">
        <h2 className="font-heading text-base font-semibold">Account</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex items-center justify-between border-b border-border pb-2"><dt className="text-muted">Name</dt><dd>{me?.name || "—"}</dd></div>
          <div className="flex items-center justify-between border-b border-border pb-2"><dt className="text-muted">Email</dt><dd>{me?.email || "—"}</dd></div>
          <div className="flex items-center justify-between"><dt className="text-muted">Role</dt><dd className="capitalize">{me?.role || "—"}</dd></div>
        </dl>
        <Link href="/dashboard/profile" className="btn btn-secondary mt-5">Edit professional profile <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" /></Link>
      </section>

      <section className="card p-6">
        <h2 className="font-heading text-base font-semibold">Appearance</h2>
        <p className="mt-1 text-sm text-muted">FreelanceHub X uses one permanent dark-blue theme. No light mode is available.</p>
      </section>

      <section className="card p-6">
        <h2 className="font-heading text-base font-semibold">Privacy</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          Your public Skill Passport shows professional evidence only. Email, role and conversations are never included.
          Read the <Link href="/legal/privacy" className="text-accent">privacy policy</Link>.
        </p>
      </section>
    </div>
  );
}
