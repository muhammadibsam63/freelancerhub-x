import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faShieldHalved, faLock, faFingerprint, faScaleBalanced, faUserShield,
  faCircleCheck, faFlag, faArrowRight, faFileShield,
} from "@fortawesome/free-solid-svg-icons";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { scenes } from "@/lib/media";

export const metadata = { title: "Trust & Safety" };

export default function TrustPage() {
  return (
    <div>
      <PageHero
        eyebrow="Trust & safety"
        title={<>Trust is a system, <span className="bg-[linear-gradient(110deg,#4DD9F2,#367BFF,#28B8F5)] bg-clip-text text-transparent">not a badge.</span></>}
        copy="Moderation, server-side authorization, auditable administration and honest disclosure of what is and is not protected."
        scene={scenes.abstract}
      />

      <section className="section">
        <div className="shell grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            { i: faShieldHalved, t: "Project moderation", d: "Briefs enter a pending state. An administrator approves or rejects them with a reason stored on the record. Only approved briefs appear in the marketplace." },
            { i: faLock, t: "Authorization on the server", d: "Sessions are signed JWTs in HTTP-only cookies. Private endpoints re-check the session and resource ownership on every request." },
            { i: faFingerprint, t: "Verification review", d: "Identity, portfolio and skill verification requests are reviewed by a human. Rejections include a reviewer note." },
            { i: faScaleBalanced, t: "Dispute workflow", d: "Either party can raise a dispute on a contract. Status moves through open, investigating and resolved with a written resolution." },
            { i: faFlag, t: "Community reporting", d: "Posts can be reported. Reports increment a counter visible to moderators, who can hide or lock a thread." },
            { i: faUserShield, t: "Audited admin actions", d: "Administrative actions on users, projects and contracts are written to an activity log with the acting account." },
          ].map((x, i) => (
            <Reveal key={x.t} delay={i * 0.05} className="card p-6">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-surface-2 text-accent">
                <FontAwesomeIcon icon={x.i} className="h-4 w-4" />
              </span>
              <h2 className="mt-4 font-heading text-base font-semibold">{x.t}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{x.d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="verification" className="section border-y border-border bg-midnight/50">
        <div className="shell grid gap-10 lg:grid-cols-2">
          <div>
            <div className="eyebrow mb-4">Verification center</div>
            <h2 className="display-lg">Four states. No shortcuts.</h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              A portfolio item or profile never jumps straight from unverified to verified. The status is visible on the record,
              and the reviewer note explains the decision.
            </p>
            <div className="mt-8 space-y-3">
              {[
                { s: "Pending", d: "Submitted and queued for review." },
                { s: "Under review", d: "An administrator is checking ownership and depth." },
                { s: "Approved / human reviewed", d: "Evidence checked; the badge can be displayed." },
                { s: "Rejected", d: "The reviewer note states what evidence was missing." },
              ].map((x, i) => (
                <div key={x.s} className="flex items-start gap-4 rounded-xl border border-border bg-surface p-4">
                  <span className="font-display text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <div className="font-ui text-sm font-semibold">{x.s}</div>
                    <div className="text-[0.8rem] text-muted">{x.d}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <Reveal className="card p-7">
            <FontAwesomeIcon icon={faFileShield} className="h-6 w-6 text-accent" />
            <h3 className="mt-4 font-heading text-lg font-semibold">What we disclose</h3>
            <ul className="mt-4 space-y-3 text-sm text-muted">
              {[
                "Payments are recorded in a sandbox ledger until a provider is configured; no charge is claimed.",
                "AI interviews fall back to a labelled demo mode when no provider key exists.",
                "Homepage figures are database counts, so a new platform honestly shows small numbers.",
                "Verification badges appear only when a profile record is marked verified by review.",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <FontAwesomeIcon icon={faCircleCheck} className="mt-1 h-3 w-3 shrink-0 text-mint" />
                  {t}
                </li>
              ))}
            </ul>
            <Link href="/support" className="btn btn-secondary mt-6">Contact the safety team <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" /></Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
