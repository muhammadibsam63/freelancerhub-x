"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faShieldHalved, faCertificate, faStar, faGraduationCap, faMicrophone,
  faLayerGroup, faCircleCheck, faArrowUpRightFromSquare, faFingerprint,
  faCopy, faArrowRight,
} from "@fortawesome/free-solid-svg-icons";
import { Skeleton } from "@/components/ui/Skeleton";
import { scenes } from "@/lib/media";
import { cn } from "@/lib/utils";

type Passport = {
  user: { id: string; name: string; memberSince: string };
  profile: { headline: string; about: string; skills: string[]; hourlyRate: number; availability: string; location: string; talentScore: number; verified: boolean; avatarUrl: string };
  assessments: { id: string; title: string; category: string; percentage: number; score: number; total: number; date: string }[];
  interviews: { id: string; skill: string; difficulty: string; score: number; date: string }[];
  portfolio: { id: string; title: string; description: string; type: string; url: string; technologies: string[]; verificationStatus: string }[];
  contracts: { total: number; completed: number };
  reviews: { count: number; average: number; items: { id: string; rating: number; comment: string; date: string }[] };
  verifications: { id: string; kind: string }[];
};

export function PassportView({ userId }: { userId: string }) {
  const [data, setData] = useState<Passport | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`/api/skill-passport/${userId}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) setError(d.error || "Passport unavailable");
        else setData(d);
      })
      .catch(() => setError("Passport unavailable"));
  }, [userId]);

  if (error) {
    return (
      <div className="shell py-24 text-center">
        <h1 className="display-lg">{error}</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted">
          A Skill Passport exists once a freelancer profile has been created. Try the talent directory instead.
        </p>
        <Link href="/talent" className="btn btn-primary mt-6">Browse talent</Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="shell space-y-4 py-16">
        <Skeleton className="h-52 rounded-3xl" />
        <div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}</div>
      </div>
    );
  }

  const { user, profile, assessments } = data;
  const avgAssessment = assessments.length ? Math.round(assessments.reduce((s, a) => s + (a.percentage || 0), 0) / assessments.length) : 0;

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { setCopied(false); }
  }

  return (
    <div className="pb-24">
      <section className="relative overflow-hidden border-b border-border">
        <img src={scenes.abstract.poster} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,6,8,0.72),rgba(5,6,8,0.94))]" />
        <div className="shell relative py-14 text-white">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="flex items-end gap-5">
              <div className="h-24 w-24 overflow-hidden rounded-2xl border border-white/20 bg-white/5">
                <img src={profile.avatarUrl || scenes.talentA.poster} alt="" className="h-full w-full object-cover" />
              </div>
              <div>
                <div className="eyebrow text-white/50">Skill Passport</div>
                <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">{user.name}</h1>
                <p className="mt-1 text-sm text-white/65">{profile.headline || "Freelancer"}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {profile.verified
                    ? <span className="badge border-mint/30 bg-mint/15 text-mint"><FontAwesomeIcon icon={faShieldHalved} className="h-2.5 w-2.5" /> Verified profile</span>
                    : <span className="badge border-white/15 bg-white/5 text-white/60">Unverified profile</span>}
                  <span className="badge border-white/15 bg-white/5 text-white/60">{profile.availability}</span>
                  {profile.location && <span className="badge border-white/15 bg-white/5 text-white/60">{profile.location}</span>}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={share} className="btn btn-secondary btn-sm border-white/20 bg-white/5 text-white hover:text-white">
                <FontAwesomeIcon icon={faCopy} className="h-3 w-3" /> {copied ? "Link copied" : "Share passport"}
              </button>
              <Link href={`/talent/${user.id}`} className="btn btn-primary btn-sm">
                View profile <FontAwesomeIcon icon={faArrowRight} className="h-2.5 w-2.5" />
              </Link>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { l: "Talent score", v: `${profile.talentScore || avgAssessment}/100`, i: faCertificate },
              { l: "Assessments passed", v: String(assessments.filter((a) => a.percentage >= 60).length), i: faGraduationCap },
              { l: "Contracts delivered", v: String(data.contracts.completed), i: faCircleCheck },
              { l: "Average review", v: data.reviews.count ? `${data.reviews.average}/5` : "No reviews", i: faStar },
            ].map((s) => (
              <div key={s.l} className="rounded-2xl border border-white/12 bg-white/[0.05] p-4 backdrop-blur">
                <FontAwesomeIcon icon={s.i} className="h-3 w-3 text-cyan" />
                <div className="mt-2 font-display text-lg font-semibold">{s.v}</div>
                <div className="font-ui text-[0.6rem] uppercase tracking-[0.14em] text-white/45">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="shell grid gap-6 py-10 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-semibold">Assessment evidence</h2>
              <span className="badge badge-accent">{assessments.length} results</span>
            </div>
            {assessments.length === 0 ? (
              <p className="mt-4 text-sm text-muted">No completed assessments yet. Results appear here automatically after a graded attempt.</p>
            ) : (
              <div className="mt-5 space-y-4">
                {assessments.map((a) => (
                  <div key={a.id}>
                    <div className="flex items-end justify-between">
                      <div>
                        <div className="font-ui text-sm font-semibold">{a.title}</div>
                        <div className="text-[0.7rem] text-muted">{a.category} · {a.score}/{a.total} correct</div>
                      </div>
                      <div className={cn("font-display text-base font-semibold", a.percentage >= 60 ? "text-mint" : "text-danger")}>{a.percentage}%</div>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
                      <div className="h-full rounded-full bg-[linear-gradient(90deg,#367BFF,#28B8F5)]" style={{ width: `${a.percentage}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-lg font-semibold">Portfolio evidence</h2>
            {data.portfolio.length === 0 ? (
              <p className="mt-4 text-sm text-muted">No portfolio items submitted yet.</p>
            ) : (
              <div className="mt-5 space-y-3">
                {data.portfolio.map((p) => (
                  <div key={p.id} className="rounded-xl border border-border bg-surface-2/50 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-ui text-sm font-semibold">{p.title}</div>
                        <p className="mt-1 line-clamp-2 text-[0.8rem] text-muted">{p.description}</p>
                      </div>
                      <span className={cn("badge shrink-0", p.verificationStatus === "human_reviewed" || p.verificationStatus === "evidence_checked" ? "badge-mint" : "")}>
                        {p.verificationStatus.replace(/_/g, " ")}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {p.technologies.slice(0, 4).map((t) => <span key={t} className="badge">{t}</span>)}
                      {p.url && (
                        <a href={p.url} target="_blank" rel="noreferrer noopener" className="ml-auto inline-flex items-center gap-1.5 text-[0.72rem] font-semibold text-accent">
                          Open <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="h-2.5 w-2.5" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-lg font-semibold">Interview reports</h2>
            {data.interviews.length === 0 ? (
              <p className="mt-4 text-sm text-muted">No completed AI interviews. Sessions are labelled demo mode until an AI provider is configured.</p>
            ) : (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {data.interviews.map((i) => (
                  <div key={i.id} className="rounded-xl border border-border bg-surface-2/50 p-4">
                    <div className="flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.12em] text-muted">
                      <FontAwesomeIcon icon={faMicrophone} className="h-2.5 w-2.5" /> {i.skill} · {i.difficulty}
                    </div>
                    <div className="mt-2 font-display text-2xl font-semibold gradient-text">{i.score}<span className="text-xs text-muted">/100</span></div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-6">
          <section className="card p-6">
            <h2 className="font-heading text-sm font-semibold uppercase tracking-[0.14em] text-muted">Skills</h2>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {profile.skills.length ? profile.skills.map((s) => <span key={s} className="badge badge-accent">{s}</span>) : <p className="text-sm text-muted">No skills listed.</p>}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4">
              <div>
                <div className="text-[0.62rem] uppercase tracking-[0.14em] text-muted">Rate</div>
                <div className="font-display text-lg font-semibold">${profile.hourlyRate || 0}<span className="text-xs text-muted">/hr</span></div>
              </div>
              <div>
                <div className="text-[0.62rem] uppercase tracking-[0.14em] text-muted">Contracts</div>
                <div className="font-display text-lg font-semibold">{data.contracts.completed}<span className="text-xs text-muted">/{data.contracts.total}</span></div>
              </div>
            </div>
          </section>

          <section className="card p-6">
            <h2 className="flex items-center gap-2 font-heading text-sm font-semibold">
              <FontAwesomeIcon icon={faFingerprint} className="h-3 w-3 text-accent" /> Verification
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li className="flex items-center justify-between">
                <span>Profile</span>
                {profile.verified ? <span className="badge badge-mint">verified</span> : <span className="badge">not reviewed</span>}
              </li>
              {data.verifications.map((v) => (
                <li key={v.id} className="flex items-center justify-between capitalize">
                  <span>{v.kind}</span><span className="badge badge-mint">approved</span>
                </li>
              ))}
              {data.verifications.length === 0 && (
                <li className="flex items-center justify-between"><span>Requests</span><span className="badge">none approved</span></li>
              )}
            </ul>
          </section>

          <section className="card p-6">
            <h2 className="flex items-center gap-2 font-heading text-sm font-semibold">
              <FontAwesomeIcon icon={faLayerGroup} className="h-3 w-3 text-accent" /> Reviews
            </h2>
            {data.reviews.count === 0 ? (
              <p className="mt-3 text-sm text-muted">Reviews appear after completed contracts only.</p>
            ) : (
              <div className="mt-3 space-y-3">
                {data.reviews.items.map((r) => (
                  <div key={r.id} className="rounded-lg border border-border bg-surface-2/40 p-3">
                    <div className="flex items-center gap-1 text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <FontAwesomeIcon key={i} icon={faStar} className={cn("h-2.5 w-2.5", i >= r.rating && "text-muted/30")} />
                      ))}
                    </div>
                    <p className="mt-1.5 text-[0.8rem] text-muted">{r.comment || "No written comment."}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
