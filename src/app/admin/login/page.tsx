"use client";
import React, { useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faShieldHalved, faEnvelope, faLock, faEye, faEyeSlash, faSpinner,
  faArrowRight, faCircleCheck, faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Enter your email and password."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, remember }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Sign in failed."); return; }
      if (!String(data.user?.role || "").includes("admin")) {
        setError("This account does not have admin access.");
        await fetch("/api/auth/logout", { method: "POST" });
        return;
      }
      setSuccess(true);
      window.setTimeout(() => { window.location.href = "/admin"; }, 600);
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#070910] text-[#F8FAFC]">
      {/* Background grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      {/* Glowing orbs */}
      <div aria-hidden className="pointer-events-none absolute -left-32 top-1/4 h-[420px] w-[420px] rounded-full bg-[#4263FF] opacity-20 blur-[120px]" />
      <div aria-hidden className="pointer-events-none absolute right-0 top-0 h-[360px] w-[360px] rounded-full bg-[#28B8F5] opacity-20 blur-[120px]" />
      <div aria-hidden className="pointer-events-none absolute bottom-0 left-1/3 h-[300px] w-[300px] rounded-full bg-[#35C5F4] opacity-15 blur-[120px]" />

      <div className="relative mx-auto grid min-h-screen max-w-[1280px] grid-cols-1 lg:grid-cols-2">
        {/* Left: brand experience */}
        <section className="hidden flex-col justify-between px-10 py-12 lg:flex xl:px-16">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#4263FF] via-[#367BFF] to-[#28B8F5] shadow-[0_12px_30px_-10px_rgba(66,99,255,0.8)]">
              <FontAwesomeIcon icon={faShieldHalved} className="text-[0.9rem]" />
            </span>
            <div>
              <div className="font-display text-[0.95rem] font-bold tracking-tight">FreelanceHub <span className="text-[#28B8F5]">X</span></div>
              <div className="text-[0.62rem] uppercase tracking-[0.18em] text-white/40">Mission control</div>
            </div>
          </div>

          <div className="max-w-[460px]">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[#35C5F4]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#35C5F4]" />
              Enterprise security portal
            </div>
            <h1 className="font-display text-[2.6rem] font-bold leading-[1.05] tracking-tight">
              Control the platform.
              <br />
              <span className="bg-gradient-to-r from-[#4263FF] via-[#367BFF] to-[#28B8F5] bg-clip-text text-transparent">
                Empower the talent.
              </span>
            </h1>
            <p className="mt-5 text-[0.92rem] leading-relaxed text-white/60">
              A single, secure console for the people running FreelanceHub X. Real accounts, real projects,
              real contracts — every action audited.
            </p>

            <ul className="mt-8 space-y-3 text-[0.82rem] text-white/70">
              {[
                "Role-based access with server-side verification",
                "HTTP-only signed sessions with automatic expiry",
                "Rate limiting and account lockout on repeated failures",
                "Every administrative action recorded in the audit log",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <FontAwesomeIcon icon={faCircleCheck} className="mt-0.5 text-[#35C5F4]" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="text-[0.7rem] text-white/30">
            © {new Date().getFullYear()} FreelanceHub X · Authorized personnel only
          </div>
        </section>

        {/* Right: authentication */}
        <section className="flex items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-[420px]">
            <div className="mb-6 flex items-center gap-3 lg:hidden">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#4263FF] via-[#367BFF] to-[#28B8F5]">
                <FontAwesomeIcon icon={faShieldHalved} className="text-[0.8rem]" />
              </span>
              <div className="font-display text-[0.9rem] font-bold">FreelanceHub <span className="text-[#28B8F5]">X</span></div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-7 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-8">
              <div className="mb-6">
                <h2 className="font-display text-[1.5rem] font-bold leading-tight">Admin sign in</h2>
                <p className="mt-1.5 text-[0.82rem] text-white/50">
                  Use your authorized administrator credentials.
                </p>
              </div>

              {error && (
                <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-3.5 py-3 text-[0.78rem] text-[#fca5a5]">
                  <FontAwesomeIcon icon={faTriangleExclamation} className="mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
              {success && (
                <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-[#12B886]/30 bg-[#12B886]/10 px-3.5 py-3 text-[0.78rem] text-[#6ee7bf]">
                  <FontAwesomeIcon icon={faCircleCheck} />
                  <span>Authenticated. Redirecting…</span>
                </div>
              )}

              <form onSubmit={submit} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-white/50">Email</label>
                  <div className="relative">
                    <FontAwesomeIcon icon={faEnvelope} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[0.75rem] text-white/30" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      placeholder="Enter your email address"
                      className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-10 pr-3.5 text-[0.85rem] text-white placeholder-white/30 outline-none transition focus:border-[#4263FF] focus:ring-4 focus:ring-[#4263FF]/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-white/50">Password</label>
                  <div className="relative">
                    <FontAwesomeIcon icon={faLock} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[0.75rem] text-white/30" />
                    <input
                      type={show ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                      placeholder="••••••••"
                      className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-10 pr-11 text-[0.85rem] text-white placeholder-white/30 outline-none transition focus:border-[#4263FF] focus:ring-4 focus:ring-[#4263FF]/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShow((v) => !v)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-white/40 transition hover:text-white"
                      aria-label={show ? "Hide password" : "Show password"}
                    >
                      <FontAwesomeIcon icon={show ? faEyeSlash : faEye} className="text-[0.8rem]" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <label className="flex cursor-pointer items-center gap-2 text-[0.78rem] text-white/60">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="h-4 w-4 rounded border-white/20 bg-white/[0.04] accent-[#4263FF]"
                    />
                    Remember me
                  </label>
                  <Link href="/forgot-password" className="text-[0.78rem] font-semibold text-[#35C5F4] hover:text-white">
                    Forgot password?
                  </Link>
                </div>

                <button
                  type="submit"
                  disabled={loading || success}
                  className="group relative h-11 w-full overflow-hidden rounded-xl bg-gradient-to-r from-[#4263FF] via-[#367BFF] to-[#28B8F5] text-[0.85rem] font-semibold text-white shadow-[0_12px_30px_-10px_rgba(66,99,255,0.7)] transition hover:brightness-110 disabled:opacity-60"
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    {loading ? (
                      <>
                        <FontAwesomeIcon icon={faSpinner} spin /> Authenticating…
                      </>
                    ) : success ? (
                      <>
                        <FontAwesomeIcon icon={faCircleCheck} /> Redirecting…
                      </>
                    ) : (
                      <>
                        Sign in securely <FontAwesomeIcon icon={faArrowRight} className="transition group-hover:translate-x-0.5" />
                      </>
                    )}
                  </span>
                </button>
              </form>

            </div>

            <p className="mt-6 text-center text-[0.72rem] text-white/30">
              Not an admin?{" "}
              <Link href="/login" className="font-semibold text-[#35C5F4] hover:text-white">Go to member login</Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
