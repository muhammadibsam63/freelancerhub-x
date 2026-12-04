import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faBookOpen,
  faBrain,
  faBriefcase,
  faFileLines,
  faGraduationCap,
  faHeadset,
  faMicrophone,
  faScaleBalanced,
  faShieldHalved,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { PageHero } from "@/components/layout/PageHero";
import { scenes } from "@/lib/media";

const PLAYBOOKS = [
  {
    icon: faScaleBalanced,
    title: "The evaluation standard",
    copy: "How assessments, portfolio review, interviews and delivery history combine into a single trust profile.",
    href: "/how-it-works",
    tag: "Foundation",
  },
  {
    icon: faGraduationCap,
    title: "Assessment guide",
    copy: "Timing, grading, retake rules and what your score does — and does not — prove to a client.",
    href: "/assessments",
    tag: "Proof",
  },
  {
    icon: faMicrophone,
    title: "AI interview guide",
    copy: "How structured interviews are generated, scored against a rubric and stored in your passport.",
    href: "/ai-interview",
    tag: "Proof",
  },
  {
    icon: faShieldHalved,
    title: "Trust & safety",
    copy: "Verification levels, review eligibility, dispute handling and how admin actions are audited.",
    href: "/trust",
    tag: "Safety",
  },
  {
    icon: faBookOpen,
    title: "Academy",
    copy: "Guidance for building a portfolio that survives review and a profile clients can act on.",
    href: "/academy",
    tag: "Growth",
  },
  {
    icon: faHeadset,
    title: "Support desk",
    copy: "Open a ticket, track its status and read the answers to the questions we are asked most.",
    href: "/support",
    tag: "Help",
  },
];

const TRACKS = [
  {
    title: "For freelancers",
    icon: faUser,
    links: [
      { label: "Create a profile clients can verify", href: "/register?role=freelancer" },
      { label: "Take a skill assessment", href: "/assessments" },
      { label: "Build your Skill Passport", href: "/skill-passport" },
      { label: "See the workspace you would use", href: "/how-it-works" },
      { label: "Join the community", href: "/community" },
    ],
  },
  {
    title: "For clients",
    icon: faBriefcase,
    links: [
      { label: "Browse approved project briefs", href: "/projects" },
      { label: "Search talent by evidence", href: "/talent" },
      { label: "Understand the hiring flow", href: "/how-it-works" },
      { label: "Review payments and sandbox limits", href: "/trust" },
      { label: "Talk to support", href: "/support" },
    ],
  },
];

export const metadata = {
  title: "Resources",
  description:
    "Playbooks and guides for the FreelanceHub X evaluation standard, assessments, interviews, trust and support.",
};

export default function ResourcesPage() {
  return (
    <div className="pb-20">
      <PageHero
        eyebrow="Resources"
        title={
          <>
            The playbooks behind <span className="gradient-text">the platform.</span>
          </>
        }
        copy="Every guide here describes behaviour that actually exists in FreelanceHub X — no aspirational features, no invented numbers. Follow a track or open a specific playbook."
        scene={scenes.community}
        size="md"
      >
        <Link href="/how-it-works" className="btn btn-primary btn-shine">
          Start with the standard <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
        </Link>
        <Link href="/support" className="btn btn-secondary border-white/20 bg-white/5 text-white hover:text-white">
          Open the support desk
        </Link>
      </PageHero>

      <section className="section">
        <div className="shell">
          <div className="eyebrow mb-5">Playbooks</div>
          <h2 className="display-lg max-w-2xl">Six guides that explain exactly how evidence is built.</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {PLAYBOOKS.map((p) => (
              <Link key={p.href} href={p.href} className="card card-hover group flex flex-col p-6">
                <div className="flex items-start justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl border border-border bg-surface-2 text-accent">
                    <FontAwesomeIcon icon={p.icon} className="h-4 w-4" />
                  </span>
                  <span className="badge">{p.tag}</span>
                </div>
                <h3 className="mt-5 font-heading text-lg font-semibold">{p.title}</h3>
                <p className="mt-2 flex-1 text-[0.85rem] leading-relaxed text-muted">{p.copy}</p>
                <span className="mt-5 inline-flex items-center gap-2 font-ui text-[0.78rem] font-semibold text-accent">
                  Open guide
                  <FontAwesomeIcon
                    icon={faArrowRight}
                    className="h-2.5 w-2.5 transition-transform group-hover:translate-x-1"
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section border-y border-border bg-midnight/40">
        <div className="shell grid gap-6 lg:grid-cols-2">
          {TRACKS.map((track) => (
            <div key={track.title} className="panel p-7">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[linear-gradient(135deg,rgba(54,123,255,0.22),rgba(148,84,255,0.18))] text-accent">
                  <FontAwesomeIcon icon={track.icon} className="h-4 w-4" />
                </span>
                <h3 className="font-heading text-xl font-semibold">{track.title}</h3>
              </div>
              <ul className="mt-5 space-y-1">
                {track.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="group flex items-center justify-between gap-4 rounded-xl px-3 py-2.5 text-[0.86rem] text-muted transition-colors hover:bg-surface-2/60 hover:text-foreground"
                    >
                      {l.label}
                      <FontAwesomeIcon
                        icon={faArrowRight}
                        className="h-2.5 w-2.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { icon: faFileLines, t: "Legal", d: "Privacy, terms and cookie policy.", href: "/legal/privacy", cta: "Privacy policy" },
              { icon: faBrain, t: "Skill Passport", d: "What a passport contains and who can see it.", href: "/skill-passport", cta: "View passports" },
              { icon: faHeadset, t: "Contact", d: "Tickets are stored and answered in the support desk.", href: "/support", cta: "Get help" },
            ].map((c) => (
              <div key={c.t} className="card p-6">
                <FontAwesomeIcon icon={c.icon} className="h-4 w-4 text-accent" />
                <h3 className="mt-4 font-heading text-base font-semibold">{c.t}</h3>
                <p className="mt-1.5 text-[0.82rem] leading-relaxed text-muted">{c.d}</p>
                <Link href={c.href} className="mt-4 inline-flex items-center gap-1.5 font-ui text-[0.78rem] font-semibold text-accent">
                  {c.cta} <FontAwesomeIcon icon={faArrowRight} className="h-2.5 w-2.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
