"use client";
import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function AdminCMS() {
  const [key, setKey] = useState("hero");
  const [value, setValue] = useState("");
  const [msg, setMsg] = useState("");
  async function save() {
    await fetch("/api/admin/cms", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key, value: { text: value } }) });
    setMsg("Saved");
  }
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">CMS Control</h1>
      <Card className="p-6 space-y-3">
        <input placeholder="Content key" value={key} onChange={(e) => setKey(e.target.value)} />
        <textarea placeholder="Content value" rows={4} value={value} onChange={(e) => setValue(e.target.value)} />
        <Button onClick={save}>Save Content</Button>
        {msg && <p className="text-success text-sm">{msg}</p>}
      </Card>
    </div>
  );
}