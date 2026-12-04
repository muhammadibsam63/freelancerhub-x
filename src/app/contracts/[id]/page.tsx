"use client";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function ContractDetail() {
  const params = useParams();
  const id = params.id as string;
  const [contract, setContract] = useState<any>(null);
  const [deliverables, setDeliverables] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");

  async function load() {
    const res = await fetch(`/api/contracts/${id}`); const d = await res.json(); setContract(d.contract);
    const dr = await fetch(`/api/deliverables?contractId=${id}`); const dd = await dr.json(); setDeliverables(dd.items || []);
  }
  useEffect(() => { load(); }, [id]);

  async function submitDeliverable(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/deliverables", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contractId: id, title, description: desc }) });
    setTitle(""); setDesc(""); load();
  }

  async function approve(did: string) {
    await fetch("/api/deliverables", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: did, status: "approved" }) });
    load();
  }

  if (!contract) return <div className="p-10 text-muted">Loading...</div>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-6">
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">{contract.title}</h1>
          <Badge>{contract.status}</Badge>
        </div>
        <p className="text-muted mt-2">${contract.amount}</p>
      </Card>
      <Card className="p-6">
        <h2 className="font-semibold mb-3">Deliverables</h2>
        <div className="space-y-3 mb-4">
          {deliverables.map((d) => (
            <div key={d.id} className="p-4 rounded-lg bg-surface-2 flex items-center justify-between">
              <div>
                <div className="font-medium">{d.title}</div>
                <div className="text-sm text-muted">{d.description}</div>
                <Badge className="mt-1">{d.status}</Badge>
              </div>
              <Button variant="secondary" className="text-xs" onClick={() => approve(d.id)}>Approve</Button>
            </div>
          ))}
          {deliverables.length === 0 && <p className="text-muted text-sm">No deliverables yet.</p>}
        </div>
        <form onSubmit={submitDeliverable} className="space-y-3">
          <input placeholder="Deliverable title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <textarea placeholder="Description" value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} />
          <Button type="submit" className="w-full">Submit Deliverable</Button>
        </form>
      </Card>
    </div>
  );
}