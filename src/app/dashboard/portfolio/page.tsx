"use client";
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default function PortfolioPage() {
  const [items, setItems] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [type, setType] = useState("link");
  const [tech, setTech] = useState("");

  async function load() {
    const res = await fetch("/api/portfolio"); const data = await res.json();
    setItems(data.items || []);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/portfolio", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, url, type, technologies: tech.split(",").map((s) => s.trim()).filter(Boolean) }) });
    setTitle(""); setUrl(""); setTech("");
    load();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-6">
      <h1 className="text-3xl font-bold">Portfolio & Verification</h1>
      <Card className="p-6">
        <form onSubmit={add} className="space-y-3">
          <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="link">Live link</option>
            <option value="github">GitHub</option>
            <option value="image">Screenshot</option>
            <option value="document">Document</option>
          </select>
          <input placeholder="URL" value={url} onChange={(e) => setUrl(e.target.value)} />
          <input placeholder="Technologies (comma)" value={tech} onChange={(e) => setTech(e.target.value)} />
          <Button type="submit" className="w-full">Add Portfolio Item</Button>
        </form>
      </Card>
      <div className="space-y-3">
        {items.map((it) => (
          <Card key={it.id} className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold">{it.title}</div>
                <a href={it.url} target="_blank" className="text-sm text-accent">{it.url}</a>
              </div>
              <Badge>{it.verificationStatus}</Badge>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}