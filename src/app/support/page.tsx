"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleQuestion, faPaperPlane, faHeadset, faShieldHalved,
  faChevronDown, faCircleCheck, faArrowRight, faClock, faEnvelope,
} from "@fortawesome/free-solid-svg-icons";
import { PageHero } from "@/components/layout/PageHero";
import { scenes } from "@/lib/media";
import { cn } from "@/lib/utils";

const FAQS = [
  { q: "How does project review work?", a: "Every brief enters a pending state. An administrator approves or rejects it with a reason stored on the project. Only approved briefs appear in the marketplace." },
  { q: "Do I need to take an assessment to apply?", a: "No. Assessments strengthen your evidence and improve matching, but applying to a project only requires an account and a proposal." },
  { q: "Are payments protected?", a: "Not yet. Payments are recorded in a sandbox ledger until a real provider is configured. FreelanceHub X does not claim escrow protection." },
  { q: "How is the AI interview scored?", a: "Questions are generated for your skill and difficulty and answers are scored per question with written feedback. Without an AI provider key, the session runs in a clearly labelled demo mode." },
  { q: "How do I become verified?", a: "Submit a verification request with evidence from your dashboard. An administrator reviews it and marks the record approved or rejected with a note." },
  { q: "Can I share my Skill Passport?", a: "Yes. Your passport has a public URL showing professional evidence only — never your email or private messages." },
];

