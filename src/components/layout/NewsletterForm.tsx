"use client";

import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faCheck, faSpinner } from "@fortawesome/free-solid-svg-icons";

export function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "loading") return;
    setState("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "footer" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setState("error");
        setMessage(data.error || "Subscription failed. Please try again.");
        return;
      }
      setState("success");
      setMessage(data.alreadySubscribed ? "You are already on the list." : "You're in. Watch your inbox.");
      setEmail("");
    } catch {
      setState("error");
      setMessage("Network error. Please try again.");
    }
  }

  if (state === "success") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-mint/30 bg-mint/10 px-4 py-3.5">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-mint/20 text-mint">
          <FontAwesomeIcon icon={faCheck} className="h-3.5 w-3.5" />
        </span>
        <p className="font-ui text-xs text-foreground">{message}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className={compact ? "" : "space-y-2"} noValidate>
      <div className="flex items-center gap-2 rounded-full border border-border bg-surface/70 p-1.5 pl-4 backdrop-blur transition-colors focus-within:border-accent/60">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => { setEmail(e.target.value); if (state === "error") setState("idle"); }}
          placeholder="you@studio.com"
          aria-label="Email address for the newsletter"
          className="min-w-0 flex-1 border-0 bg-transparent px-0 py-1.5 text-sm focus:shadow-none"
        />
        <button
          type="submit"
          disabled={state === "loading"}
          className="btn btn-primary btn-sm btn-shine shrink-0"
        >
          {state === "loading" ? (
            <FontAwesomeIcon icon={faSpinner} spin className="h-3 w-3" />
          ) : (
            <>
              Subscribe
              <FontAwesomeIcon icon={faArrowRight} className="h-2.5 w-2.5" />
            </>
          )}
        </button>
      </div>
      {state === "error" && <p className="px-2 text-[0.72rem] text-danger" role="alert">{message}</p>}
      <p className="px-2 text-[0.68rem] leading-relaxed text-muted">
        Opportunity briefs and platform notes. Unsubscribe anytime.
      </p>
    </form>
  );
}
