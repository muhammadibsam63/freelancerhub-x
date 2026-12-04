import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/PageHero";
import { scenes } from "@/lib/media";

const docs: Record<string, { title: string; intro: string; sections: { h: string; p: string }[] }> = {
  privacy: {
    title: "Privacy Policy",
    intro: "What FreelanceHub X stores, why it stores it, and what is never exposed publicly.",
    sections: [
      { h: "Account data", p: "We store your name, email address, a bcrypt password hash, your role and account status. Passwords are never stored in plain text and are never returned by an API." },
      { h: "Professional data", p: "Freelancer profiles, portfolio items, assessment attempts, interview reports and contract records are stored in MongoDB and used to operate the marketplace." },
      { h: "Public passport", p: "A shared Skill Passport exposes your professional evidence only. Email address, account role and private conversations are excluded." },
      { h: "Cookies", p: "A single HTTP-only session cookie holds a signed token used to authenticate requests. It is not readable by JavaScript and is not used for advertising." },
      { h: "Third parties", p: "Email, media and AI providers are only contacted when their credentials are configured. No analytics or advertising trackers are bundled by default." },
      { h: "Your controls", p: "You can request correction or deletion of your account data through the support center. Administrative actions on records are audit logged." },
    ],
  },
  terms: {
    title: "Terms of Service",
    intro: "The rules for using FreelanceHub X as a freelancer, client or administrator.",
    sections: [
      { h: "Accounts", p: "You are responsible for the accuracy of your profile and for keeping your credentials secure. One person may not operate multiple accounts to manipulate reviews." },
      { h: "Marketplace conduct", p: "Project briefs are reviewed before publication. Briefs that are misleading, illegal or abusive are rejected with a recorded reason." },
      { h: "Evidence and verification", p: "Assessment results and verification statuses may not be fabricated. Submitting another person's work as portfolio evidence is grounds for removal." },
      { h: "Contracts", p: "Contracts record milestones, deliverables and approvals. Both parties are expected to honour agreed scope and respond to revision requests in good faith." },
      { h: "Payments", p: "Payments operate in a sandbox ledger until a payment provider is configured. FreelanceHub X does not act as an escrow agent and makes no protection guarantee." },
      { h: "Moderation", p: "We may suspend accounts or remove content that violates these terms. Material moderation decisions are recorded in the admin activity log." },
    ],
  },
  cookies: {
    title: "Cookie Policy",
    intro: "The short version: one essential cookie, no advertising trackers.",
    sections: [
      { h: "Session cookie", p: "Named `session`, HTTP-only, SameSite=Lax, valid for seven days. It stores a signed JWT identifying your account so server routes can authorize requests." },
      { h: "Theme preference", p: "Your light or dark preference is stored locally in the browser by the theme provider. It is not sent to the server." },
      { h: "No tracking", p: "The default build includes no advertising, fingerprinting or third-party analytics cookies." },
      { h: "Removing cookies", p: "Clearing cookies signs you out. Signing out through the interface deletes the session cookie immediately." },
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(docs).map((slug) => ({ slug }));
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = docs[slug];
  if (!doc) notFound();

  return (
    <div>
      <PageHero eyebrow="Legal" title={doc.title} copy={doc.intro} scene={scenes.abstract} size="sm" />
      <section className="section">
        <div className="shell grid gap-10 lg:grid-cols-[220px_1fr]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="eyebrow mb-4">On this page</div>
            <ul className="space-y-2">
              {doc.sections.map((s, i) => (
                <li key={s.h}>
                  <a href={`#s-${i}`} className="text-sm text-muted hover:text-accent">{s.h}</a>
                </li>
              ))}
            </ul>
            <div className="mt-6 border-t border-border pt-4">
              {Object.entries(docs).filter(([k]) => k !== slug).map(([k, d]) => (
                <Link key={k} href={`/legal/${k}`} className="block py-1 text-sm text-muted hover:text-accent">{d.title}</Link>
              ))}
            </div>
          </aside>
          <article className="max-w-3xl space-y-8">
            {doc.sections.map((s, i) => (
              <section key={s.h} id={`s-${i}`} className="scroll-mt-24">
                <h2 className="font-heading text-lg font-semibold">{s.h}</h2>
                <p className="mt-2 font-editorial text-[0.92rem] leading-relaxed text-muted">{s.p}</p>
              </section>
            ))}
            <p className="border-t border-border pt-6 text-xs text-muted">
              Last updated {new Date().toLocaleDateString("en-GB", { year: "numeric", month: "long" })}. Questions? <Link href="/support" className="text-accent">Contact support</Link>.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
