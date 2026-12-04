"use client";
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function ProfileStudio() {
  const [profile, setProfile] = useState<any>({});
  const [user, setUser] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/profile").then((r) => r.json()).then((d) => {
      setProfile(d.profile || {});
      setUser(d.user);
    });
  }, []);

  function update(k: string, v: any) { setProfile((p: any) => ({ ...p, [k]: v })); }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(profile) });
    setSaving(false);
    setMsg(res.ok ? "Saved!" : "Failed");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Card className="p-8">
        <h1 className="text-2xl font-bold mb-6">Profile Studio</h1>
        <form onSubmit={save} className="space-y-4">
          <input placeholder="Headline" value={profile.headline || ""} onChange={(e) => update("headline", e.target.value)} />
          <textarea placeholder="About" rows={4} value={profile.about || ""} onChange={(e) => update("about", e.target.value)} />
          <input placeholder="Skills (comma separated)" value={(profile.skills || []).join(", ")} onChange={(e) => update("skills", e.target.value.split(",").map((s: string) => s.trim()).filter(Boolean))} />
          <div className="grid grid-cols-2 gap-3">
            <input type="number" placeholder="Hourly rate" value={profile.hourlyRate || ""} onChange={(e) => update("hourlyRate", Number(e.target.value))} />
            <select value={profile.availability || "available"} onChange={(e) => update("availability", e.target.value)}>
              <option value="available">Available</option>
              <option value="busy">Busy</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </div>
          <input placeholder="Location" value={profile.location || ""} onChange={(e) => update("location", e.target.value)} />
          <input placeholder="GitHub URL" value={profile.github || ""} onChange={(e) => update("github", e.target.value)} />
          <input placeholder="Website" value={profile.website || ""} onChange={(e) => update("website", e.target.value)} />
          {msg && <p className="text-sm text-success">{msg}</p>}
          <Button type="submit" className="w-full" disabled={saving}>{saving ? "Saving..." : "Save Profile"}</Button>
        </form>
      </Card>
    </div>
  );
}