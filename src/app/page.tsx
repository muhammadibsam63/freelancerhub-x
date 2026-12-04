"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight, faArrowUpRightFromSquare, faMagnifyingGlass, faShieldHalved,
  faCertificate, faFingerprint, faStar, faLayerGroup, faMicrophone,
  faGraduationCap, faHandshake, faLock, faCircleCheck, faBolt, faGlobe,
  faQuoteLeft, faClock, faLocationDot, faUsers, faArrowTrendUp,
} from "@fortawesome/free-solid-svg-icons";
import { CinematicMedia } from "@/components/media/CinematicMedia";
import { Reveal, Stagger, staggerItem } from "@/components/ui/Reveal";
import { Counter } from "@/components/ui/Counter";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { featureClips, scenes } from "@/lib/media";
import { cn } from "@/lib/utils";

type Talent = {
  id: string; userId: string; name: string; headline: string; skills: string[];
  talentScore: number; hourlyRate: number; availability: string; verified: boolean; location: string;
};
type Project = {
  id: string; title: string; description: string; category: string; skills: string[];
  budgetMin: number; budgetMax: number; duration: string; proposalsCount: number;
  experienceLevel: string; clientName: string; createdAt: string;
};
type HomeData = {
  stats: Record<string, number>;
  talent: Talent[];
  projects: Project[];
  categories: { name: string; count: number }[];
};

const money = (n: number) => `$${Number(n || 0).toLocaleString()}`;

