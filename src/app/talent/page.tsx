"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight, faBookmark, faMagnifyingGlass, faScaleBalanced,
  faShieldHalved, faStar, faXmark, faCircleCheck, faLocationDot,
} from "@fortawesome/free-solid-svg-icons";
import { PageHero } from "@/components/layout/PageHero";
import { scenes } from "@/lib/media";
import { cn } from "@/lib/utils";

type Talent = {
  id: string; userId: string; name: string; headline: string; skills: string[];
  talentScore: number; hourlyRate: number; availability: string; verified: boolean; location: string;
  about?: string; avatarUrl?: string;
};

const money = (n: number) => `$${Number(n || 0).toLocaleString()}`;
const AVATARS = [scenes.talentA.poster, scenes.talentB.poster, scenes.designer.poster, scenes.collaboration.poster];

export default function TalentPage() {
  const [talent, setTalent] = useState<Talent[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [availability, setAvailability] = useState("");
  const [verified, setVerified] = useState(false);
  const [minScore, setMinScore] = useState("");
  const [sort, setSort] = useState("score");
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [compare, setCompare] = useState<Talent[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (availability) params.set("availability", availability);
    if (verified) params.set("verified", "1");
    if (minScore) params.set("minScore", minScore);
    params.set("sort", sort);
    const res = await fetch(`/api/talent?${params}`);
    const data = await res.json();
    setTalent(data.talent || []);
    setLoading(false);
  }, [q, category, availability, verified, minScore, sort]);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    setQ(sp.get("q") || "");
    setAvailability(sp.get("availability") || "");
    setVerified(sp.get("verified") === "1");
    setSort(sp.get("sort") || "score");
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    fetch("/api/saved").then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (d?.ids) setSaved(new Set(d.ids.filter((i: any) => i.kind === "talent").map((i: any) => i.id)));
    }).catch(() => {});
  }, []);

  async function toggleSave(id: string) {
    const res = await fetch("/api/saved", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "talent", targetId: id }) });
    if (!res.ok) { setNotice("Sign in to save talent."); return; }
    const data = await res.json();
    setSaved((prev) => { const n = new Set(prev); data.saved ? n.add(id) : n.delete(id); return n; });
    setNotice(data.saved ? "Saved to your talent list." : "Removed from saved.");
    setTimeout(() => setNotice(""), 2500);
  }

  function toggleCompare(t: Talent) {
    setCompare((prev) => prev.some((x) => x.id === t.id) ? prev.filter((x) => x.id !== t.id) : prev.length >= 3 ? prev : [...prev, t]);
  }

  return (
    <div>
      <PageHero
        eyebrow="Discover talent"
        title={<>Hire on evidence, <span className="bg-[linear-gradient(110deg,#4DD9F2,#367BFF,#28B8F5)] bg-clip-text text-transparent">not adjectives.</span></>}
        copy="Search by skill, title, name or location. Verified badges and assessment scores come from records, never from self-declaration."
        scene={scenes.talentB}
        size="sm"
      >
        <Link href="/register?role=client" className="btn btn-primary btn-shine">Start hiring <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" /></Link>
        <Link href="/skill-passport" className="btn btn-secondary border-white/20 bg-white/5 text-white hover:text-white">See a Skill Passport</Link>
      </PageHero>

      <div className="shell py-8">
        <div className="card mb-6 p-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <FontAwesomeIcon icon={faMagnifyingGlass} className="pointer-events-none absolute left-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, skill, headline or location…" className="pl-10" aria-label="Search talent" />
            </div>
            <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Skill category" className="lg:w-48">
              <option value="">All skills</option>
              {["React", "Next.js", "Node.js", "TypeScript", "Python", "Figma", "UI/UX", "Solidity", "SEO", "Copywriting"].map((s) => <option key={s}>{s}</option>)}
            </select>
            <select value={availability} onChange={(e) => setAvailability(e.target.value)} aria-label="Availability" className="lg:w-40">
              <option value="">Any availability</option>
              <option value="available">Available</option>
              <option value="busy">Busy</option>
              <option value="unavailable">Unavailable</option>
            </select>
            <select value={minScore} onChange={(e) => setMinScore(e.target.value)} aria-label="Minimum score" className="lg:w-40">
              <option value="">Any score</option>
              <option value="60">60+</option>
              <option value="75">75+</option>
              <option value="90">90+</option>
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort" className="lg:w-44">
              <option value="score">Highest score</option>
              <option value="rate_low">Rate: low</option>
              <option value="rate_high">Rate: high</option>
              <option value="newest">Newest</option>
            </select>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-border pt-3 text-[0.72rem] text-muted">
            <label className="flex cursor-pointer items-center gap-2 text-[0.72rem] font-medium text-muted">
              <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} className="h-3.5 w-3.5 w-auto accent-[var(--accent)]" />
              Verified only
            </label>
            <span>{talent.length} profile{talent.length === 1 ? "" : "s"}</span>
            {notice && <span className="ml-auto text-accent">{notice}</span>}
          </div>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <div key={i} className="skeleton h-[290px] rounded-3xl" />)}</div>
        ) : talent.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border-strong py-20 text-center">
            <h2 className="font-heading text-lg font-semibold">No profiles match yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">Freelancer profiles appear as members join and complete their evidence.</p>
            <Link href="/register?role=freelancer" className="btn btn-secondary mt-5">Create a freelancer profile</Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {talent.map((t, i) => (
              <div key={t.id} className="card card-hover group flex flex-col overflow-hidden">
                <div className="relative h-44 overflow-hidden">
                  <img src={t.avatarUrl || AVATARS[i % AVATARS.length]} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,6,8,0.05),rgba(5,6,8,0.8))]" />
                  <div className="absolute inset-x-3 top-3 flex items-center justify-between">
                    <span className="badge border-white/20 bg-black/40 text-white backdrop-blur">
                      <span className={cn("h-1.5 w-1.5 rounded-full", t.availability === "available" ? "bg-mint" : "bg-amber-400")} />
                      {t.availability}
                    </span>
                    <div className="flex gap-1.5">
                      <button onClick={() => toggleCompare(t)} aria-label="Add to comparison" className={cn("grid h-7 w-7 place-items-center rounded-full border backdrop-blur", compare.some((c) => c.id === t.id) ? "border-accent-3 bg-accent-3 text-white" : "border-white/25 bg-black/30 text-white/80")}>
                        <FontAwesomeIcon icon={faScaleBalanced} className="h-2.5 w-2.5" />
                      </button>
                      <button onClick={() => toggleSave(t.id)} aria-label="Save talent" className={cn("grid h-7 w-7 place-items-center rounded-full border backdrop-blur", saved.has(t.id) ? "border-accent bg-accent text-white" : "border-white/25 bg-black/30 text-white/80")}>
                        <FontAwesomeIcon icon={faBookmark} className="h-2.5 w-2.5" />
                      </button>
                    </div>
                  </div>
                  <div className="absolute inset-x-4 bottom-3 text-white">
                    <div className="flex items-center gap-1.5">
                      <span className="font-heading text-base font-semibold">{t.name}</span>
                      {t.verified && <FontAwesomeIcon icon={faShieldHalved} className="h-3 w-3 text-mint" title="Verified" />}
                    </div>
                    <div className="line-clamp-1 text-[0.72rem] text-white/70">{t.headline || "Freelancer"}</div>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex flex-wrap gap-1.5">
                    {t.skills.slice(0, 3).map((s) => <span key={s} className="badge">{s}</span>)}
                  </div>
                  {t.location && <div className="mt-2 flex items-center gap-1 text-[0.68rem] text-muted"><FontAwesomeIcon icon={faLocationDot} className="h-2.5 w-2.5" />{t.location}</div>}
                  <div className="mt-auto flex items-end justify-between border-t border-border pt-3">
                    <div>
                      <div className="text-[0.6rem] uppercase tracking-[0.12em] text-muted">Score</div>
                      <div className="font-display text-sm font-semibold text-accent-3">{t.talentScore || 0}<span className="text-[0.62rem] text-muted">/100</span></div>
                    </div>
                    <div className="text-right">
                      <div className="text-[0.6rem] uppercase tracking-[0.12em] text-muted">Rate</div>
                      <div className="font-display text-sm font-semibold">{money(t.hourlyRate)}<span className="text-[0.62rem] text-muted">/hr</span></div>
                    </div>
                  </div>
                  <Link href={`/talent/${t.userId}`} className="btn btn-secondary btn-sm mt-3 w-full">View profile</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {compare.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 backdrop-blur-xl">
          <div className="shell flex flex-wrap items-center gap-3 py-3">
            <span className="font-ui text-xs font-semibold"><FontAwesomeIcon icon={faScaleBalanced} className="mr-1.5 h-3 w-3 text-accent" />Comparing {compare.length}/3</span>
            <div className="flex flex-wrap gap-1.5">
              {compare.map((c) => (
                <button key={c.id} onClick={() => toggleCompare(c)} className="badge badge-accent">
                  {c.name} <FontAwesomeIcon icon={faXmark} className="h-2 w-2" />
                </button>
              ))}
            </div>
            <div className="ml-auto flex gap-2">
              <button onClick={() => setCompare([])} className="btn btn-ghost btn-sm">Clear</button>
              <button onClick={() => setShowCompare(true)} className="btn btn-primary btn-sm">Compare</button>
            </div>
          </div>
        </div>
      )}

      {showCompare && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={() => setShowCompare(false)}>
          <div className="max-h-[85vh] w-full max-w-3xl overflow-auto rounded-2xl border border-border bg-surface p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-semibold">Talent comparison</h2>
              <button onClick={() => setShowCompare(false)} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full hover:bg-surface-2"><FontAwesomeIcon icon={faXmark} className="h-3.5 w-3.5" /></button>
            </div>
            <div className="mt-5 grid gap-3" style={{ gridTemplateColumns: `repeat(${compare.length}, minmax(0,1fr))` }}>
              {compare.map((c) => (
                <div key={c.id} className="rounded-xl border border-border bg-surface-2/40 p-4">
                  <div className="font-heading text-sm font-semibold">{c.name}</div>
                  <div className="mt-0.5 text-[0.7rem] text-muted">{c.headline}</div>
                  <div className="mt-3 space-y-2 text-[0.75rem]">
                    <Row label="Score" value={`${c.talentScore || 0}/100`} />
                    <Row label="Rate" value={`${money(c.hourlyRate)}/hr`} />
                    <Row label="Availability" value={c.availability} />
                    <Row label="Verified" value={c.verified ? "Yes" : "No"} />
                    <Row label="Skills" value={String(c.skills.length)} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {c.skills.slice(0, 4).map((s) => <span key={s} className="badge text-[0.6rem]">{s}</span>)}
                  </div>
                  <Link href={`/talent/${c.userId}`} className="btn btn-secondary btn-sm mt-3 w-full">Open</Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border pb-1.5">
      <span className="text-muted">{label}</span><span className="font-medium capitalize">{value}</span>
    </div>
  );
}
