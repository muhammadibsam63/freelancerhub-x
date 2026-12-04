"use client";

import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWallet, faArrowDown, faCircleQuestion } from "@fortawesome/free-solid-svg-icons";
import { Skeleton } from "@/components/ui/Skeleton";

export default function EarningsPage() {
  const [txs, setTxs] = useState<any[] | null>(null);
  const [contracts, setContracts] = useState<any[]>([]);
  const [amount, setAmount] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    const [t, c] = await Promise.all([fetch("/api/payments").then((r) => r.json()), fetch("/api/contracts").then((r) => r.json())]);
    setTxs(t.transactions || []);
    setContracts(c.contracts || []);
  }
  useEffect(() => { load(); }, []);

  async function requestWithdrawal(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/payments", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "withdrawal", amount: Number(amount) }),
    });
    setNotice(res.ok ? "Withdrawal request recorded as pending (sandbox)." : "Could not create request.");
    setAmount("");
    load();
  }

  if (!txs) return <Skeleton className="h-64 rounded-2xl" />;

  const completed = contracts.filter((c) => c.status === "completed").reduce((s, c) => s + (c.amount || 0), 0);
  const pending = txs.filter((t) => t.status === "pending").reduce((s, t) => s + (t.amount || 0), 0);
  const paidOut = txs.filter((t) => t.type === "withdrawal" && t.status !== "failed").reduce((s, t) => s + (t.amount || 0), 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { l: "Completed contract value", v: completed },
          { l: "Pending (sandbox)", v: pending },
          { l: "Recorded withdrawals", v: paidOut },
        ].map((k) => (
          <div key={k.l} className="card p-5">
            <FontAwesomeIcon icon={faWallet} className="h-3.5 w-3.5 text-accent" />
            <div className="mt-2 font-display text-2xl font-semibold">${k.v.toLocaleString()}</div>
            <div className="text-[0.64rem] uppercase tracking-[0.12em] text-muted">{k.l}</div>
          </div>
        ))}
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-500/[0.07] p-4">
        <FontAwesomeIcon icon={faCircleQuestion} className="mt-0.5 h-3.5 w-3.5 text-amber-500" />
        <p className="text-[0.8rem] leading-relaxed text-muted">
          Payments and withdrawals are recorded in a sandbox ledger. No provider is connected, so no money moves. Configure a payment
          provider before treating any figure here as settled funds.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <section className="card overflow-hidden">
          <div className="border-b border-border px-5 py-4"><h2 className="font-heading text-base font-semibold">Transactions</h2></div>
          {txs.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted">No transactions recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead><tr><th>Type</th><th>Amount</th><th>Status</th><th>Provider</th><th>Date</th></tr></thead>
                <tbody>
                  {txs.map((t) => (
                    <tr key={t.id}>
                      <td className="capitalize">{t.type}</td>
                      <td>${Number(t.amount).toLocaleString()}</td>
                      <td><span className="badge capitalize">{t.status}</span></td>
                      <td className="text-muted">{t.provider}</td>
                      <td className="text-muted">{new Date(t.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card p-5">
          <h2 className="flex items-center gap-2 font-heading text-base font-semibold"><FontAwesomeIcon icon={faArrowDown} className="h-3 w-3 text-accent" /> Request a withdrawal</h2>
          <p className="mt-1 text-sm text-muted">Creates a pending sandbox record for review. No external transfer occurs.</p>
          <form onSubmit={requestWithdrawal} className="mt-4 space-y-3">
            <input type="number" min={1} required placeholder="Amount (USD)" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <button type="submit" className="btn btn-primary w-full">Record request</button>
          </form>
          {notice && <p className="mt-3 text-[0.78rem] text-accent">{notice}</p>}
        </section>
      </div>
    </div>
  );
}
