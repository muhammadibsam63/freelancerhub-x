"use client";
import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function MessagesPage() {
  const [convs, setConvs] = useState<any[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<any[]>([]);
  const [text, setText] = useState("");

  async function loadConvs() {
    const res = await fetch("/api/conversations"); const d = await res.json();
    setConvs(d.conversations || []);
  }
  async function loadMsgs(cid: string) {
    const res = await fetch(`/api/messages?conversationId=${cid}`); const d = await res.json();
    setMsgs(d.messages || []);
  }
  useEffect(() => { loadConvs(); }, []);
  useEffect(() => { if (active) loadMsgs(active); }, [active]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!active || !text.trim()) return;
    await fetch("/api/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ conversationId: active, content: text }) });
    setText(""); loadMsgs(active);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 grid md:grid-cols-3 gap-4">
      <Card className="p-4">
        <h2 className="font-semibold mb-3">Conversations</h2>
        <div className="space-y-2">
          {convs.map((c) => (
            <button key={c.id} onClick={() => setActive(c.id)} className={`w-full text-left p-3 rounded-lg ${active === c.id ? "bg-surface-2" : "hover:bg-surface-2"}`}>
              <div className="text-sm font-medium">{c.participantNames?.join(", ")}</div>
              <div className="text-xs text-muted truncate">{c.lastMessage}</div>
            </button>
          ))}
          {convs.length === 0 && <p className="text-muted text-sm">No conversations.</p>}
        </div>
      </Card>
      <Card className="p-4 md:col-span-2 flex flex-col">
        <div className="flex-1 space-y-2 overflow-y-auto max-h-[60vh]">
          {msgs.map((m) => (
            <div key={m.id} className="p-3 rounded-lg bg-surface-2 text-sm">{m.content}</div>
          ))}
        </div>
        {active && (
          <form onSubmit={send} className="mt-3 flex gap-2">
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message..." />
            <Button type="submit">Send</Button>
          </form>
        )}
      </Card>
    </div>
  );
}