"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faShieldHalved, faLayerGroup, faMicrophone, faFingerprint, faShareNodes } from "@fortawesome/free-solid-svg-icons";
import { PassportView } from "@/components/skill-passport/PassportView";
import { CinematicMedia } from "@/components/media/CinematicMedia";
import { scenes } from "@/lib/media";

export default function SkillPassportPage() {
  const [state, setState] = useState<{ loading: boolean; userId?: string }>({ loading: true });

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setState({ loading: false, userId: d.user?.id }))
      .catch(() => setState({ loading: false }));
  }, []);

  if (state.loading) {
    return <div className="shell py-20"><div className="skeleton h-56 rounded-3xl" /></div>;
  }

  if (state.userId) return <PassportView userId={state.userId} />;

  return (
    <div>
      <section className="relative isolate overflow-hidden border-b border-border">
        <div className="absolute inset-0"><CinematicMedia poster={scenes.abstract.poster} alt="" priority /></div>
        <div className="shell relative py-24 text-white">
          <div className="eyebrow text-white/60">Skill Passport</div>
          <h1 className="display-xl mt-5 max-w-3xl">One link that shows what you can actually do.</h1>
          <p className="mt-5 max-w-xl font-editorial text-sm leading-relaxed text-white/70">
            Assessment results, reviewed portfolio evidence, interview reports and delivery history — combined into a shareable,
            privacy-safe page. Sign in to open yours, or browse talent to see passports in the wild.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/login" className="btn btn-primary btn-shine">Sign in to view yours <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" /></Link>
            <Link href="/talent" className="btn btn-secondary border-white/20 bg-white/5 text-white hover:text-white">Browse talent</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            { i: faShieldHalved, t: "Verified evidence only", d: "Badges appear when a reviewer has actually approved the underlying record." },
            { i: faLayerGroup, t: "Portfolio with status", d: "Every item carries its review state, not just a link." },
            { i: faMicrophone, t: "Interview reports", d: "Skill, difficulty and score for each completed session." },
            { i: faShareNodes, t: "Shareable link", d: "A clean public URL that hides private account data." },
          ].map((f) => (
            <div key={f.t} className="card p-6">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-surface-2 text-accent">
                <FontAwesomeIcon icon={f.i} className="h-4 w-4" />
              </span>
              <h2 className="mt-4 font-heading text-base font-semibold">{f.t}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.d}</p>
            </div>
          ))}
        </div>
        <div className="shell mt-10 rounded-2xl border border-border bg-surface/60 p-6">
          <div className="flex items-start gap-3">
            <FontAwesomeIcon icon={faFingerprint} className="mt-1 h-4 w-4 text-accent-3" />
            <div>
              <h3 className="font-heading text-sm font-semibold">Your passport is private until you share it</h3>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                The public page exposes your professional evidence only: headline, skills, assessment scores, portfolio items,
                completed contract counts and eligible reviews. It never exposes your email, account role or private conversations.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
