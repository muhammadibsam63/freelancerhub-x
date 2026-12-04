"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faArrowLeft, faArrowRight, faBookmark, faCertificate, faCircleCheck,
  faLocationDot, faMessage, faMicrophone, faShieldHalved, faStar,
  faArrowUpRightFromSquare,
} from "@fortawesome/free-solid-svg-icons";
import { scenes } from "@/lib/media";
import { AutoplayVideo } from "@/components/media/AutoplayVideo";

type Badge = { label: string; icon?: IconDefinition; tone?: "mint" | "plain" };

export default function TalentProfilePage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [profile, setProfile] = useState<any>(null);
  const [passport, setPassport] = useState<any>(null);
  const [notFound, setNotFound] = useState(false);
  const [saved, setSaved] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch(`/api/talent/profile/${id}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) { setNotFound(true); return; }
        setProfile(d.profile);
        const p = await fetch(`/api/skill-passport/${id}`).then((x) => (x.ok ? x.json() : null)).catch(() => null);
        setPassport(p);
      })
      .catch(() => setNotFound(true));
  }, [id]);

  useEffect(() => {
    if (!profile) return;
    fetch("/api/saved")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.ids) setSaved(d.ids.some((x: any) => x.kind === "talent" && x.id === profile.id));
      })
      .catch(() => {});
  }, [profile]);

  async function message() {
    const res = await fetch("/api/conversations", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ participantId: id }),
    });
    const data = await res.json();
    if (!res.ok) { setMsg(data.error || "Sign in to message."); return; }
    router.push("/messages");
  }

  async function save() {
    const res = await fetch("/api/saved", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "talent", targetId: profile.id }),
    });
    if (!res.ok) { setMsg("Sign in to save talent."); return; }
    const d = await res.json();
    setSaved(d.saved);
  }

  if (notFound) {
    return (
      <div className="shell py-24 text-center">
        <h1 className="display-lg">Profile not found</h1>
        <Link href="/talent" className="btn btn-primary mt-6">Back to talent</Link>
      </div>
    );
  }

  if (!profile) return <div className="shell py-16"><div className="skeleton h-64 rounded-3xl" /></div>;

  const badges: Badge[] = [];
  if (profile.verified) badges.push({ label: "Verified", icon: faShieldHalved, tone: "mint" });
  else badges.push({ label: "Unverified profile" });
  badges.push({ label: String(profile.availability || "available") });
  if (profile.location) badges.push({ label: String(profile.location), icon: faLocationDot });

  const passportPortfolio = passport?.portfolio || [];
  const passportAssessments = passport?.assessments || [];
  const passportInterviews = passport?.interviews || [];
  const reviewStats = passport?.reviews;

  return (
    <div className="pb-16">
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 opacity-60">
          <AutoplayVideo
            src={scenes.abstract.video}
            poster={scenes.abstract.still}
            alt=""
            overlay="none"
            priority
          />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,6,8,0.75),rgba(5,6,8,0.95))]" />
        <div className="shell relative py-12 text-white">
          <Link href="/talent" className="inline-flex items-center gap-2 font-ui text-xs text-white/60 hover:text-white">
            <FontAwesomeIcon icon={faArrowLeft} className="h-2.5 w-2.5" /> All talent
          </Link>
          <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="flex items-end gap-5">
              <img src={profile.avatarUrl || scenes.talentA.poster} alt="" className="h-24 w-24 rounded-2xl border border-white/20 object-cover" />
              <div>
                <h1 className="font-display text-3xl font-semibold tracking-tight">{profile.name}</h1>
                <p className="mt-1 text-sm text-white/65">{profile.headline || "Freelancer"}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {badges.map((b) => (
                    <span key={b.label} className={b.tone === "mint" ? "badge border-mint/30 bg-mint/15 text-mint" : "badge border-white/15 bg-white/5 text-white/60"}>
                      {b.icon ? <FontAwesomeIcon icon={b.icon} className="mr-1 h-2 w-2" /> : null}
                      {b.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={save} className="btn btn-secondary btn-sm border-white/20 bg-white/5 text-white hover:text-white">
                <FontAwesomeIcon icon={faBookmark} className="h-2.5 w-2.5" /> {saved ? "Saved" : "Save"}
              </button>
              <Link href={`/skill-passport/${id}`} className="btn btn-secondary btn-sm border-white/20 bg-white/5 text-white hover:text-white">
                <FontAwesomeIcon icon={faCertificate} className="h-2.5 w-2.5" /> Skill Passport
              </Link>
              <button onClick={message} className="btn btn-primary btn-sm">
                <FontAwesomeIcon icon={faMessage} className="h-2.5 w-2.5" /> Message
              </button>
            </div>
          </div>
          {msg ? <p className="mt-3 text-[0.78rem] text-amber-400">{msg}</p> : null}
        </div>
      </section>

      <div className="shell grid gap-6 py-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-5">
          <section className="card p-6">
            <h2 className="font-heading text-base font-semibold">Introduction</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted">{profile.about || "This freelancer has not written an introduction yet."}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {(profile.skills || []).map((s: string) => <span key={s} className="badge badge-accent">{s}</span>)}
            </div>
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-base font-semibold">Assessment evidence</h2>
            {passportAssessments.length === 0 ? (
              <p className="mt-3 text-sm text-muted">No completed assessments on record.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {passportAssessments.map((a: any) => (
                  <div key={a.id}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{a.title}</span>
                      <span className={a.percentage >= 60 ? "text-mint" : "text-danger"}>{a.percentage}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2">
                      <div className="h-full rounded-full bg-[linear-gradient(90deg,#367BFF,#28B8F5)]" style={{ width: `${a.percentage}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-base font-semibold">Portfolio</h2>
            {passportPortfolio.length === 0 ? (
              <p className="mt-3 text-sm text-muted">No portfolio items submitted yet.</p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {passportPortfolio.map((p: any) => (
                  <div key={p.id} className="rounded-xl border border-border bg-surface-2/40 p-4">
                    <div className="font-ui text-sm font-semibold">{p.title}</div>
                    <p className="mt-1 line-clamp-2 text-[0.78rem] text-muted">{p.description}</p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {p.technologies.slice(0, 3).map((t: string) => <span key={t} className="badge text-[0.6rem]">{t}</span>)}
                    </div>
                    {p.url ? (
                      <a href={p.url} target="_blank" rel="noreferrer noopener" className="mt-2 inline-flex items-center gap-1 text-[0.72rem] font-semibold text-accent">
                        Open <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="h-2 w-2" />
                      </a>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <div className="card p-6">
            <div className="text-[0.64rem] uppercase tracking-[0.14em] text-muted">Hourly rate</div>
            <div className="mt-1 font-display text-2xl font-semibold">
              ${profile.hourlyRate || 0}<span className="text-sm text-muted">/hr</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4 text-center">
              <div>
                <div className="font-display text-lg font-semibold">{profile.talentScore || 0}</div>
                <div className="text-[0.6rem] uppercase tracking-[0.1em] text-muted">score</div>
              </div>
              <div>
                <div className="font-display text-lg font-semibold">{passport?.contracts?.completed || 0}</div>
                <div className="text-[0.6rem] uppercase tracking-[0.1em] text-muted">delivered</div>
              </div>
            </div>
            <button onClick={message} className="btn btn-primary mt-4 w-full">
              Start a conversation <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
            </button>
            <Link href={`/skill-passport/${id}`} className="btn btn-secondary mt-2 w-full">View full passport</Link>
          </div>

          <div className="card p-5">
            <h3 className="flex items-center gap-2 font-heading text-sm font-semibold">
              <FontAwesomeIcon icon={faMicrophone} className="h-3 w-3 text-accent-3" /> Interviews
            </h3>
            {passportInterviews.length === 0 ? (
              <p className="mt-2 text-[0.78rem] text-muted">No completed interviews.</p>
            ) : (
              <div className="mt-2 space-y-2">
                {passportInterviews.map((i: any) => (
                  <div key={i.id} className="flex items-center justify-between text-[0.8rem]">
                    <span className="text-muted capitalize">{i.skill} · {i.difficulty}</span>
                    <span className="font-semibold">{i.score}/100</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card p-5">
            <h3 className="flex items-center gap-2 font-heading text-sm font-semibold">
              <FontAwesomeIcon icon={faStar} className="h-3 w-3 text-amber-400" /> Reviews
            </h3>
            {!reviewStats?.count ? (
              <p className="mt-2 text-[0.78rem] text-muted">No eligible reviews yet — they appear only after completed contracts.</p>
            ) : (
              <div className="mt-2">
                <div className="font-display text-lg font-semibold">{reviewStats.average}/5 <span className="text-xs text-muted">({reviewStats.count})</span></div>
                <div className="mt-2 space-y-2">
                  {reviewStats.items.slice(0, 3).map((r: any) => (
                    <p key={r.id} className="rounded-lg bg-surface-2/50 p-2 text-[0.76rem] text-muted">{r.comment || "No comment."}</p>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-border bg-surface/50 p-4 text-[0.74rem] leading-relaxed text-muted">
            <FontAwesomeIcon icon={faCircleCheck} className="mr-1.5 h-3 w-3 text-mint" />
            Evidence on this page comes from stored records. A verified badge only appears after human review.
          </div>
        </aside>
      </div>
    </div>
  );
}
