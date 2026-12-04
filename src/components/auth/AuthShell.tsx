import Link from "next/link";
import type { ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleCheck, faShieldHalved } from "@fortawesome/free-solid-svg-icons";
import { AutoplayVideo } from "@/components/media/AutoplayVideo";
import { featureClips } from "@/lib/media";

/**
 * Split-screen authentication shell. The left panel runs a real muted H.264
 * loop (poster fallback, pause when off-screen); the right column hosts the
 * form so the page stays usable if the browser blocks autoplay entirely.
 */
export function AuthShell({
  eyebrow,
  title,
  copy,
  children,
  secondary,
  aside,
}: {
  eyebrow: string;
  title: ReactNode;
  copy: string;
  children: ReactNode;
  secondary?: ReactNode;
  aside?: { headline: ReactNode; points: string[] };
}) {
  const points = aside?.points ?? [
    "Timed assessments graded against a published rubric",
    "Portfolio evidence reviewed before it is shown",
    "Only completed contracts can leave a review",
  ];

  return (
    <div className="relative isolate grid min-h-[calc(100vh-68px)] lg:grid-cols-[1.02fr_0.98fr]">
      {/* Cinematic panel */}
      <aside className="relative hidden overflow-hidden border-r border-border lg:block">
        <AutoplayVideo
          src={featureClips.auth.video}
          poster={featureClips.auth.poster}
          alt="Team collaborating in a modern studio"
          overlay="none"
          priority
        />
        <div className="absolute inset-0 bg-[linear-gradient(150deg,rgba(5,6,8,0.86),rgba(9,13,24,0.62)_45%,rgba(5,6,8,0.94))]" />
        <div className="pointer-events-none absolute inset-0 grid-lines opacity-25" />
        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
          <Link href="/" className="inline-flex items-center gap-2.5 text-white">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[linear-gradient(135deg,#3478FF,#984EFF)] font-display text-sm font-bold">
              F
            </span>
            <span className="font-display text-lg font-semibold tracking-tight">FreelanceHub X</span>
          </Link>

          <div className="max-w-md text-white">
            <div className="eyebrow text-white/55">Evidence over noise</div>
            <h2 className="mt-5 font-display text-[2.35rem] font-semibold leading-[1.05] tracking-[-0.035em]">
              {aside?.headline ?? (
                <>
                  Your work deserves a{" "}
                  <span className="italic-editorial text-cyan">bigger stage.</span>
                </>
              )}
            </h2>
            <ul className="mt-8 space-y-3">
              {points.map((p) => (
                <li key={p} className="flex items-start gap-3 font-editorial text-[0.86rem] leading-relaxed text-white/70">
                  <FontAwesomeIcon icon={faCircleCheck} className="mt-0.5 h-3 w-3 shrink-0 text-mint" />
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center gap-2 font-ui text-[0.68rem] uppercase tracking-[0.16em] text-white/45">
            <FontAwesomeIcon icon={faShieldHalved} className="h-3 w-3" />
            Secure sessions · hashed credentials
          </div>
        </div>
      </aside>

      {/* Form column */}
      <section className="relative flex items-center justify-center px-5 py-10 md:px-10">
        <div className="pointer-events-none absolute inset-0 aurora-soft opacity-70" />
        <div className="relative w-full max-w-[27rem]">
          {/* Mobile cinematic banner */}
          <div className="relative mb-8 h-36 overflow-hidden rounded-3xl border border-border lg:hidden">
            <AutoplayVideo
              src={featureClips.auth.video}
              poster={featureClips.auth.poster}
              alt=""
              overlay="veil"
            />
            <div className="relative flex h-full flex-col justify-end p-4 text-white">
              <span className="font-ui text-[0.62rem] uppercase tracking-[0.18em] text-white/60">{eyebrow}</span>
              <span className="font-display text-lg font-semibold">FreelanceHub X</span>
            </div>
          </div>

          <div className="eyebrow">{eyebrow}</div>
          <h1 className="mt-3 display-lg">{title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">{copy}</p>

          <div className="mt-8">{children}</div>

          {secondary ? <div className="mt-6 text-center text-sm text-muted">{secondary}</div> : null}
        </div>
      </section>
    </div>
  );
}
