"use client";

import { useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faCircleCheck, faCircleExclamation, faPaperPlane, faSpinner } from "@fortawesome/free-solid-svg-icons";
import { AuthShell } from "@/components/auth/AuthShell";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState<{ message: string; devResetUrl?: string } | null>(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Could not start the reset.");
        setLoading(false);
        return;
      }
      setSent({ message: data.message, devResetUrl: data.devResetUrl });
    } catch {
      setErr("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Account recovery"
      title={<>Reset your <span className="gradient-text">password.</span></>}
      copy="Enter the email on your account and we will issue a single-use reset link that expires in 30 minutes."
      secondary={
        <Link href="/login" className="inline-flex items-center gap-2 font-semibold text-accent hover:text-accent-3">
          <FontAwesomeIcon icon={faArrowLeft} className="h-2.5 w-2.5" /> Back to sign in
        </Link>
      }
    >
      {sent ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-2xl border border-mint/30 bg-mint/10 p-4 text-[0.85rem] leading-relaxed text-mint">
            <FontAwesomeIcon icon={faCircleCheck} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{sent.message}</span>
          </div>

          {sent.devResetUrl ? (
            <div className="rounded-2xl border border-border bg-surface/70 p-4">
              <div className="font-ui text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-muted">
                Development only · no email provider configured
              </div>
              <p className="mt-2 text-[0.78rem] leading-relaxed text-muted">
                This link is returned by the API because the server is running outside production. Configure SMTP or a
                transactional email provider to deliver it.
              </p>
              <Link href={sent.devResetUrl.replace(/^https?:\/\/[^/]+/, "")} className="btn btn-secondary btn-sm mt-3">
                Open reset link
              </Link>
            </div>
          ) : (
            <p className="text-[0.78rem] leading-relaxed text-muted">
              Email delivery requires a configured provider. Until then an administrator can issue a reset link from the
              support desk.
            </p>
          )}
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="mb-1.5 block">Email address</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@studio.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {err && (
            <p className="flex items-center gap-2 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-[0.8rem] text-danger">
              <FontAwesomeIcon icon={faCircleExclamation} className="h-3 w-3" /> {err}
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
            {loading ? (
              <>
                <FontAwesomeIcon icon={faSpinner} className="h-3.5 w-3.5 animate-spin" /> Sending…
              </>
            ) : (
              <>
                <FontAwesomeIcon icon={faPaperPlane} className="h-3 w-3" /> Send reset link
              </>
            )}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
