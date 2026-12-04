"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight, faBookmark, faClock, faFilter, faLocationDot,
  faMagnifyingGlass, faSliders, faCircleCheck,
} from "@fortawesome/free-solid-svg-icons";
import { PageHero } from "@/components/layout/PageHero";
import { scenes } from "@/lib/media";
import { cn } from "@/lib/utils";

type Project = {
  id: string; title: string; description: string; category: string; skills: string[];
  budgetMin: number; budgetMax: number; duration: string; experienceLevel: string;
  proposalsCount: number; clientName: string; createdAt: string; status: string;
};

const CATEGORIES = ["Web Development", "Mobile Development", "UI/UX Design", "Blockchain & Web3", "AI", "Data Science", "Marketing", "Writing", "Video Editing", "Cybersecurity"];
const money = (n: number) => `$${Number(n || 0).toLocaleString()}`;

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");
  const [budget, setBudget] = useState("");
  const [sort, setSort] = useState("newest");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (level) params.set("level", level);
    if (budget) { const [min, max] = budget.split("-"); params.set("min", min); params.set("max", max); }
    params.set("sort", sort);
    params.set("page", String(page));
    const res = await fetch(`/api/projects?${params}`);
    const data = await res.json();
    setProjects(data.projects || []);
    setTotal(data.total || 0);
    setPages(data.pages || 1);
    setLoading(false);
  }, [q, category, level, budget, sort, page]);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    setQ(sp.get("q") || "");
    setCategory(sp.get("category") || "");
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    fetch("/api/saved").then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (d?.ids) setSaved(new Set(d.ids.filter((i: any) => i.kind === "project").map((i: any) => i.id)));
    }).catch(() => {});
  }, []);

  useEffect(() => { setPage(1); }, [q, category, level, budget, sort]);

  async function toggleSave(id: string, e: React.MouseEvent) {
    e.preventDefault(); e.stopPropagation();
    const res = await fetch("/api/saved", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "project", targetId: id }) });
    if (!res.ok) { setNotice("Sign in to save projects."); return; }
    const data = await res.json();
    setSaved((prev) => {
      const next = new Set(prev);
      if (data.saved) next.add(id); else next.delete(id);
      return next;
    });
    setNotice(data.saved ? "Saved to your workspace." : "Removed from saved.");
    setTimeout(() => setNotice(""), 2500);
  }

  function reset() {
    setQ(""); setCategory(""); setLevel(""); setBudget(""); setSort("newest");
  }

  return (
    <div>
      <PageHero
        eyebrow="Explore projects"
        title={<>Reviewed briefs. <span className="bg-[linear-gradient(110deg,#4DD9F2,#367BFF,#28B8F5)] bg-clip-text text-transparent">Real budgets.</span></>}
        copy="Every brief below has passed platform review for scope and clarity. Filter by skill, budget and experience level before you spend a proposal."
        scene={scenes.collaboration}
        size="sm"
      >
        <Link href="/projects/new" className="btn btn-primary btn-shine">Post a project <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" /></Link>
        <Link href="/dashboard/projects" className="btn btn-secondary border-white/20 bg-white/5 text-white hover:text-white">My matches</Link>
      </PageHero>

      <div className="shell py-8">
        <div className="card mb-6 p-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <FontAwesomeIcon icon={faMagnifyingGlass} className="pointer-events-none absolute left-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title, skills or description…" className="pl-10" aria-label="Search projects" />
            </div>
            <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category" className="lg:w-52">
              <option value="">All categories</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Experience" className="lg:w-40">
              <option value="">Any level</option>
              <option value="entry">Entry</option>
              <option value="intermediate">Intermediate</option>
              <option value="expert">Expert</option>
            </select>
            <select value={budget} onChange={(e) => setBudget(e.target.value)} aria-label="Budget" className="lg:w-44">
              <option value="">Any budget</option>
              <option value="0-1000">Under $1k</option>
              <option value="1000-5000">$1k – $5k</option>
              <option value="5000-15000">$5k – $15k</option>
              <option value="15000-1000000">$15k+</option>
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort" className="lg:w-44">
              <option value="newest">Newest first</option>
              <option value="budget_high">Budget: high</option>
              <option value="budget_low">Budget: low</option>
              <option value="proposals">Fewest competition</option>
            </select>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-border pt-3 text-[0.72rem] text-muted">
            <span><FontAwesomeIcon icon={faFilter} className="mr-1.5 h-2.5 w-2.5" />{total} brief{total === 1 ? "" : "s"}</span>
            {(q || category || level || budget || sort !== "newest") && (
              <button onClick={reset} className="text-accent hover:text-accent-3">Clear filters</button>
            )}
            {notice && <span className="ml-auto text-accent">{notice}</span>}
          </div>
        </div>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="skeleton h-[280px] rounded-3xl" />)}</div>
        ) : projects.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border-strong py-20 text-center">
            <FontAwesomeIcon icon={faSliders} className="h-6 w-6 text-muted" />
            <h2 className="mt-3 font-heading text-lg font-semibold">No briefs match these filters</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">Try widening the budget range or clearing the search. New briefs appear after platform review.</p>
            <button onClick={reset} className="btn btn-secondary mt-5">Reset filters</button>
          </div>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => (
                <Link key={p.id} href={`/projects/${p.id}`} className="card card-hover group flex flex-col overflow-hidden">
                  <div className="relative h-28 overflow-hidden">
                    <img src={scenes.abstract.poster} alt="" className="h-full w-full object-cover opacity-70 transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,6,8,0.2),rgba(5,6,8,0.85))]" />
                    <div className="absolute inset-x-4 bottom-3 flex items-end justify-between">
                      <span className="badge border-white/20 bg-white/10 text-white backdrop-blur">{p.category}</span>
                      <button
                        onClick={(e) => toggleSave(p.id, e)}
                        aria-label={saved.has(p.id) ? "Remove saved project" : "Save project"}
                        className={cn("grid h-7 w-7 place-items-center rounded-full border backdrop-blur transition-colors", saved.has(p.id) ? "border-accent bg-accent text-white" : "border-white/25 bg-black/30 text-white/80 hover:text-white")}
                      >
                        <FontAwesomeIcon icon={faBookmark} className="h-2.5 w-2.5" />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="font-heading text-base font-semibold leading-snug">{p.title}</h2>
                    <p className="mt-1.5 line-clamp-2 text-[0.82rem] leading-relaxed text-muted">{p.description}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {p.skills.slice(0, 4).map((s) => <span key={s} className="badge">{s}</span>)}
                    </div>
                    <div className="mt-auto flex items-end justify-between border-t border-border pt-4">
                      <div>
                        <div className="font-display text-sm font-semibold gradient-text">{money(p.budgetMin)} – {money(p.budgetMax)}</div>
                        <div className="mt-0.5 text-[0.68rem] text-muted">{p.clientName}</div>
                      </div>
                      <div className="text-right text-[0.68rem] text-muted">
                        <span className="flex items-center justify-end gap-1"><FontAwesomeIcon icon={faCircleCheck} className="h-2.5 w-2.5 text-mint" />{p.proposalsCount || 0} proposals</span>
                        {p.duration && <span className="mt-1 flex items-center justify-end gap-1"><FontAwesomeIcon icon={faClock} className="h-2.5 w-2.5" />{p.duration}</span>}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {pages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-1.5">
                {Array.from({ length: pages }).slice(0, 8).map((_, i) => (
                  <button key={i} onClick={() => setPage(i + 1)} className={cn("h-8 min-w-8 rounded-lg border px-2 text-xs", page === i + 1 ? "border-accent bg-accent text-white" : "border-border text-muted hover:text-foreground")}>
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
