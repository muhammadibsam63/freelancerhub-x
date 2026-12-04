import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faGlobe, faHandshake, faShieldHalved, faLightbulb, faUsers, faCode } from "@fortawesome/free-solid-svg-icons";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { scenes } from "@/lib/media";
import { site } from "@/lib/site";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div>
      <PageHero
        eyebrow="About FreelanceHub X"
        title={<>Talent without <span className="bg-[linear-gradient(110deg,#4DD9F2,#367BFF,#28B8F5)] bg-clip-text text-transparent">boundaries.</span></>}
        copy="FreelanceHub X is a talent infrastructure platform built on a simple belief: opportunity should follow demonstrated capability, not proximity, pedigree or luck."
        scene={scenes.collaboration}
        size="lg"
      >
        <Link href="/register" className="btn btn-primary btn-shine">Join the platform <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" /></Link>
        <Link href="/how-it-works" className="btn btn-secondary border-white/20 bg-white/5 text-white hover:text-white">How it works</Link>
      </PageHero>

      <section className="section">
        <div className="shell grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <div className="eyebrow mb-4">The thesis</div>
            <h2 className="display-lg">The freelance economy still runs on <span className="italic-editorial gradient-text">guesswork.</span></h2>
          </div>
          <div className="space-y-5 font-editorial text-[0.95rem] leading-relaxed text-muted">
            <p>
              A portfolio link can be impressive and still tell you very little. A five-star average can be earned in a category
              that no longer exists. Clients are asked to spend real budgets on the strength of a profile paragraph; freelancers
              are asked to prove themselves again for every new client.
            </p>
            <p>
              FreelanceHub X replaces that uncertainty with structured evidence: practical assessments with objective grading,
              portfolio artefacts that are actually reviewed, consistent interview rubrics, and delivery history recorded contract
              by contract.
            </p>
            <p className="border-l-2 border-accent pl-5 text-foreground">
              {site.statement} That is the whole product in three sentences.
            </p>
          </div>
        </div>
      </section>

      <section className="section border-y border-border bg-surface/40">
        <div className="shell">
          <div className="eyebrow mb-4">What we optimise for</div>
          <h2 className="display-lg max-w-2xl">Four principles that decide every feature.</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              { i: faLightbulb, t: "Evidence over claims", d: "If a credential is displayed, something verified it. No invented badges, no fabricated reviews." },
              { i: faGlobe, t: "Access over networks", d: "Discovery is driven by demonstrated skill, not who you already know or where you studied." },
              { i: faHandshake, t: "Clarity over speed", d: "Briefs are reviewed before publication. Contracts record milestones and approvals." },
              { i: faShieldHalved, t: "Privacy by default", d: "Authorization is enforced on the server; private conversations stay private." },
            ].map((p, i) => (
              <Reveal key={p.t} delay={i * 0.06} className="card p-6">
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-surface-2 text-accent">
                  <FontAwesomeIcon icon={p.i} className="h-4 w-4" />
                </span>
                <h3 className="mt-4 font-heading text-base font-semibold">{p.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{p.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell grid items-center gap-10 lg:grid-cols-2">
          <Reveal className="overflow-hidden rounded-[28px] border border-border">
            <img src={scenes.office.poster} alt={scenes.office.alt} className="h-[380px] w-full object-cover" loading="lazy" />
          </Reveal>
          <div>
            <div className="eyebrow mb-4">Founder</div>
            <h2 className="display-lg">Built by a developer, for people who build.</h2>
            <p className="mt-5 font-editorial text-sm leading-relaxed text-muted">
              FreelanceHub X is designed and engineered by Muhammad Ibsam at IBSAM® TECH. The platform is written as a real
              production system — MongoDB persistence, server-side authorization, audited admin actions — not a portfolio mockup.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {site.socials.filter((s) => s.href).map((s) => (
                <a key={s.key} href={s.href} target="_blank" rel="noreferrer noopener" className="btn btn-secondary btn-sm">
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section border-t border-border bg-[#050608] text-white">
        <div className="shell text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#367BFF,#28B8F5)]">
            <FontAwesomeIcon icon={faCode} className="h-5 w-5" />
          </div>
          <h2 className="display-lg mx-auto mt-6 max-w-2xl">A marketplace should feel like infrastructure, not a lottery.</h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/65">
            Create an account, build your evidence and start working with people who can see what you can actually do.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/register?role=freelancer" className="btn btn-primary btn-shine">Create a freelancer profile</Link>
            <Link href="/register?role=client" className="btn btn-secondary border-white/20 bg-white/5 text-white hover:text-white">
              <FontAwesomeIcon icon={faUsers} className="h-3 w-3" /> Hire talent
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
