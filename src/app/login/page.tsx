"use client";

import { useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleExclamation,
  faEye,
  faEyeSlash,
  faLock,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import { AuthShell } from "@/components/auth/AuthShell";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password, remember }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Login failed");
        setLoading(false);
        return;
      }
      const role: string = data.user.role;
      window.location.href = role === "client" ? "/client/dashboard" : role.includes("admin") ? "/admin" : "/dashboard";
    } catch {
      setErr("Network error — please try again.");
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Welcome back"
      title={<>Sign in to your <span className="gradient-text">workspace.</span></>}
      copy="Continue to your projects, proposals, assessments and Skill Passport."
      secondary={
        <>
          New here?{" "}
          <Link href="/register" className="font-semibold text-accent hover:text-accent-3">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="email" className="mb-1.5 block">Email address</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password">Password</label>
            <Link href="/forgot-password" className="text-[0.75rem] font-medium text-accent hover:text-accent-3">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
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

        <label className="flex cursor-pointer items-center gap-2.5 text-[0.8rem] font-normal text-muted">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-3.5 w-3.5 accent-[var(--accent)]"
            style={{ width: "0.9rem" }}
          />
          Keep me signed in on this browser
        </label>

        {err && (
          <p className="flex items-center gap-2 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-[0.8rem] text-danger">
            <FontAwesomeIcon icon={faCircleExclamation} className="h-3 w-3" /> {err}
          </p>
        )}

        <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
          {loading ? (
            <>
              <FontAwesomeIcon icon={faSpinner} className="h-3.5 w-3.5 animate-spin" /> Signing in…
            </>
          ) : (
            <>
              <FontAwesomeIcon icon={faLock} className="h-3 w-3" /> Sign in
            </>
          )}
        </button>
      </form>

    </AuthShell>
  );
}
