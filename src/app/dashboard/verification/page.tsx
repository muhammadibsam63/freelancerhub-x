"use client";

import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFingerprint, faCircleCheck, faClock, faShieldHalved } from "@fortawesome/free-solid-svg-icons";
import { Skeleton } from "@/components/ui/Skeleton";

export default function VerificationPage() {
  const [requests, setRequests] = useState<any[] | null>(null);
  const [form, setForm] = useState({ kind: "portfolio", evidenceUrl: "", note: "" });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const r = await fetch("/api/verification");
    const d = await r.json();
    setRequests(d.requests || []);
  }
  useEffect(() => { load().catch(() => setRequests([])); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg("");
    const res = await fetch("/api/verification", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) { setMsg(data.error || "Could not submit request."); return; }
    setMsg("Request submitted for human review.");
    setForm({ kind: "portfolio", evidenceUrl: "", note: "" });
    load();
  }

  if (!requests) return <Skeleton className="h-64 rounded-2xl" />;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_400px]">
      <section className="card p-6">
        <h2 className="flex items-center gap-2 font-heading text-base font-semibold"><FontAwesomeIcon icon={faFingerprint} className="h-3.5 w-3.5 text-accent" /> Your verification requests</h2>
        <p className="mt-1 text-sm text-muted">An administrator reviews each request. Approved portfolio or identity requests mark your profile verified.</p>
        <div className="mt-5 space-y-2">
          {requests.length === 0 && <p className="rounded-xl border border-dashed border-border-strong p-6 text-center text-sm text-muted">No requests submitted yet.</p>}
          {requests.map((r) => (
            <div key={r.id} className="rounded-xl border border-border bg-surface-2/40 p-4">
              <div className="flex items-center justify-between">
                <div className="font-ui text-sm font-semibold capitalize">{r.kind} verification</div>
                <span className={r.status === "approved" ? "badge badge-mint" : "badge"}>
                  <FontAwesomeIcon icon={r.status === "approved" ? faCircleCheck : faClock} className="h-2 w-2" /> {r.status.replace("_", " ")}
                </span>
              </div>
              {r.evidenceUrl && <a href={r.evidenceUrl} target="_blank" rel="noreferrer noopener" className="mt-2 block truncate text-[0.74rem] text-accent">{r.evidenceUrl}</a>}
              {r.note && <p className="mt-1 text-[0.78rem] text-muted">{r.note}</p>}
              {r.reviewerNote && <p className="mt-2 rounded-lg bg-surface p-2 text-[0.76rem] text-muted"><span className="font-semibold text-foreground">Reviewer:</span> {r.reviewerNote}</p>}
            </div>
          ))}
        </div>
      </section>

      <section className="card p-6">
        <h2 className="flex items-center gap-2 font-heading text-sm font-semibold"><FontAwesomeIcon icon={faShieldHalved} className="h-3.5 w-3.5 text-accent-3" /> Request verification</h2>
        <form onSubmit={submit} className="mt-4 space-y-3">
          <div>
            <label htmlFor="kind">Type</label>
            <select id="kind" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
              <option value="portfolio">Portfolio evidence</option>
              <option value="identity">Identity</option>
              <option value="skill">Skill claim</option>
            </select>
          </div>
          <div>
            <label htmlFor="evidence">Evidence URL</label>
            <input id="evidence" value={form.evidenceUrl} onChange={(e) => setForm({ ...form, evidenceUrl: e.target.value })} placeholder="https://github.com/you/project" />
          </div>
          <div>
            <label htmlFor="note">What should be reviewed?</label>
            <textarea id="note" rows={4} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Describe your role and what the evidence demonstrates." />
          </div>
          {msg && <p className="text-[0.78rem] text-accent">{msg}</p>}
          <button type="submit" disabled={busy} className="btn btn-primary w-full">{busy ? "Submitting…" : "Submit request"}</button>
        </form>
      </section>
    </div>
  );
}
