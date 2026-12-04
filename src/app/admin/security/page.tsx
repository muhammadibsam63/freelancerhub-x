"use client";
import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faShieldHalved, faLock, faKey, faClockRotateLeft } from "@fortawesome/free-solid-svg-icons";
import Link from "next/link";

export default function AdminSecurityPage() {
  const [logs, setLogs] = useState<any[]>([]);
  useEffect(() => { fetch("/api/admin/resource/activity").then((r) => r.json()).then((d) => setLogs((d.items || []).slice(0, 8))).catch(() => {}); }, []);
  const items = [
    { icon: faLock, title: "Session cookies", body: "httpOnly, signed JWT sessions with role checks on every admin API." },
    { icon: faKey, title: "Password storage", body: "bcrypt hashes only. No plaintext credentials are stored or logged." },
    { icon: faShieldHalved, title: "Role gating", body: "Admin routes require session.role to include admin or superadmin." },
    { icon: faClockRotateLeft, title: "Audit trail", body: "Administrative writes are recorded in the audit log with actor and metadata." },
  ];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-xl font-semibold">Security</h1>
        <p className="mt-1 text-sm text-muted">Platform security posture and recent administrative actions.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((it) => (
          <div key={it.title} className="card p-5">
            <div className="flex items-center gap-2">
              <FontAwesomeIcon icon={it.icon} className="h-3.5 w-3.5 text-accent" />
              <h2 className="font-heading text-sm font-semibold">{it.title}</h2>
            </div>
            <p className="mt-2 text-sm text-muted">{it.body}</p>
          </div>
        ))}
      </div>
      <section className="card p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-base font-semibold">Recent admin activity</h2>
          <Link href="/admin/activity" className="text-xs font-semibold text-accent">Full log →</Link>
        </div>
        {logs.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No administrative actions recorded yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-border">
            {logs.map((a) => (
              <li key={a.id} className="flex items-center justify-between py-2 text-sm">
                <div><span className="font-medium">{a.action}</span> <span className="text-muted">by {a.personName || "admin"}</span></div>
                <span className="text-[0.68rem] text-muted">{new Date(a.createdAt).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
