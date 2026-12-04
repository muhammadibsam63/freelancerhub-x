"use client";

import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleInfo, faWallet } from "@fortawesome/free-solid-svg-icons";
import { Skeleton } from "@/components/ui/Skeleton";

export default function ClientPaymentsPage() {
  const [txs, setTxs] = useState<any[] | null>(null);
  useEffect(() => { fetch("/api/payments").then((r) => r.json()).then((d) => setTxs(d.transactions || [])).catch(() => setTxs([])); }, []);

  if (!txs) return <Skeleton className="h-56 rounded-2xl" />;
  const spend = txs.filter((t) => t.type === "payment").reduce((s, t) => s + (t.amount || 0), 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-5"><FontAwesomeIcon icon={faWallet} className="h-3.5 w-3.5 text-accent" /><div className="mt-2 font-display text-2xl font-semibold">${spend.toLocaleString()}</div><div className="text-[0.64rem] uppercase tracking-[0.12em] text-muted">Recorded payments</div></div>
        <div className="card p-5"><div className="text-[0.64rem] uppercase tracking-[0.12em] text-muted">Transactions</div><div className="mt-2 font-display text-2xl font-semibold">{txs.length}</div></div>
        <div className="card p-5"><div className="text-[0.64rem] uppercase tracking-[0.12em] text-muted">Provider</div><div className="mt-2 font-display text-lg font-semibold">Sandbox</div></div>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/[0.07] p-4 text-[0.8rem] leading-relaxed text-muted">
        <FontAwesomeIcon icon={faCircleInfo} className="mt-0.5 h-3.5 w-3.5 text-amber-500" />
        No payment provider is connected. Entries are sandbox records of contract activity, not settled charges, and no escrow is offered.
      </div>

      <div className="card overflow-hidden">
        <div className="border-b border-border px-5 py-4"><h2 className="font-heading text-base font-semibold">Transaction history</h2></div>
        {txs.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-muted">No transactions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead><tr><th>Type</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {txs.map((t) => (
                  <tr key={t.id}><td className="capitalize">{t.type}</td><td>${Number(t.amount).toLocaleString()}</td><td><span className="badge capitalize">{t.status}</span></td><td className="text-muted">{new Date(t.createdAt).toLocaleDateString()}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