export default function Home() {
  const [data, setData] = useState<HomeData | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    fetch("/api/home").then((r) => r.json()).then(setData).catch(() => setData({ stats: {}, talent: [], projects: [], categories: [] }));
  }, []);

  const stats = data?.stats || {};
  const talent = data?.talent || [];
  const projects = data?.projects || [];

  return (
    <div className="overflow-x-clip">
      <ScrollProgress />
      <Hero q={q} setQ={setQ} talent={talent[0]} projects={projects} stats={stats} />

      {/* 02 — TRUST / PLATFORM HIGHLIGHTS */}
      <section className="relative border-y border-border bg-surface/40">
        <div className="shell grid grid-cols-2 gap-px overflow-hidden md:grid-cols-3 lg:grid-cols-6">
          {[
            { icon: faBolt, label: "Skill-Based Discovery", value: stats.assessmentAttempts || 0, suffix: "", note: "graded attempts" },
            { icon: faCertificate, label: "Practical Assessments", value: stats.assessmentAttempts || 0, suffix: "", note: "completed" },
            { icon: faLayerGroup, label: "Verified Portfolios", value: stats.portfolios || 0, suffix: "", note: "items submitted" },
            { icon: faMicrophone, label: "Structured Interviews", value: stats.interviews || 0, suffix: "", note: "completed sessions" },
            { icon: faHandshake, label: "Reviewed Briefs", value: stats.projects || 0, suffix: "", note: "approved projects" },
            { icon: faCircleCheck, label: "Completed Contracts", value: stats.completedContracts || 0, suffix: "", note: "delivered" },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 0.05} className="group flex flex-col gap-2 bg-background/40 px-5 py-7 transition-colors hover:bg-surface-2/60">
              <FontAwesomeIcon icon={s.icon} className="h-3.5 w-3.5 text-accent" />
              <div className="font-display text-2xl font-semibold tracking-tight">
                <Counter value={s.value} />
              </div>
              <div className="font-ui text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-foreground/80">{s.label}</div>
              <div className="text-[0.66rem] text-muted">{s.note}</div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 03 — THE NEW ERA */}
      <section className="section relative">
        <div className="shell grid items-center gap-12 lg:grid-cols-2">
          <Reveal className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] border border-border">
              <CinematicMedia poster={scenes.collaboration.still} video={scenes.collaboration.video} posterAlt={scenes.office.still} alt={scenes.collaboration.alt} overlay="soft" imageClassName="opacity-90" />
              <div className="absolute inset-x-5 bottom-5 rounded-2xl border border-white/10 bg-black/45 p-4 backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-[linear-gradient(135deg,#367BFF,#28B8F5)] text-white">
                    <FontAwesomeIcon icon={faQuoteLeft} className="h-3 w-3" />
                  </span>
                  <p className="font-editorial text-sm leading-snug text-white">
                    “Reviews tell you what happened. Evidence shows you what someone can do.”
                  </p>
                </div>
              </div>
            </div>
            <div className="float-slow absolute -right-4 -top-6 hidden w-44 rounded-2xl border border-border bg-surface/95 p-4 shadow-[0_20px_60px_-24px_rgba(0,0,0,0.7)] backdrop-blur md:block">
              <div className="text-[0.62rem] uppercase tracking-[0.14em] text-muted">Signal stack</div>
              {["Assessment", "Portfolio", "Interview", "Delivery"].map((s, i) => (
                <div key={s} className="mt-2 flex items-center gap-2">
                  <span className={cn("h-1.5 w-1.5 rounded-full", i < 3 ? "bg-mint" : "bg-accent-3")} />
                  <span className="font-ui text-[0.72rem]">{s}</span>
                </div>
              ))}
            </div>
          </Reveal>

          <div>
            <div className="eyebrow mb-5">The new era of freelancing</div>
            <h2 className="display-xl">
              Capability, not <span className="italic-editorial gradient-text">review history</span>, should open the door.
            </h2>
            <p className="mt-6 max-w-xl font-editorial text-base leading-relaxed text-muted">
              Traditional marketplaces reward whoever arrived first. FreelanceHub X evaluates what you can actually do —
              timed assessments, reviewed portfolio evidence, structured interviews and a delivery record both sides can trust.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                { t: "Evidence-first profiles", d: "Scores, artefacts and verification status visible at a glance." },
                { t: "Structured hiring", d: "Briefs reviewed before publishing; proposals compared on merit." },
                { t: "Delivery that is documented", d: "Milestones, deliverables and approvals recorded per contract." },
                { t: "Reputation you can audit", d: "Only eligible reviews from completed contracts count." },
              ].map((f) => (
                <div key={f.t} className="rounded-2xl border border-border bg-surface/60 p-4">
                  <div className="flex items-center gap-2 font-heading text-sm font-semibold">
                    <FontAwesomeIcon icon={faCircleCheck} className="h-3 w-3 text-mint" />
                    {f.t}
                  </div>
                  <p className="mt-1.5 text-[0.8rem] leading-relaxed text-muted">{f.d}</p>
                </div>
              ))}
            </div>
            <Link href="/how-it-works" className="btn btn-secondary mt-7">
              Read the evaluation standard <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </section>

      {/* 04 — EXPLORE TALENT */}
      <section className="section relative overflow-hidden border-y border-border bg-midnight/60">
        <div className="pointer-events-none absolute inset-0 opacity-20">
          <CinematicMedia poster={scenes.office.still} alt="" overlay="none" still />
        </div>
        <div className="shell relative">
          <SectionHead
            eyebrow="Explore talent"
            title={<>Professionals with <span className="gradient-text">proof attached.</span></>}
            copy="Every profile shows what is verified, what was assessed and what was actually delivered — never an invented credential."
            href="/talent"
            cta="Browse the directory"
          />
          {data === null ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-[290px] rounded-3xl" />)}
            </div>
          ) : talent.length === 0 ? (
            <EmptyState
              title="The directory is just opening."
              body="Freelancer profiles appear here as talent joins and completes verification. Create yours and be part of the first cohort."
              href="/register?role=freelancer"
              cta="Create a freelancer profile"
            />
          ) : (
            <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {talent.map((t, i) => (
                <motion.div key={t.id} variants={staggerItem}>
                  <Link href={`/talent/${t.userId}`} className="card card-hover group block h-full overflow-hidden">
                    <div className="relative h-40 overflow-hidden">
                      <img
                        src={i === 0 ? scenes.talentB.poster : i === 1 ? scenes.talentA.poster : i === 2 ? scenes.designer.poster : scenes.collaboration.poster}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,6,8,0.05),rgba(5,6,8,0.75))]" />
                      <div className="absolute inset-x-4 top-4 flex items-center justify-between">
                        <span className="badge border-white/20 bg-black/40 text-white backdrop-blur">
                          <span className={cn("h-1.5 w-1.5 rounded-full", t.availability === "available" ? "bg-mint" : "bg-amber-400")} />
                          {t.availability || "available"}
                        </span>
                        {t.verified && (
                          <span className="badge border-mint/30 bg-mint/15 text-mint">
                            <FontAwesomeIcon icon={faShieldHalved} className="h-2.5 w-2.5" /> Verified
                          </span>
                        )}
                      </div>
                      <div className="absolute inset-x-4 bottom-3">
                        <div className="font-heading text-base font-semibold text-white">{t.name}</div>
                        <div className="text-[0.72rem] text-white/70">{t.headline || "Freelancer"}</div>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="flex flex-wrap gap-1.5">
                        {t.skills.slice(0, 3).map((s) => <span key={s} className="badge">{s}</span>)}
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                        <div>
                          <div className="font-ui text-[0.62rem] uppercase tracking-[0.12em] text-muted">Skill score</div>
                          <div className="font-display text-sm font-semibold text-accent-3">{t.talentScore || 0}<span className="text-[0.65rem] text-muted">/100</span></div>
                        </div>
                        <div className="text-right">
                          <div className="font-ui text-[0.62rem] uppercase tracking-[0.12em] text-muted">Rate</div>
                          <div className="font-display text-sm font-semibold">{money(t.hourlyRate)}<span className="text-[0.65rem] text-muted">/hr</span></div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </Stagger>
          )}
        </div>
      </section>

      {/* 05 — EXPLORE PROJECTS */}
      <section className="section">
        <div className="shell">
          <SectionHead
            eyebrow="Explore projects"
            title={<>Briefs that survived <span className="gradient-text">review.</span></>}
            copy="Every published project has passed platform review for scope, budget and clarity before freelancers ever see it."
            href="/projects"
            cta="Browse all projects"
          />
          {data === null ? (
            <div className="grid gap-4 md:grid-cols-2">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-[220px] rounded-3xl" />)}</div>
          ) : projects.length === 0 ? (
            <EmptyState
              title="No approved briefs published yet."
              body="Projects appear here after review. Clients can draft a brief now — it will be reviewed before publication."
              href="/projects/new"
              cta="Draft a project brief"
            />
          ) : (
            <Stagger className="grid gap-4 md:grid-cols-2">
              {projects.map((p) => (
                <motion.div key={p.id} variants={staggerItem}>
                  <Link href={`/projects/${p.id}`} className="card card-hover group flex h-full flex-col overflow-hidden">
                    <div className="relative h-32 overflow-hidden">
                      <CinematicMedia poster={scenes.portfolio.still} video={scenes.portfolio.video} alt="" overlay="veil" className="opacity-90" />
                      <div className="absolute inset-x-5 bottom-4 flex items-end justify-between">
                        <div>
                          <span className="badge border-white/20 bg-white/10 text-white backdrop-blur">{p.category}</span>
                          <h3 className="mt-2 font-heading text-lg font-semibold text-white">{p.title}</h3>
                        </div>
                        <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="h-4 w-4 text-white/60 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="line-clamp-2 text-sm leading-relaxed text-muted">{p.description}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {p.skills.slice(0, 4).map((s) => <span key={s} className="badge">{s}</span>)}
                      </div>
                      <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-sm">
                        <div>
                          <div className="font-display font-semibold gradient-text">{money(p.budgetMin)} – {money(p.budgetMax)}</div>
                          <div className="text-[0.7rem] text-muted">{p.clientName} · {p.proposalsCount || 0} proposals</div>
                        </div>
                        <div className="text-right text-[0.7rem] text-muted">
                          {p.duration && <div className="flex items-center gap-1.5"><FontAwesomeIcon icon={faClock} className="h-2.5 w-2.5" />{p.duration}</div>}
                          <div className="mt-1 capitalize">{p.experienceLevel}</div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </Stagger>
          )}
        </div>
      </section>

      {/* 06 — SEVEN SIGNALS */}
      <section className="relative overflow-hidden border-y border-border bg-[#050608] py-24 text-[#F7F8FC]">
        <div className="absolute inset-0 opacity-25">
          <CinematicMedia poster={scenes.abstract.still} video={scenes.abstract.video} alt="" overlay="veil" />
        </div>
        <div className="shell relative">
          <div className="mx-auto max-w-2xl text-center">
            <div className="eyebrow justify-center text-[#A3AEC5]">The evaluation system</div>
            <h2 className="display-xl mt-4">Seven signals of <span className="bg-[linear-gradient(110deg,#4DD9F2,#28B8F5)] bg-clip-text text-transparent">trust.</span></h2>
            <p className="mt-4 font-editorial text-sm leading-relaxed text-[#A3AEC5]">
              No single number decides who you are. Reputation is assembled from independent evidence, each with its own weight.
            </p>
          </div>
          <div className="mt-12 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {[
              { n: "01", t: "Assessment evidence", d: "Timed, graded challenges with explanations and retake rules.", i: faGraduationCap },
              { n: "02", t: "Portfolio review", d: "Artefacts checked for ownership and technical depth.", i: faLayerGroup },
              { n: "03", t: "Structured interview", d: "Consistent question sets scored against a rubric.", i: faMicrophone },
              { n: "04", t: "Delivery history", d: "Milestones and approvals recorded per contract.", i: faCircleCheck },
              { n: "05", t: "Eligible reviews", d: "Only completed contracts can be reviewed.", i: faStar },
              { n: "06", t: "Verification status", d: "Reviewed credentials, never self-declared.", i: faFingerprint },
              { n: "07", t: "Platform conduct", d: "Moderation outcomes and audit-logged admin actions.", i: faShieldHalved },
            ].map((s, i) => (
              <Reveal key={s.n} delay={i * 0.04} className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-colors hover:border-accent/40 hover:bg-white/[0.06]">
                <div className="flex items-start justify-between">
                  <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/5 text-[#4DD9F2]">
                    <FontAwesomeIcon icon={s.i} className="h-3.5 w-3.5" />
                  </span>
                  <span className="font-display text-xs text-white/25">{s.n}</span>
                </div>
                <div className="mt-4 font-heading text-sm font-semibold">{s.t}</div>
                <p className="mt-2 text-[0.76rem] leading-relaxed text-[#A3AEC5]">{s.d}</p>
              </Reveal>
            ))}
            <Reveal delay={0.28} className="flex flex-col justify-between rounded-2xl border border-accent/30 bg-[linear-gradient(150deg,rgba(54,123,255,0.22),rgba(148,84,255,0.12))] p-5">
              <p className="font-heading text-sm font-semibold">See how the signals combine.</p>
              <Link href="/how-it-works#signals" className="mt-4 inline-flex items-center gap-2 font-ui text-xs font-semibold text-cyan">
                Open the standard <FontAwesomeIcon icon={faArrowRight} className="h-2.5 w-2.5" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 07 + 08 — ASSESSMENT & AI INTERVIEW */}
      <section className="section">
        <div className="shell grid gap-5 lg:grid-cols-2">
          <Reveal className="relative overflow-hidden rounded-[28px] border border-border">
            <CinematicMedia poster={scenes.designer.still} video={scenes.designer.video} alt={scenes.designer.alt} overlay="veil" className="min-h-[440px]" />
            <div className="relative flex min-h-[440px] flex-col justify-between p-7 text-white">
              <div>
                <span className="badge border-white/20 bg-white/10 text-white"><FontAwesomeIcon icon={faGraduationCap} className="h-2.5 w-2.5" /> Assessment center</span>
                <h3 className="mt-4 max-w-sm font-display text-3xl font-semibold leading-tight">Prove it once. Carry the proof everywhere.</h3>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/75">
                  Timed multiple-choice, coding and scenario challenges with automatic objective grading, per-question explanations and a permanent result in your Skill Passport.
                </p>
              </div>
              <div className="mt-8 rounded-2xl border border-white/15 bg-black/35 p-4 backdrop-blur-xl">
                <div className="flex items-center justify-between text-[0.7rem] text-white/70">
                  <span>JavaScript Fundamentals</span><span>18 / 20 correct</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
                  <div className="h-full w-[90%] rounded-full bg-[linear-gradient(90deg,#4DD9F2,#367BFF,#28B8F5)]" />
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-[0.7rem] text-white/60">Score 90 · passed</span>
                  <Link href="/assessments" className="inline-flex items-center gap-1.5 font-ui text-xs font-semibold text-cyan">
                    Browse assessments <FontAwesomeIcon icon={faArrowRight} className="h-2.5 w-2.5" />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="relative overflow-hidden rounded-[28px] border border-border">
            <CinematicMedia poster={scenes.interview.still} video={scenes.interview.video} alt={scenes.interview.alt} overlay="veil" className="min-h-[440px]" />
            <div className="relative flex min-h-[440px] flex-col justify-between p-7 text-white">
              <div>
                <span className="badge border-white/20 bg-white/10 text-white"><FontAwesomeIcon icon={faMicrophone} className="h-2.5 w-2.5" /> AI interview</span>
                <h3 className="mt-4 max-w-sm font-display text-3xl font-semibold leading-tight">A structured interview, not a gimmick.</h3>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/75">
                  Role-specific questions generated for your skill and level, answered in text, scored with written feedback. When no AI provider key is configured the session is clearly labelled demo mode.
                </p>
              </div>
              <div className="mt-8 rounded-2xl border border-white/15 bg-black/35 p-4 backdrop-blur-xl">
                <div className="flex h-10 items-end gap-1" aria-hidden>
                  {[28, 52, 38, 74, 44, 88, 60, 34, 68, 46, 82, 30, 56, 40, 72, 50, 62, 36, 78, 48].map((h, i) => (
                    <span key={i} className="flex-1 rounded-full bg-[linear-gradient(180deg,#4DD9F2,#28B8F5)] opacity-80" style={{ height: `${h}%` }} />
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[0.7rem] text-white/60">Answer 4 of 6 · senior React</span>
                  <Link href="/ai-interview" className="inline-flex items-center gap-1.5 font-ui text-xs font-semibold text-cyan">
                    Start a session <FontAwesomeIcon icon={faArrowRight} className="h-2.5 w-2.5" />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 09 — PORTFOLIO SHOWCASE */}
      <section className="relative overflow-hidden border-y border-border bg-midnight/50 py-24">
        <div className="shell">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <div className="eyebrow mb-4">Portfolio showcase</div>
              <h2 className="display-xl max-w-xl">Work that speaks <span className="gradient-text">before the interview.</span></h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              Case studies with live links, repositories and technical notes. Submitted by members, reviewed before they earn a verified badge.
            </p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-12">
            {[
              { img: scenes.portfolio.poster, title: "Commerce dashboard", tag: "Product design · React", span: "md:col-span-7", h: "h-[320px]" },
              { img: scenes.designer.poster, title: "Design system audit", tag: "Design systems", span: "md:col-span-5", h: "h-[320px]" },
              { img: scenes.abstract.poster, title: "Realtime infrastructure", tag: "Node · WebSockets", span: "md:col-span-5", h: "h-[240px]" },
              { img: scenes.collaboration.poster, title: "Team workflow platform", tag: "Full-stack", span: "md:col-span-7", h: "h-[240px]" },
            ].map((c, i) => (
              <Reveal key={c.title} delay={i * 0.06} className={cn("group relative overflow-hidden rounded-3xl border border-border", c.span)}>
                <img src={c.img} alt="" loading="lazy" className={cn("w-full object-cover transition-transform duration-[1.2s] group-hover:scale-105", c.h)} />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,6,8,0.05),rgba(5,6,8,0.85))]" />
                <div className="absolute inset-x-5 bottom-5 text-white">
                  <span className="badge border-white/20 bg-white/10 text-white">{c.tag}</span>
                  <div className="mt-2 font-heading text-lg font-semibold">{c.title}</div>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-8">
            <Link href="/dashboard/portfolio" className="btn btn-secondary">Build your portfolio <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" /></Link>
          </div>
        </div>
      </section>

      {/* 10 — HOW IT WORKS */}
      <section className="section">
        <div className="shell">
          <div className="mx-auto max-w-2xl text-center">
            <div className="eyebrow justify-center">How it works</div>
            <h2 className="display-xl mt-4">From capability to <span className="gradient-text">contract.</span></h2>
          </div>
          <div className="relative mt-12">
            <div className="absolute left-[19px] top-2 hidden h-[calc(100%-16px)] w-px bg-[linear-gradient(180deg,#367BFF,#28B8F5,transparent)] md:block" />
            <div className="grid gap-6 md:grid-cols-2 md:gap-x-16">
              {[
                { t: "Join FreelanceHub", d: "Create a freelancer or client account with a verified email." },
                { t: "Build your profile", d: "Add your headline, skills, rate and availability." },
                { t: "Demonstrate your skills", d: "Take assessments, build portfolio evidence, run an interview." },
                { t: "Discover opportunities", d: "Get matched to reviewed briefs that fit your evidence." },
                { t: "Complete contracts", d: "Work through milestones and submit deliverables in the workspace." },
                { t: "Build your reputation", d: "Eligible reviews from completed contracts compound over time." },
              ].map((s, i) => (
                <Reveal key={s.t} delay={i * 0.04} className="relative flex gap-5">
                  <span className="relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-border bg-surface font-display text-xs font-semibold text-accent">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="pb-2">
                    <h3 className="font-heading text-base font-semibold">{s.t}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{s.d}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 11 — FREELANCER vs CLIENT */}
      <section className="section border-y border-border bg-surface/30">
        <div className="shell grid gap-5 lg:grid-cols-2">
          {[
            {
              role: "For freelancers", title: "Build a reputation that travels with you.",
              points: ["Demonstrate ability with graded evidence", "Find opportunities matched to your skills", "Manage contracts and deliverables in one place", "Carry a shareable Skill Passport"],
              href: "/register?role=freelancer", cta: "Create a freelancer profile", img: scenes.talentA.poster, icon: faArrowTrendUp,
            },
            {
              role: "For clients", title: "Hire on evidence, not on promises.",
              points: ["Publish a brief that passes review", "Discover talent by verified skill", "Compare proposals and assessment scores", "Track delivery through milestones"],
              href: "/register?role=client", cta: "Start hiring", img: scenes.office.poster, icon: faUsers,
            },
          ].map((c, i) => (
            <Reveal key={c.role} delay={i * 0.08} className="group relative overflow-hidden rounded-[28px] border border-border bg-surface">
              <div className="relative h-52 overflow-hidden">
                <img src={c.img} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,6,8,0.15),rgba(5,6,8,0.9))]" />
                <div className="absolute inset-x-6 bottom-5 flex items-center gap-2 text-white">
                  <FontAwesomeIcon icon={c.icon} className="h-3.5 w-3.5 text-cyan" />
                  <span className="font-ui text-[0.68rem] font-semibold uppercase tracking-[0.18em]">{c.role}</span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-heading text-xl font-semibold">{c.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {c.points.map((p) => (
                    <li key={p} className="flex items-start gap-2.5 text-sm text-muted">
                      <FontAwesomeIcon icon={faCircleCheck} className="mt-1 h-3 w-3 shrink-0 text-mint" />
                      {p}
                    </li>
                  ))}
                </ul>
                <Link href={c.href} className="btn btn-secondary mt-6 w-full">{c.cta} <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" /></Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 12 — COMMUNITY */}
      <section className="section">
        <div className="shell grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal className="relative overflow-hidden rounded-[28px] border border-border">
            <img src={scenes.community.poster} alt={scenes.community.alt} loading="lazy" className="h-[420px] w-full object-cover" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,6,8,0.1),rgba(5,6,8,0.8))]" />
            <div className="absolute inset-x-6 bottom-6 grid grid-cols-3 gap-3">
              {[
                { k: "Spaces", v: "6" },
                { k: "Moderation", v: "On" },
                { k: "Reports", v: "Audited" },
              ].map((s) => (
                <div key={s.k} className="rounded-xl border border-white/15 bg-black/40 p-3 text-center backdrop-blur">
                  <div className="font-display text-lg font-semibold text-white">{s.v}</div>
                  <div className="text-[0.62rem] uppercase tracking-[0.14em] text-white/60">{s.k}</div>
                </div>
              ))}
            </div>
          </Reveal>
          <div>
            <div className="eyebrow mb-4">Community showcase</div>
            <h2 className="display-xl">A room full of people <span className="gradient-text">doing the work.</span></h2>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-muted">
              Development, design, blockchain, career growth, freelancing and collaboration. Ask for critique, share a case study, or find a collaborator — with reporting and moderation built in.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["Development", "Design", "Blockchain", "Career Growth", "Freelancing", "Collaboration"].map((s) => (
                <span key={s} className="badge badge-accent">{s}</span>
              ))}
            </div>
            <Link href="/community" className="btn btn-primary mt-7">Open the community <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" /></Link>
          </div>
        </div>
      </section>

      {/* 13 — TRUST & SAFETY */}
      <section className="section border-y border-border bg-midnight/50">
        <div className="shell">
          <div className="grid gap-8 md:grid-cols-3">
            {[
              { i: faShieldHalved, t: "Moderated briefs", d: "Every project is reviewed before publication; rejected briefs carry a reason visible to the client." },
              { i: faLock, t: "Server-side authorization", d: "Sessions are HTTP-only cookies; every private route checks ownership and role on the server." },
              { i: faFingerprint, t: "Audit-logged administration", d: "Admin actions on users, projects and payments are recorded for accountability." },
            ].map((t, i) => (
              <Reveal key={t.t} delay={i * 0.06} className="rounded-2xl border border-border bg-surface p-6">
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-surface-2 text-accent">
                  <FontAwesomeIcon icon={t.i} className="h-4 w-4" />
                </span>
                <h3 className="mt-4 font-heading text-base font-semibold">{t.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{t.d}</p>
              </Reveal>
            ))}
          </div>
          <p className="mt-6 flex items-center justify-center gap-2 text-center font-ui text-[0.72rem] text-muted">
            <FontAwesomeIcon icon={faLock} className="h-2.5 w-2.5" />
            Payments run in sandbox mode until a payment provider is configured. FreelanceHub X does not claim escrow protection.
          </p>
        </div>
      </section>

      {/* 14 — FINAL CTA */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <CinematicMedia
            poster={featureClips.finalCta.poster}
            video={featureClips.finalCta.video}
            posterAlt={scenes.abstract.still}
            alt=""
            overlay="veil"
          />
        </div>
        <div className="shell relative py-28 text-center text-white md:py-36">
          <div className="eyebrow justify-center text-white/60">Your move</div>
          <h2 className="mx-auto mt-5 max-w-4xl font-display text-[clamp(2.2rem,5.6vw,4.8rem)] font-bold uppercase leading-[0.95] tracking-[-0.04em]">
            Your next opportunity starts with{" "}
            <span className="bg-[linear-gradient(110deg,#4DD9F2,#367BFF_45%,#28B8F5)] bg-clip-text text-transparent">your skills.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-white/70">
            Join FreelanceHub X and replace guesswork with evidence — for your own work and for the people you hire.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/register" className="btn btn-primary btn-lg btn-shine">Join FreelanceHub X <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" /></Link>
            <Link href="/how-it-works" className="btn btn-secondary btn-lg border-white/25 bg-white/5 text-white hover:text-white">See how it works</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function SectionHead({ eyebrow, title, copy, href, cta }: { eyebrow: string; title: React.ReactNode; copy: string; href: string; cta: string }) {
  return (
    <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
      <div className="max-w-2xl">
        <div className="eyebrow mb-4">{eyebrow}</div>
        <h2 className="display-xl">{title}</h2>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">{copy}</p>
      </div>
      <Link href={href} className="group inline-flex shrink-0 items-center gap-2 font-ui text-sm font-semibold text-accent hover:text-accent-3">
        {cta}
        <span className="grid h-8 w-8 place-items-center rounded-full border border-border transition-colors group-hover:border-accent/50">
          <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
        </span>
      </Link>
    </div>
  );
}

function EmptyState({ title, body, href, cta }: { title: string; body: string; href: string; cta: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-border-strong bg-surface/40 px-8 py-14 text-center">
      <h3 className="font-heading text-lg font-semibold">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{body}</p>
      <Link href={href} className="btn btn-secondary mt-6">{cta}</Link>
    </div>
  );
}

function Hero({
  q, setQ, talent, projects, stats,
}: {
  q: string; setQ: (v: string) => void; talent?: Talent; projects: Project[]; stats: Record<string, number>;
}) {
  const reduced = useReducedMotion();
  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0">
        <CinematicMedia
          poster={scenes.hero.still}
          video={scenes.hero.video}
          posterAlt={scenes.abstract.still}
          alt={scenes.hero.alt}
          priority
          motion={false}
        />
      </div>
      <div className="pointer-events-none absolute inset-0 grid-lines opacity-[0.25]" />
      <div className="shell relative pb-20 pt-24 md:pb-28 md:pt-32 lg:pt-36">
        <motion.div
          initial={reduced ? undefined : { opacity: 0, y: 30 }}
          animate={reduced ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-4xl text-white"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 backdrop-blur">
            <span className="pulse-dot" />
            <span className="font-ui text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-white/80">
              Talent Without Boundaries
            </span>
          </div>

          <h1 className="display-hero mt-7 uppercase">
            The future of freelancing is built on{" "}
            <span className="bg-[linear-gradient(105deg,#4DD9F2_0%,#5B8DFF_38%,#28B8F5_72%,#F0ABFC_100%)] bg-clip-text text-transparent">
              real talent.
            </span>
          </h1>

          <p className="mt-7 max-w-xl font-editorial text-[0.98rem] leading-relaxed text-white/72 md:text-lg">
            Discover a smarter freelance marketplace where practical skills, verified portfolios and proven delivery connect exceptional talent with meaningful opportunities.
          </p>

          <form
            onSubmit={(e) => { e.preventDefault(); window.location.href = q.trim() ? `/projects?q=${encodeURIComponent(q.trim())}` : "/projects"; }}
            className="mt-8 flex max-w-xl items-center gap-2 rounded-full border border-white/15 bg-black/40 p-1.5 pl-5 backdrop-blur-xl"
          >
            <FontAwesomeIcon icon={faMagnifyingGlass} className="h-3.5 w-3.5 text-white/50" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search skills, projects or talent…"
              aria-label="Search the marketplace"
              className="min-w-0 flex-1 border-0 bg-transparent px-0 py-2 text-sm text-white placeholder:text-white/40 focus:shadow-none"
            />
            <button type="submit" className="btn btn-primary btn-sm btn-shine shrink-0">
              Search <FontAwesomeIcon icon={faArrowRight} className="h-2.5 w-2.5" />
            </button>
          </form>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href="/projects" className="btn btn-primary btn-shine">
              Explore Projects <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
            </Link>
            <Link href="/talent" className="btn btn-secondary border-white/20 bg-white/5 text-white hover:text-white">
              Discover Talent <FontAwesomeIcon icon={faUsers} className="h-3 w-3" />
            </Link>
          </div>
        </motion.div>

        {/* Floating evidence panel */}
        <div className="pointer-events-none absolute right-0 top-28 hidden w-[330px] xl:block">
          <motion.div
            initial={reduced ? undefined : { opacity: 0, x: 40, rotate: 2 }}
            animate={reduced ? undefined : { opacity: 1, x: 0, rotate: 0 }}
            transition={{ duration: 1, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto rounded-3xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between">
              <span className="font-ui text-[0.62rem] font-bold uppercase tracking-[0.16em] text-white/50">IBSAM — SKILL PASSPORT</span>
              <span className="badge border-mint/30 bg-mint/15 text-mint"><FontAwesomeIcon icon={faShieldHalved} className="h-2 w-2" /> evidence</span>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <img src={scenes.talentB.poster} alt="Muhammad Ibsam" className="h-11 w-11 rounded-full object-cover ring-2 ring-white/15" />
              <div>
                <div className="font-heading text-sm font-semibold text-white">Muhammad Ibsam</div>
                <div className="text-[0.7rem] text-white/55">Full-Stack Web Developer</div>
              </div>
            </div>
            <div className="mt-4 space-y-3 text-[0.7rem] text-white/65">
              <div>
                <div className="font-ui text-[0.6rem] uppercase tracking-[0.16em] text-white/45">Core technologies</div>
                <div className="mt-1 text-white/80">React.js · JavaScript · HTML5 · CSS3</div>
              </div>
              <div>
                <div className="font-ui text-[0.6rem] uppercase tracking-[0.16em] text-white/45">Backend &amp; database</div>
                <div className="mt-1 text-white/80">Node.js · MongoDB · Firebase · REST APIs</div>
              </div>
              <div>
                <div className="font-ui text-[0.6rem] uppercase tracking-[0.16em] text-white/45">Additional interest</div>
                <div className="mt-1 text-white/80">Blockchain &amp; Web3 Development</div>
              </div>
              <div className="flex items-center justify-between border-t border-white/10 pt-3">
                <span className="font-ui text-[0.6rem] uppercase tracking-[0.16em] text-white/45">Profile status</span>
                <span className="badge border-white/20 bg-white/10 text-white/80">Developer Profile</span>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
              <span className="text-[0.65rem] text-white/45">{stats.projects || 0} open briefs</span>
              <Link href="/skill-passport" className="inline-flex items-center gap-1.5 font-ui text-[0.68rem] font-semibold text-cyan">
                View passport <FontAwesomeIcon icon={faArrowRight} className="h-2 w-2" />
              </Link>
            </div>
          </motion.div>

          {projects[0] && (
            <motion.div
              initial={reduced ? undefined : { opacity: 0, x: 30 }}
              animate={reduced ? undefined : { opacity: 1, x: 0 }}
              transition={{ duration: 0.9, delay: 0.6 }}
              className="pointer-events-auto mt-3 rounded-2xl border border-white/12 bg-black/45 p-4 backdrop-blur-xl"
            >
              <div className="flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.14em] text-white/45">
                <FontAwesomeIcon icon={faBolt} className="h-2.5 w-2.5 text-cyan" /> New match
              </div>
              <div className="mt-1.5 font-heading text-[0.84rem] font-semibold text-white line-clamp-1">{projects[0].title}</div>
              <div className="mt-1 flex items-center justify-between text-[0.68rem] text-white/55">
                <span>{money(projects[0].budgetMin)} – {money(projects[0].budgetMax)}</span>
                <span className="capitalize">{projects[0].experienceLevel}</span>
              </div>
            </motion.div>
          )}
        </div>

        <div className="mt-14 grid max-w-3xl grid-cols-2 gap-6 border-t border-white/10 pt-6 sm:grid-cols-4">
          {[
            { l: "Verified talent", v: stats.verifiedTalent || 0 },
            { l: "Approved briefs", v: stats.projects || 0 },
            { l: "Assessments taken", v: stats.assessmentAttempts || 0 },
            { l: "Contracts delivered", v: stats.completedContracts || 0 },
          ].map((s) => (
            <div key={s.l}>
              <div className="font-display text-2xl font-semibold text-white"><Counter value={s.v} /></div>
              <div className="mt-1 font-ui text-[0.6rem] uppercase tracking-[0.16em] text-white/45">{s.l}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(180deg,transparent,var(--background))]" />
    </section>
  );
}
