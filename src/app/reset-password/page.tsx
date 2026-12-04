"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleCheck, faCircleExclamation, faEye, faEyeSlash, faSpinner } from "@fortawesome/free-solid-svg-icons";
import { AuthShell } from "@/components/auth/AuthShell";

export default function ResetPasswordPage() {
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get("token"));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (password.length < 8) return setErr("Use at least 8 characters.");
    if (password !== confirm) return setErr("The passwords do not match.");
    if (!token) return setErr("This link is missing its token.");

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Could not reset the password.");
        return;
      }
      setDone(true);
    } catch {
      setErr("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="New credentials"
      title={<>Choose a new <span className="gradient-text">password.</span></>}
      copy="Reset links are single use and expire after 30 minutes."
      secondary={
        <Link href="/login" className="font-semibold text-accent hover:text-accent-3">Back to sign in</Link>
      }
    >
      {done ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-2xl border border-mint/30 bg-mint/10 p-4 text-[0.85rem] leading-relaxed text-mint">
            <FontAwesomeIcon icon={faCircleCheck} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>Your password has been updated. Sign in with the new credentials.</span>
          </div>
          <Link href="/login" className="btn btn-primary w-full">Go to sign in</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="pw" className="mb-1.5 block">New password</label>
            <div className="relative">
              <input
                id="pw"
                type={show ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-11"
                required
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-muted transition hover:bg-surface-2 hover:text-foreground"
                aria-label={show ? "Hide password" : "Show password"}
              >
                <FontAwesomeIcon icon={show ? faEyeSlash : faEye} className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="pw2" className="mb-1.5 block">Confirm password</label>
            <input
              id="pw2"
              type={show ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Repeat the password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
          </div>

          {err && (
            <p className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-[0.8rem] text-danger">
              <FontAwesomeIcon icon={faCircleExclamation} className="mt-0.5 h-3 w-3 shrink-0" /> {err}
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading || !token}>
            {loading ? (
              <>
                <FontAwesomeIcon icon={faSpinner} className="h-3.5 w-3.5 animate-spin" /> Updating…
              </>
            ) : token === null ? (
              "Waiting for token…"
            ) : (
              "Update password"
            )}
          </button>

          {token === "" && (
            <p className="text-[0.75rem] text-muted">
              This link has no token. <Link href="/forgot-password" className="text-accent">Request a new one</Link>.
            </p>
          )}
        </form>
      )}
    </AuthShell>
  );
}
