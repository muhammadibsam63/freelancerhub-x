import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight, faGraduationCap, faBookOpen, faMicrophone, faCode,
  faPalette, faArrowTrendUp, faLayerGroup, faCheck,
} from "@fortawesome/free-solid-svg-icons";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { scenes } from "@/lib/media";

export const metadata = { title: "Academy" };

const tracks = [
  {
    icon: faCode, title: "Assessment preparation", tag: "Engineering",
    body: "Understand how timed challenges are scored, how partial credit works, and how to structure an answer under time pressure.",
    points: ["Read the rubric before starting", "Manage the clock across questions", "Review explanations after every attempt"],
    href: "/assessments",
  },
  {
    icon: faPalette, title: "Portfolio that survives review", tag: "Design",
    body: "A case study is not a screenshot. Learn the structure reviewers look for: problem, constraints, decisions, outcome, evidence.",
    points: ["State the problem and constraints", "Explain decisions, not just visuals", "Link the live artefact and repository"],
    href: "/dashboard/portfolio",
  },
  {
    icon: faMicrophone, title: "Structured interview practice", tag: "Communication",
    body: "Prepare for skill-specific interviews with consistent answer structures and honest scoring against a rubric.",
    points: ["Answer the question that was asked", "Name trade-offs explicitly", "Keep examples concrete and short"],
    href: "/ai-interview",
  },
  {
    icon: faLayerGroup, title: "Delivery and contracts", tag: "Operations",
    body: "Milestones, deliverables and revision requests — how to keep a contract clean and avoid disputes.",
    points: ["Agree scope in writing", "Submit deliverables with notes", "Respond to revisions within the window"],
    href: "/how-it-works",
  },
  {
    icon: faArrowTrendUp, title: "Pricing your work", tag: "Business",
    body: "Move from hourly guessing to value-based proposals supported by assessment evidence and delivery history.",
    points: ["Anchor on outcomes, not hours", "Price the risk you are absorbing", "Raise rates after proven delivery"],
    href: "/dashboard/growth",
  },
  {
    icon: faGraduationCap, title: "Career growth in public", tag: "Strategy",
    body: "Build a visible body of evidence: share case studies, contribute to the community, and keep your passport current.",
    points: ["Publish one case study per month", "Answer questions in your space", "Keep verification requests current"],
    href: "/community",
  },
];

export default function AcademyPage() {
  return (
    <div>
      <PageHero
        eyebrow="FreelanceHub Academy"
        title={<>Learn the standard, <span className="bg-[linear-gradient(110deg,#4DD9F2,#367BFF,#28B8F5)] bg-clip-text text-transparent">then exceed it.</span></>}
        copy="Practical guides written against the same rubric the platform uses. No motivational filler — just how the evaluation works and how to prepare for it."
        scene={scenes.designer}
      />

      <section id="assessment-prep" className="section">
        <div className="shell">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="eyebrow mb-3">Tracks</div>
              <h2 className="display-lg">Six tracks. One evidence standard.</h2>
            </div>
            <Link href="/assessments" className="btn btn-secondary">Open the assessment center <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" /></Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {tracks.map((t, i) => (
              <Reveal key={t.title} delay={i * 0.05} className="card card-hover flex flex-col p-6">
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-surface-2 text-accent">
                    <FontAwesomeIcon icon={t.icon} className="h-4 w-4" />
                  </span>
                  <span className="badge">{t.tag}</span>
                </div>
                <h3 className="mt-4 font-heading text-base font-semibold">{t.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{t.body}</p>
                <ul className="mt-4 space-y-2">
                  {t.points.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-[0.8rem] text-muted">
                      <FontAwesomeIcon icon={faCheck} className="mt-1 h-2.5 w-2.5 shrink-0 text-mint" />{p}
                    </li>
                  ))}
                </ul>
                <Link href={t.href} className="mt-5 inline-flex items-center gap-2 font-ui text-xs font-semibold text-accent hover:text-accent-3">
                  Start track <FontAwesomeIcon icon={faArrowRight} className="h-2.5 w-2.5" />
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section border-y border-border bg-midnight/50">
        <div className="shell grid items-center gap-10 lg:grid-cols-2">
          <div className="overflow-hidden rounded-3xl border border-border">
            <img src={scenes.interview.poster} alt="Interview studio" className="h-[340px] w-full object-cover" loading="lazy" />
          </div>
          <div>
            <div className="eyebrow mb-4">Assessment prep</div>
            <h2 className="display-lg">How a timed assessment is actually graded.</h2>
            <div className="mt-6 space-y-4">
              {[
                { t: "Objective scoring", d: "Multiple-choice answers are compared to the stored correct index. You see the score, total and percentage immediately." },
                { t: "Time is recorded", d: "The attempt stores how long you took, so the platform can distinguish a fast pass from a struggle." },
                { t: "History is kept", d: "Every completed attempt stays on your record. Retakes are allowed but do not erase earlier evidence." },
                { t: "No hidden penalties", d: "There is no negative marking. Answer every question, then review explanations." },
              ].map((x) => (
                <div key={x.t} className="flex gap-3">
                  <FontAwesomeIcon icon={faBookOpen} className="mt-1 h-3.5 w-3.5 shrink-0 text-accent" />
                  <div>
                    <div className="font-ui text-sm font-semibold">{x.t}</div>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted">{x.d}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/assessments" className="btn btn-primary mt-7">Take an assessment <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
