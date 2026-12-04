"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const categories = ["Web Development","Mobile Development","Blockchain","Web3","AI","Data Science","Design","Marketing","Writing","Video Editing","Cybersecurity"];

export default function NewProjectPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [skills, setSkills] = useState("");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [duration, setDuration] = useState("");
  const [level, setLevel] = useState("intermediate");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setErr("");
    const res = await fetch("/api/projects", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title, description, category,
        skills: skills.split(",").map((s) => s.trim()).filter(Boolean),
        budgetMin: Number(budgetMin), budgetMax: Number(budgetMax),
        duration, experienceLevel: level,
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setErr(data.error || "Failed"); return; }
    router.push("/projects");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Card className="p-8">
        <h1 className="text-2xl font-bold mb-2">Post a Project</h1>
        <p className="text-muted text-sm mb-6">Submitted for moderation before going live.</p>
        <form onSubmit={submit} className="space-y-4">
          <input placeholder="Project title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} rows={5} required />
          <select value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((c) => <option key={c}>{c}</option>)}</select>
          <input placeholder="Skills (comma separated)" value={skills} onChange={(e) => setSkills(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <input type="number" placeholder="Budget min" value={budgetMin} onChange={(e) => setBudgetMin(e.target.value)} required />
            <input type="number" placeholder="Budget max" value={budgetMax} onChange={(e) => setBudgetMax(e.target.value)} required />
          </div>
          <input placeholder="Duration (e.g. 2 weeks)" value={duration} onChange={(e) => setDuration(e.target.value)} />
          <select value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="entry">Entry</option>
            <option value="intermediate">Intermediate</option>
            <option value="expert">Expert</option>
          </select>
          {err && <p className="text-danger text-sm">{err}</p>}
          <Button type="submit" className="w-full" disabled={loading}>{loading ? "Submitting..." : "Submit for review"}</Button>
        </form>
      </Card>
    </div>
  );
}