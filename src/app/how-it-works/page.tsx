import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight, faUserPlus, faIdCard, faGraduationCap, faMicrophone,
  faCompass, faFileSignature, faHandshake, faCircleCheck, faStar,
  faShieldHalved, faFingerprint, faLayerGroup, faScaleBalanced,
} from "@fortawesome/free-solid-svg-icons";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { scenes } from "@/lib/media";

export const metadata = { title: "How It Works" };

const freelancerSteps = [
  { i: faUserPlus, t: "Join FreelanceHub", d: "Register with a verified email. Sessions are HTTP-only cookies — nothing sensitive is kept in the browser." },
  { i: faIdCard, t: "Build your profile", d: "Headline, skills, rate, availability and location. Completion is calculated from real fields, not a placeholder." },
  { i: faGraduationCap, t: "Take assessments", d: "Timed, graded challenges. Results, explanations and retake history stay attached to your account." },
  { i: faMicrophone, t: "Run a structured interview", d: "Skill-specific questions scored against a rubric, with a written report you can share." },
  { i: faCompass, t: "Get matched and apply", d: "Recommendations are scored against your skills, evidence and availability — with the reasons shown." },
  { i: faFileSignature, t: "Deliver under contract", d: "Milestones, tasks and deliverables live in a shared workspace. The client approves each stage." },
  { i: faStar, t: "Earn eligible reviews", d: "Only completed contracts can be reviewed, so reputation means something." },
];

const clientSteps = [
  { i: faFileSignature, t: "Draft a project brief", d: "Scope, skills, budget range, duration and experience level. Drafts are private until submitted." },
  { i: faShieldHalved, t: "Platform review", d: "An administrator approves or rejects the brief with a reason. Only approved briefs are discoverable." },
  { i: faLayerGroup, t: "Review proposals", d: "Compare bids, delivery windows and freelancer evidence — including assessment scores." },
  { i: faHandshake, t: "Award a contract", d: "Awarding accepts that proposal, rejects the rest and creates a contract with milestones." },
  { i: faCircleCheck, t: "Approve delivery", d: "Freelancers submit deliverables; you approve, request revisions, or raise a dispute." },
  { i: faStar, t: "Review the collaboration", d: "Leave an eligible review once the contract is complete." },
];

export default function HowItWorksPage() {
  return (
    <div>
      <PageHero
        eyebrow="How it works"
        title={<>Merit, made <span className="bg-[linear-gradient(110deg,#4DD9F2,#367BFF,#28B8F5)] bg-clip-text text-transparent">operational.</span></>}
        copy="Two journeys, one standard. Freelancers build evidence; clients hire against it. Every step below is implemented in the product, not aspirational copy."
        scene={scenes.office}
        size="lg"
      >
        <Link href="/register" className="btn btn-primary btn-shine">Create an account <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" /></Link>
        <Link href="/assessments" className="btn btn-secondary border-white/20 bg-white/5 text-white hover:text-white">Browse assessments</Link>
      </PageHero>

      <section className="section">
        <div className="shell grid gap-12 lg:grid-cols-2">
          {[
            { title: "For freelancers", steps: freelancerSteps, accent: "from-accent to-accent-2" },
            { title: "For clients", steps: clientSteps, accent: "from-accent-2 to-accent-3" },
          ].map((col) => (
            <div key={col.title}>
              <div className="mb-8 flex items-center gap-3">
                <span className={`h-8 w-1 rounded-full bg-gradient-to-b ${col.accent}`} />
                <h2 className="font-heading text-xl font-semibold">{col.title}</h2>
              </div>
              <ol className="relative space-y-6 border-l border-border pl-7">
                {col.steps.map((s, i) => (
                  <Reveal key={s.t} delay={i * 0.04} className="relative">
                    <span className="absolute -left-[43px] grid h-8 w-8 place-items-center rounded-full border border-border bg-surface text-accent">
                      <FontAwesomeIcon icon={s.i} className="h-3 w-3" />
                    </span>
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-[0.65rem] text-muted">{String(i + 1).padStart(2, "0")}</span>
                      <h3 className="font-heading text-base font-semibold">{s.t}</h3>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.d}</p>
                  </Reveal>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      <section id="signals" className="section border-y border-border bg-[#050608] text-white">
        <div className="shell">
          <div className="max-w-2xl">
            <div className="eyebrow text-white/50">Evaluation standards</div>
            <h2 className="display-xl mt-4">The seven signals behind every profile.</h2>
            <p className="mt-4 text-sm leading-relaxed text-white/65">
              Signals are independent. A weak assessment score does not erase a strong delivery record, and a verified badge is
              never purchased — it is granted after human review of submitted evidence.
            </p>
          </div>
          <div className="mt-12 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {[
              { i: faGraduationCap, t: "Assessment evidence", d: "Objective grading with a stored score, total and per-question result.", w: "High weight" },
              { i: faLayerGroup, t: "Portfolio evidence", d: "Review status moves from pending to human reviewed only after checking.", w: "High weight" },
              { i: faMicrophone, t: "Interview report", d: "Skill, difficulty, question-level scores and an overall report.", w: "Medium weight" },
              { i: faCircleCheck, t: "Delivery history", d: "Approved deliverables and completed contracts.", w: "High weight" },
              { i: faStar, t: "Eligible reviews", d: "Only reviews tied to a completed contract are counted.", w: "Medium weight" },
              { i: faFingerprint, t: "Verification status", d: "Identity and portfolio requests reviewed by an administrator.", w: "Trust flag" },
              { i: faScaleBalanced, t: "Conduct record", d: "Moderation outcomes and dispute resolutions, all audit logged.", w: "Trust flag" },
            ].map((s, i) => (
              <Reveal key={s.t} delay={i * 0.04} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <div className="flex items-center justify-between">
                  <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/5 text-[#4DD9F2]">
                    <FontAwesomeIcon icon={s.i} className="h-3.5 w-3.5" />
                  </span>
                  <span className="badge border-white/10 bg-white/5 text-white/60">{s.w}</span>
                </div>
                <h3 className="mt-4 font-heading text-sm font-semibold">{s.t}</h3>
                <p className="mt-1.5 text-[0.78rem] leading-relaxed text-white/60">{s.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <h2 className="display-lg">What the platform will not do.</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { t: "Claim escrow protection", d: "Payments run through a sandbox ledger until a real provider is configured. We do not advertise protection we cannot back." },
              { t: "Invent reputation", d: "Counts on the homepage come from the database. Empty collections show zero." },
              { t: "Fake an AI interview", d: "Without an AI provider key the interview runs in a clearly labelled demo mode." },
            ].map((x) => (
              <Reveal key={x.t} className="card p-6">
                <h3 className="font-heading text-base font-semibold">{x.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{x.d}</p>
              </Reveal>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/projects" className="btn btn-primary">Explore projects <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" /></Link>
            <Link href="/trust" className="btn btn-secondary">Trust & safety</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