export default function SupportPage() {
  const [open, setOpen] = useState<number | null>(0);
  const [me, setMe] = useState<{ id: string; name: string } | null>(null);
  const [form, setForm] = useState({ subject: "", message: "", priority: "medium" });
  const [state, setState] = useState<"idle" | "loading" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const [tickets, setTickets] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => {
      setMe(d.user);
      if (d.user) fetch("/api/support").then((r) => r.json()).then((t) => setTickets(t.tickets || [])).catch(() => {});
    }).catch(() => {});
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("loading"); setError("");
    const res = await fetch("/api/support", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) { setState("error"); setError(data.error || "Could not submit ticket."); return; }
    setState("sent");
    setTickets((t) => [data.ticket, ...t]);
    setForm({ subject: "", message: "", priority: "medium" });
  }

  return (
    <div>
      <PageHero
        eyebrow="Help center"
        title={<>Get a real <span className="bg-[linear-gradient(110deg,#4DD9F2,#367BFF,#28B8F5)] bg-clip-text text-transparent">answer.</span></>}
        copy="Tickets are stored against your account and visible to administrators. No chatbot loop, no disappearing forms."
        scene={scenes.office}
        size="md"
      >
        <a href="#contact" className="btn btn-primary btn-shine"><FontAwesomeIcon icon={faPaperPlane} className="h-3 w-3" /> Open a ticket</a>
        <a href="#faq" className="btn btn-secondary border-white/20 bg-white/5 text-white hover:text-white">Read the FAQs</a>
      </PageHero>

      <div className="shell grid gap-8 py-12 lg:grid-cols-[1fr_400px]">
        <div>
          <section id="faq" className="scroll-mt-24">
            <div className="eyebrow mb-3">FAQ</div>
            <h2 className="display-lg">The questions we get most.</h2>
            <div className="mt-6 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
              {FAQS.map((f, i) => (
                <div key={f.q}>
                  <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left" aria-expanded={open === i}>
                    <span className="font-ui text-sm font-medium">{f.q}</span>
                    <FontAwesomeIcon icon={faChevronDown} className={cn("h-3 w-3 shrink-0 text-muted transition-transform", open === i && "rotate-180")} />
                  </button>
                  {open === i && <p className="px-5 pb-5 text-sm leading-relaxed text-muted">{f.a}</p>}
                </div>
              ))}
            </div>
          </section>

          <section id="report" className="mt-10 scroll-mt-24 grid gap-4 sm:grid-cols-2">
            {[
              { i: faShieldHalved, t: "Report an issue", d: "Flag a project, post or account. Reports are reviewed by moderators.", href: "/community" },
              { i: faCircleQuestion, t: "Account questions", d: "Sign-in, profile, verification and assessment history.", href: "#contact" },
            ].map((x) => (
              <a key={x.t} href={x.href} className="card card-hover p-5">
                <FontAwesomeIcon icon={x.i} className="h-4 w-4 text-accent" />
                <h3 className="mt-3 font-heading text-sm font-semibold">{x.t}</h3>
                <p className="mt-1 text-[0.8rem] text-muted">{x.d}</p>
              </a>
            ))}
          </section>

          {me && tickets.length > 0 && (
            <section className="mt-10">
              <h2 className="font-heading text-lg font-semibold">Your tickets</h2>
              <div className="mt-4 space-y-2">
                {tickets.slice(0, 6).map((t: any) => (
                  <div key={t.id} className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3">
                    <div>
                      <div className="font-ui text-sm font-medium">{t.subject}</div>
                      <div className="text-[0.7rem] text-muted">{new Date(t.createdAt).toLocaleDateString()} · {t.priority} priority</div>
                    </div>
                    <span className="badge">{t.status.replace("_", " ")}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside id="contact" className="scroll-mt-24 space-y-4">
          <div className="card p-6">
            <div className="flex items-center gap-2">
              <FontAwesomeIcon icon={faHeadset} className="h-4 w-4 text-accent" />
              <h2 className="font-heading text-base font-semibold">Open a ticket</h2>
            </div>
            {!me ? (
              <div className="mt-4">
                <p className="text-sm leading-relaxed text-muted">Tickets are linked to your account so you can track the response.</p>
                <Link href="/login" className="btn btn-primary mt-4 w-full">Sign in to continue <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" /></Link>
              </div>
            ) : state === "sent" ? (
              <div className="mt-4 rounded-xl border border-mint/30 bg-mint/10 p-4">
                <div className="flex items-center gap-2 font-ui text-sm font-semibold text-mint"><FontAwesomeIcon icon={faCircleCheck} className="h-3.5 w-3.5" /> Ticket created</div>
                <p className="mt-1.5 text-sm text-muted">Your ticket is visible to administrators and listed above.</p>
                <button onClick={() => setState("idle")} className="btn btn-secondary btn-sm mt-4">Create another</button>
              </div>
            ) : (
              <form onSubmit={submit} className="mt-4 space-y-3">
                <div>
                  <label htmlFor="subject">Subject</label>
                  <input id="subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="A short summary" required />
                </div>
                <div>
                  <label htmlFor="message">Details</label>
                  <textarea id="message" rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="What happened, and what would resolve it?" required />
                </div>
                <div>
                  <label htmlFor="priority">Priority</label>
                  <select id="priority" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                {error && <p className="text-sm text-danger">{error}</p>}
                <button type="submit" disabled={state === "loading"} className="btn btn-primary w-full">
                  {state === "loading" ? "Sending…" : "Submit ticket"} <FontAwesomeIcon icon={faPaperPlane} className="h-3 w-3" />
                </button>
              </form>
            )}
          </div>

          <div id="status" className="card p-6">
            <h2 className="font-heading text-sm font-semibold">Platform status</h2>
            <div className="mt-3 space-y-2.5">
              {[
                { s: "Web application", ok: true },
                { s: "Database (MongoDB)", ok: true },
                { s: "Payments (sandbox)", ok: false, note: "no provider configured" },
                { s: "AI provider", ok: false, note: "demo mode fallback" },
              ].map((x) => (
                <div key={x.s} className="flex items-center justify-between text-[0.8rem]">
                  <span className="text-muted">{x.s}</span>
                  <span className={cn("inline-flex items-center gap-1.5", x.ok ? "text-mint" : "text-amber-400")}>
                    <span className={cn("h-1.5 w-1.5 rounded-full", x.ok ? "bg-mint" : "bg-amber-400")} />
                    {x.ok ? "operational" : x.note}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface/50 p-4 text-[0.75rem] text-muted">
            <FontAwesomeIcon icon={faEnvelope} className="mr-1.5 h-3 w-3" /> Prefer email? Configure a support address in your deployment environment.
          </div>
        </aside>
      </div>
    </div>
  );
}
