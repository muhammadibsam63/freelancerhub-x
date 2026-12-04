"use client";
import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function NotificationsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [unread, setUnread] = useState(0);
  async function load() {
    const res = await fetch("/api/notifications"); const d = await res.json();
    setItems(d.notifications || []); setUnread(d.unread || 0);
  }
  useEffect(() => { load(); }, []);
  async function markAll() { await fetch("/api/notifications", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ all: true }) }); load(); }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Notifications ({unread})</h1>
        <Button variant="secondary" onClick={markAll}>Mark all read</Button>
      </div>
      {items.map((n) => (
        <Card key={n.id} className={`p-4 ${n.read ? "opacity-60" : ""}`}>
          <div className="font-medium">{n.title}</div>
          <div className="text-sm text-muted">{n.body}</div>
        </Card>
      ))}
      {items.length === 0 && <p className="text-muted">No notifications.</p>}
    </div>
  );
}