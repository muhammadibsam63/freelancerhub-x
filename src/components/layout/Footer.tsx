import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faGithub, faLinkedin, faInstagram, faWhatsapp, faYoutube, faXTwitter,
} from "@fortawesome/free-brands-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { faArrowUp, faArrowUpRightFromSquare } from "@fortawesome/free-solid-svg-icons";
import { footerColumns, site } from "@/lib/site";
import { NewsletterForm } from "./NewsletterForm";

const socialIcons: Record<string, IconDefinition> = {
  github: faGithub,
  linkedin: faLinkedin,
  instagram: faInstagram,
  whatsapp: faWhatsapp,
  youtube: faYoutube,
  x: faXTwitter,
};

import { headers } from "next/headers";

export async function Footer() {
  const h = await headers();
  const pathname = h.get("x-pathname") || "";
  if (pathname.startsWith("/admin")) return null;
  const socials = site.socials.filter((s) => s.href);

  return (
    <footer className="relative mt-24 overflow-hidden border-t border-border bg-[#050608] text-[#F7F8FC]">
      <div className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,#367BFF,#28B8F5,#4DD9F2,transparent)]" />
      <div className="pointer-events-none absolute -left-40 top-0 h-[420px] w-[420px] rounded-full bg-accent/20 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 top-40 h-[520px] w-[520px] rounded-full bg-accent-3/20 blur-[140px]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.16]">
        <img src="/media/images/abstract-flow.jpg" alt="" className="h-full w-full object-cover" loading="lazy" />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(5,6,8,0.65),rgba(5,6,8,0.94))]" />

      <div className="shell relative">
        {/* Brand headline */}
        <div className="grid gap-10 border-b border-white/10 py-14 lg:grid-cols-[1.35fr_1fr] lg:items-end">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[linear-gradient(135deg,#367BFF,#367BFF_55%,#28B8F5)]">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden>
                  <path d="M5 5.5 12 12l-7 6.5M19 5.5 12 12l7 6.5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="font-display text-sm font-bold tracking-tight">FreelanceHub <span className="text-accent-3">X</span></span>
            </div>
            <h2 className="mt-6 max-w-2xl font-display text-[clamp(2.1rem,4.4vw,3.9rem)] font-bold uppercase leading-[0.98] tracking-[-0.04em]">
              Build your future on{" "}
              <span className="bg-[linear-gradient(110deg,#4DD9F2,#367BFF_40%,#28B8F5_85%)] bg-clip-text text-transparent">
                proven talent.
              </span>
            </h2>
            <p className="mt-5 max-w-lg font-editorial text-sm leading-relaxed text-[#A3AEC5]">
              Discover opportunities, demonstrate your skills and build a professional reputation through real work.
            </p>
          </div>

          <div className="lg:pl-10">
            <div className="font-ui text-[0.65rem] font-bold uppercase tracking-[0.2em] text-[#A3AEC5]">
              The Opportunity Dispatch
            </div>
            <p className="mt-3 max-w-sm font-editorial text-sm leading-relaxed text-[#A3AEC5]">
              Short, useful emails: new briefs, assessment windows and delivery standards. No noise.
            </p>
            <div className="mt-5 max-w-md [&_input]:bg-white/5 [&_input]:text-white [&_p]:text-[#7f8aa3] [&_div]:border-white/15 [&_div]:bg-white/5">
              <NewsletterForm compact />
            </div>
          </div>
        </div>

        {/* Link columns */}
        <div className="grid grid-cols-2 gap-8 border-b border-white/10 py-12 sm:grid-cols-3 lg:grid-cols-6">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <div className="font-heading text-sm font-semibold">Brand</div>
            <p className="mt-3 max-w-[230px] text-[0.78rem] leading-relaxed text-[#A3AEC5]">
              A merit-based freelancing ecosystem. Evidence over guesswork, delivery over promises.
            </p>
            <p className="mt-3 font-ui text-[0.68rem] uppercase tracking-[0.18em] text-[#4DD9F2]">
              {site.tagline}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {socials.map((s) => (
                <a
                  key={s.key}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={s.label}
                  title={s.label}
                  className="group grid h-9 w-9 place-items-center rounded-full border border-white/12 bg-white/5 text-[#A3AEC5] transition-all duration-300 hover:-translate-y-0.5 hover:border-transparent hover:bg-[linear-gradient(135deg,#367BFF,#28B8F5)] hover:text-white hover:shadow-[0_10px_24px_-10px_rgba(100,85,255,0.9)]"
                >
                  <FontAwesomeIcon icon={socialIcons[s.key]} className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>

          {footerColumns.map((col) => (
            <div key={col.title}>
              <div className="font-heading text-sm font-semibold">{col.title}</div>
              <ul className="mt-3 space-y-2">
                {col.links.map((l) => (
                  <li key={l.href + l.label}>
                    <Link
                      href={l.href}
                      className="group inline-flex items-start gap-1 text-[0.78rem] leading-relaxed text-[#A3AEC5] transition-colors hover:text-white"
                    >
                      <span className="border-b border-transparent transition-colors group-hover:border-accent-3/60">{l.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 py-6 font-ui text-[0.7rem] text-[#7f8aa3] md:flex-row">
          <p>© {new Date().getFullYear()} FreelanceHub X. Engineered by Muhammad Ibsam · IBSAM® TECH.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link href="/legal/privacy" className="hover:text-white">Privacy</Link>
            <Link href="/legal/terms" className="hover:text-white">Terms</Link>
            <Link href="/legal/cookies" className="hover:text-white">Cookies</Link>
            <Link href="/support#status" className="inline-flex items-center gap-1.5 hover:text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-mint" /> Status
            </Link>
            <a href="#" className="group inline-flex items-center gap-1.5 hover:text-white" aria-label="Back to top">
              Back to top
              <span className="grid h-6 w-6 place-items-center rounded-full border border-white/15 transition-colors group-hover:border-accent-3">
                <FontAwesomeIcon icon={faArrowUp} className="h-2.5 w-2.5" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
