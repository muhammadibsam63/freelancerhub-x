"use client";

import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar, faPen } from "@fortawesome/free-solid-svg-icons";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

export default function ClientReviewsPage() {
  const [data, setData] = useState<any>(null);
  const [contracts, setContracts] = useState<any[]>([]);
  const [form, setForm] = useState({ contractId: "", rating: 5, comment: "" });
  const [msg, setMsg] = useState("");

  async function load() {
    const [r, c] = await Promise.all([fetch("/api/reviews").then((x) => x.json()), fetch("/api/contracts").then((x) => x.json())]);
    setData(r);
    setContracts(c.contracts || []);
  }
  useEffect(() => { load().catch(() => setData({ received: [], written: [] })); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const d = await res.json();
    if (!res.ok) { setMsg(d.error || "Could not submit review."); return; }
    setMsg("Review submitted.");
    setForm({ contractId: "", rating: 5, comment: "" });
    load();
  }

  if (!data) return <Skeleton className="h-56 rounded-2xl" />;
  const completed = contracts.filter((c) => c.status === "completed");

  return (
    <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
      <div className="space-y-4">
        <section className="card p-6">
          <h2 className="font-heading text-base font-semibold">Reviews you received</h2>
          {data.received.length === 0 ? <p className="mt-3 text-sm text-muted">No reviews yet. They become available after a completed contract.</p> : (
            <div className="mt-4 space-y-2">
              {data.received.map((r: any) => (
                <div key={r.id} className="rounded-xl border border-border bg-surface-2/40 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-ui text-sm font-medium">{r.person}</span>
                    <span className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => <FontAwesomeIcon key={i} icon={faStar} className={cn("h-2.5 w-2.5", i >= r.rating && "text-muted/25")} />)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[0.8rem] text-muted">{r.comment || "No written comment."}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card p-6">
          <h2 className="font-heading text-base font-semibold">Reviews you wrote</h2>
          {data.written.length === 0 ? <p className="mt-3 text-sm text-muted">You have not reviewed a collaboration yet.</p> : (
            <div className="mt-4 space-y-2">
              {data.written.map((r: any) => (
                <div key={r.id} className="rounded-xl border border-border p-3.5">
                  <div className="flex items-center justify-between"><span className="text-sm font-medium">{r.person}</span><span className="text-[0.72rem] text-amber-400">{r.rating}/5</span></div>
                  <p className="mt-1 text-[0.8rem] text-muted">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="card h-fit p-6">
        <h2 className="flex items-center gap-2 font-heading text-base font-semibold"><FontAwesomeIcon icon={faPen} className="h-3 w-3 text-accent" /> Leave a review</h2>
        <p className="mt-1 text-sm text-muted">Only contracts marked completed are eligible.</p>
        {completed.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-border-strong p-4 text-sm text-muted">No completed contracts available to review yet.</p>
        ) : (
          <form onSubmit={submit} className="mt-4 space-y-3">
            <div>
              <label htmlFor="contract">Contract</label>
              <select id="contract" required value={form.contractId} onChange={(e) => setForm({ ...form, contractId: e.target.value })}>
                <option value="">Select a completed contract</option>
                {completed.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="rating">Rating</label>
              <select id="rating" value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="comment">Comment</label>
              <textarea id="comment" rows={4} value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} placeholder="What went well, and what should improve?" />
            </div>
            {msg && <p className="text-[0.78rem] text-accent">{msg}</p>}
            <button type="submit" className="btn btn-primary w-full">Submit review</button>
          </form>
        )}
      </section>
    </div>
  );
}
