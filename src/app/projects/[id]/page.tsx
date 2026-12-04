"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft, faBookmark, faCheck, faCircleCheck, faClock,
  faLocationDot, faShieldHalved, faStar, faUser,
} from "@fortawesome/free-solid-svg-icons";
import { scenes } from "@/lib/media";
import { AutoplayVideo } from "@/components/media/AutoplayVideo";
import { cn } from "@/lib/utils";

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [project, setProject] = useState<any>(null);
  const [proposals, setProposals] = useState<any[]>([]);
  const [me, setMe] = useState<any>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [apply, setApply] = useState(false);
  const [cover, setCover] = useState("");
  const [bid, setBid] = useState("");
  const [days, setDays] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const [p, pr, meRes] = await Promise.all([
      fetch(`/api/projects/${id}`).then((r) => r.json()),
      fetch(`/api/projects/${id}/proposals`).then((r) => r.json()),
      fetch("/api/auth/me").then((r) => r.json()),
    ]);
    setProject(p.project);
    setProposals(pr.proposals || []);
    setMe(meRes.user);
    const sv = await fetch("/api/saved").then((r) => (r.ok ? r.json() : null)).catch(() => null);
    if (sv?.ids) setSaved(sv.ids.some((x: any) => x.kind === "project" && x.id === id));
    setLoading(false);
  }
  useEffect(() => { load(); }, [id]);

  async function submitProposal(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg("");
    const res = await fetch(`/api/projects/${id}/proposals`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ coverLetter: cover, bidAmount: Number(bid), deliveryDays: Number(days) }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) { setMsg(data.error || "Could not submit proposal."); return; }
    setMsg("Proposal submitted.");
    setApply(false);
    router.refresh();
    load();
  }

  async function toggleSave() {
    const res = await fetch("/api/saved", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "project", targetId: id }) });
    if (!res.ok) { setMsg("Sign in to save this brief."); return; }
    const d = await res.json();
    setSaved(d.saved);
  }

  async function award(proposalId: string) {
    if (!confirm("Award this contract? Other proposals will be rejected.")) return;
    setBusy(true);
    const res = await fetch("/api/contracts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ proposalId }) });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) { setMsg(data.error || "Could not create contract."); return; }
    router.push(`/workspace/${data.contract.id}`);
  }

  if (loading) return <div className="shell py-16"><div className="skeleton h-72 rounded-3xl" /></div>;
  if (!project) return <div className="shell py-24 text-center"><h1 className="display-lg">Project not found</h1><Link href="/projects" className="btn btn-primary mt-6">Back to projects</Link></div>;

  const isOwner = me?.id === project.clientId;
  const myProposal = proposals.find((p) => p.freelancerId === me?.id);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 opacity-65">
          <AutoplayVideo
            src={scenes.portfolio.video}
            poster={scenes.portfolio.still}
            alt=""
            overlay="none"
            priority
          />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,6,8,0.8),rgba(5,6,8,0.96))]" />
        <div className="shell relative py-14 text-white">
          <Link href="/projects" className="inline-flex items-center gap-2 font-ui text-xs text-white/60 hover:text-white">
            <FontAwesomeIcon icon={faArrowLeft} className="h-2.5 w-2.5" /> All projects
          </Link>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="badge border-white/20 bg-white/10 text-white">{project.category}</span>
            <span className="badge border-white/20 bg-white/10 text-white capitalize">{project.experienceLevel}</span>
            <span className="badge border-mint/30 bg-mint/15 text-mint"><FontAwesomeIcon icon={faCircleCheck} className="h-2.5 w-2.5" /> {project.status}</span>
          </div>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-semibold leading-tight md:text-4xl">{project.title}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-white/60">
            <span className="flex items-center gap-1.5"><FontAwesomeIcon icon={faUser} className="h-3 w-3" />{project.clientName}</span>
            {project.duration && <span className="flex items-center gap-1.5"><FontAwesomeIcon icon={faClock} className="h-3 w-3" />{project.duration}</span>}
            <span className="flex items-center gap-1.5"><FontAwesomeIcon icon={faLocationDot} className="h-3 w-3" />Remote</span>
          </div>
        </div>
      </section>

      <div className="shell grid gap-6 py-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-5">
          <section className="card p-6">
            <h2 className="font-heading text-base font-semibold">Project brief</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted">{project.description}</p>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {(project.skills || []).map((s: string) => <span key={s} className="badge badge-accent">{s}</span>)}
            </div>
          </section>

          <section className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-semibold">Proposals <span className="text-muted">({proposals.length})</span></h2>
              {isOwner && <span className="badge badge-accent">You own this brief</span>}
            </div>
            {proposals.length === 0 ? (
              <p className="mt-4 text-sm text-muted">No proposals yet. Freelancers can submit one while the brief is open.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {proposals.map((pr) => (
                  <div key={pr.id} className="rounded-xl border border-border bg-surface-2/40 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="grid h-8 w-8 place-items-center rounded-full bg-[linear-gradient(135deg,#367BFF,#28B8F5)] text-[0.7rem] font-semibold text-white">
                          {(pr.freelancerName || "F").charAt(0)}
                        </span>
                        <div>
                          <div className="font-ui text-sm font-semibold">{pr.freelancerName}</div>
                          <div className="text-[0.68rem] text-muted">{pr.deliveryDays} days · {pr.status}</div>
                        </div>
                      </div>
                      <div className="font-display text-sm font-semibold gradient-text">${Number(pr.bidAmount).toLocaleString()}</div>
                    </div>
                    <p className="mt-3 text-[0.82rem] leading-relaxed text-muted">{pr.coverLetter}</p>
                    {isOwner && pr.status === "submitted" && (
                      <button onClick={() => award(pr.id)} disabled={busy} className="btn btn-primary btn-sm mt-3">
                        <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5" /> Award contract
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <div className="card p-6">
            <div className="text-[0.64rem] uppercase tracking-[0.14em] text-muted">Budget</div>
            <div className="mt-1 font-display text-2xl font-semibold gradient-text">
              ${Number(project.budgetMin).toLocaleString()} – ${Number(project.budgetMax).toLocaleString()}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4 text-center">
              <div><div className="font-display text-lg font-semibold">{project.proposalsCount || proposals.length}</div><div className="text-[0.6rem] uppercase tracking-[0.1em] text-muted">proposals</div></div>
              <div><div className="font-display text-lg font-semibold capitalize">{project.experienceLevel}</div><div className="text-[0.6rem] uppercase tracking-[0.1em] text-muted">level</div></div>
            </div>

            {msg && <p className={cn("mt-3 text-[0.78rem]", msg.toLowerCase().includes("submitted") ? "text-mint" : "text-danger")}>{msg}</p>}

            {!me ? (
              <Link href="/login" className="btn btn-primary mt-4 w-full">Sign in to apply</Link>
            ) : isOwner ? (
              <Link href="/client/projects" className="btn btn-secondary mt-4 w-full">Manage your projects</Link>
            ) : myProposal ? (
              <div className="mt-4 rounded-xl border border-mint/30 bg-mint/10 p-3 text-[0.78rem] text-muted">
                You already submitted a proposal for this brief.
              </div>
            ) : apply ? (
              <form onSubmit={submitProposal} className="mt-4 space-y-3">
                <textarea rows={4} required placeholder="Why you are a strong fit — reference evidence." value={cover} onChange={(e) => setCover(e.target.value)} />
                <input type="number" required min={1} placeholder="Bid amount (USD)" value={bid} onChange={(e) => setBid(e.target.value)} />
                <input type="number" required min={1} placeholder="Delivery days" value={days} onChange={(e) => setDays(e.target.value)} />
                <button type="submit" disabled={busy} className="btn btn-primary w-full">{busy ? "Submitting…" : "Submit proposal"}</button>
              </form>
            ) : (
              <button onClick={() => setApply(true)} className="btn btn-primary mt-4 w-full">Submit a proposal</button>
            )}

            <button onClick={toggleSave} className={cn("btn mt-2 w-full", saved ? "btn-secondary border-accent/50 text-accent" : "btn-ghost")}>
              <FontAwesomeIcon icon={faBookmark} className="h-3 w-3" /> {saved ? "Saved" : "Save this brief"}
            </button>
          </div>

          <div className="card p-5">
            <h3 className="flex items-center gap-2 font-heading text-sm font-semibold"><FontAwesomeIcon icon={faShieldHalved} className="h-3 w-3 text-mint" /> Reviewed brief</h3>
            <p className="mt-2 text-[0.78rem] leading-relaxed text-muted">
              This project was approved by platform review before publication. Payment is recorded in a sandbox ledger; no escrow is offered.
            </p>
            <ul className="mt-3 space-y-1.5 text-[0.74rem] text-muted">
              {["Scope and budget checked", "Skills list reviewed", "Contract milestones recorded on award"].map((x) => (
                <li key={x} className="flex items-center gap-1.5"><FontAwesomeIcon icon={faStar} className="h-2 w-2 text-accent-3" />{x}</li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
