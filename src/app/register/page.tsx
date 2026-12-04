"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBriefcase,
  faCircleExclamation,
  faEye,
  faEyeSlash,
  faSpinner,
  faUserAstronaut,
} from "@fortawesome/free-solid-svg-icons";
import { AuthShell } from "@/components/auth/AuthShell";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [role, setRole] = useState<"freelancer" | "client">("freelancer");
  const [terms, setTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("role");
    if (requested === "client") setRole("client");
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (name.trim().length < 2) return setErr("Enter your full name.");
    if (password.length < 8) return setErr("Use at least 8 characters for your password.");
    if (password !== confirm) return setErr("The passwords do not match.");
    if (!terms) return setErr("Accept the terms to create an account.");

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(typeof data.error === "string" ? data.error : "Registration failed — check your details.");
        setLoading(false);
        return;
      }
      window.location.href = role === "client" ? "/client/dashboard" : "/dashboard";
    } catch {
      setErr("Network error — please try again.");
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Create your account"
      title={<>Start building on <span className="gradient-text">evidence.</span></>}
      copy="One account for projects, assessments, interviews and your Skill Passport."
      aside={{
        headline: (
          <>
            Join the cohort that is <span className="italic-editorial text-cyan">proving</span> its work.
          </>
        ),
        points: [
          "Free to create a freelancer or client account",
          "Assessments are graded objectively and stored permanently",
          "Clients see verification status, not self-declared claims",
        ],
      }}
      secondary={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-accent hover:text-accent-3">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="name" className="mb-1.5 block">Full name</label>
          <input
            id="name"
            placeholder="Enter your full name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="email" className="mb-1.5 block">Email address</label>
          <input
            id="email"
            type="email"
            placeholder="Enter your email address"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block">Password</label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-muted transition hover:bg-surface-2 hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="confirm" className="mb-1.5 block">Confirm password</label>
          <input
            id="confirm"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Re-enter your password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />
        </div>

        <fieldset>
          <legend className="mb-2 text-[0.78rem] font-semibold text-muted">Account type</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {([
              { id: "freelancer", label: "Freelancer", desc: "Find work, build proof", icon: faUserAstronaut },
              { id: "client", label: "Client", desc: "Hire with evidence", icon: faBriefcase },
            ] as const).map((opt) => (
              <button
                type="button"
                key={opt.id}
                onClick={() => setRole(opt.id)}
                aria-pressed={role === opt.id}
                className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                  role === opt.id
                    ? "border-accent/60 bg-accent/10 shadow-[0_0_0_1px_rgba(54,123,255,0.25)]"
                    : "border-border bg-surface hover:border-border-strong"
                }`}
              >
                <FontAwesomeIcon
                  icon={opt.icon}
                  className={`mt-0.5 h-3.5 w-3.5 ${role === opt.id ? "text-accent" : "text-muted"}`}
                />
                <span>
                  <span className="block font-heading text-[0.85rem] font-semibold">{opt.label}</span>
                  <span className="block text-[0.72rem] text-muted">{opt.desc}</span>
                </span>
              </button>
            ))}
          </div>
        </fieldset>

        <label className="flex cursor-pointer items-start gap-2.5 text-[0.78rem] font-normal leading-relaxed text-muted">
          <input
            type="checkbox"
            checked={terms}
            onChange={(e) => setTerms(e.target.checked)}
            className="mt-0.5 accent-[var(--accent)]"
            style={{ width: "0.9rem" }}
          />
          <span>
            I agree to the{" "}
            <Link href="/legal/terms" className="text-accent hover:text-accent-3">Terms of Service</Link>{" "}
            and{" "}
            <Link href="/legal/privacy" className="text-accent hover:text-accent-3">Privacy Policy</Link>.
          </span>
        </label>

        {err && (
          <p className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-[0.8rem] text-danger">
            <FontAwesomeIcon icon={faCircleExclamation} className="mt-0.5 h-3 w-3 shrink-0" /> {err}
          </p>
        )}

        <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
          {loading ? (
            <>
              <FontAwesomeIcon icon={faSpinner} className="h-3.5 w-3.5 animate-spin" /> Creating account…
            </>
          ) : (
            "Create account"
          )}
        </button>
      </form>

    </AuthShell>
  );
}
