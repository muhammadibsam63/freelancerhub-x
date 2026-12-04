"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function ContractsPage() {
  const [contracts, setContracts] = useState<any[]>([]);
  useEffect(() => {
    fetch("/api/contracts").then((r) => r.json()).then((d) => setContracts(d.contracts || []));
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-4">
      <h1 className="text-3xl font-bold mb-6">Contracts</h1>
      {contracts.length === 0 ? <p className="text-muted">No contracts yet.</p> : contracts.map((c) => (
        <Card key={c.id} className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold">{c.title}</div>
              <div className="text-sm text-muted">${c.amount} · {new Date(c.createdAt).toLocaleDateString()}</div>
            </div>
            <Badge>{c.status}</Badge>
          </div>
          <div className="mt-3 flex gap-2">
            <Link href={`/contracts/${c.id}`}><Button variant="secondary" className="text-xs">View</Button></Link>
          </div>
        </Card>
      ))}
    </div>
  );
}