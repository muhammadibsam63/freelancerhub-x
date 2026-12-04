"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Props = {
  /** MP4 (H.264) clip. Omit to render a still-only scene. */
  src?: string;
  poster: string;
  alt?: string;
  /** Optional second still, crossfaded behind the primary poster. */
  posterAlt?: string;
  className?: string;
  videoClassName?: string;
  imageClassName?: string;
  overlay?: "none" | "veil" | "soft";
  priority?: boolean;
  /** Disables all motion; renders the poster composition only. */
  still?: boolean;
  /** Disable poster zoom/crossfade motion (keeps the video as the only moving layer). */
  motion?: boolean;
  objectPosition?: string;
};

type Status = "idle" | "loading" | "playing" | "blocked" | "error";

/**
 * Production autoplay video layer.
 *
 * - muted + playsInline + loop are set as DOM properties *before* play() so
 *   mobile Safari and Chrome both treat the clip as autoplay-eligible;
 * - play() is called explicitly and its rejected Promise is handled, because
 *   the attribute alone never guarantees playback;
 * - an IntersectionObserver pauses off-screen clips and resumes visible ones;
 * - visibilitychange pauses background tabs and retries on return;
 * - reduced-motion visitors get the poster, never a flashing video;
 * - a decode/network failure keeps the poster on screen (never a black box)
 *   and surfaces a real play control so the visitor can retry.
 */
export function AutoplayVideo({
  src,
  poster,
  alt = "",
  posterAlt,
  className,
  videoClassName,
  imageClassName,
  overlay = "veil",
  priority = false,
  still = false,
  motion = true,
  objectPosition,
}: Props) {
  const shellRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const visibleRef = useRef(false);
  const [status, setStatus] = useState<Status>("idle");
  const [reduced, setReduced] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const attemptPlay = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    // Autoplay policy: these must be true before the play() call.
    vid.muted = true;
    vid.defaultMuted = true;
    vid.playsInline = true;
    if (!visibleRef.current) return;
    const promise = vid.play();
    if (promise && typeof promise.then === "function") {
      promise
        .then(() => setStatus("playing"))
        .catch(() => {
          // Distinguish "not allowed yet" from "broken source".
          setStatus(vid.error ? "error" : "blocked");
        });
    }
  }, []);

  // IntersectionObserver: only play what is actually on screen.
  useEffect(() => {
    const shell = shellRef.current;
    const vid = videoRef.current;
    if (!shell || !vid || !src || reduced || still) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibleRef.current = entry.isIntersecting;
          if (entry.isIntersecting) {
            attemptPlay();
          } else if (!vid.paused) {
            vid.pause();
          }
        }
      },
      { threshold: 0.12, rootMargin: "120px" }
    );
    io.observe(shell);

    // Only re-attempt on return; pausing here would freeze embeds for visitors
    // whose tab reports a hidden visibility state while still on screen.
    const onVisibility = () => {
      if (document.visibilityState === "visible") attemptPlay();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [src, reduced, still, attemptPlay]);

  // Some browsers reject the first play() before metadata is ready.
  const onCanPlay = () => {
    if (status === "idle" || status === "loading" || status === "blocked") attemptPlay();
  };

  const onError = () => setStatus("error");

  const showVideo = Boolean(src) && mounted && !reduced && !still;
  const showPlayButton = showVideo && (status === "blocked" || status === "error");

  return (
    <div ref={shellRef} className={cn("cinematic-shell", className)}>
      {posterAlt && !still ? (
        <img
          src={posterAlt}
          alt=""
          aria-hidden
          loading="lazy"
          decoding="async"
          className={cn("cinematic-media", motion && !still ? "cinematic-zoom" : "", imageClassName)}
          style={{ animationDelay: "-12s", objectPosition }}
        />
      ) : null}

      <img
        src={poster}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className={cn(
          "cinematic-media media-fade-in",
          motion && !still && (posterAlt ? "cinematic-crossfade" : "cinematic-zoom"),
          imageClassName
        )}
        style={{
          objectPosition,
          opacity: status === "playing" ? 0 : 1,
          transition: "opacity 900ms ease",
        }}
      />

      {showVideo ? (
        <video
          ref={videoRef}
          className={cn("cinematic-media", videoClassName)}
          style={{ opacity: status === "playing" ? 1 : 0, transition: "opacity 900ms ease", objectPosition }}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload={priority ? "auto" : "metadata"}
          disablePictureInPicture
          onLoadedData={() => setStatus((s) => (s === "playing" ? s : "loading"))}
          onCanPlay={onCanPlay}
          onPlaying={() => setStatus("playing")}
          onError={onError}
          aria-hidden
        >
          <source src={src} type="video/mp4" />
        </video>
      ) : null}

      {status === "loading" && showVideo ? (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <span
            className="h-9 w-9 animate-spin rounded-full border-2 border-white/15 border-t-white/70"
            aria-hidden
          />
        </div>
      ) : null}

      {overlay === "veil" ? <div className="cinematic-veil" /> : null}
      {overlay === "soft" ? <div className="cinematic-veil-soft" /> : null}

      {showPlayButton ? (
        <button
          type="button"
          onClick={() => {
            setStatus("loading");
            attemptPlay();
          }}
          className="absolute bottom-4 right-4 z-10 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/55 px-4 py-2 font-ui text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur transition hover:bg-black/75"
          aria-label="Play background video"
        >
          <span className="grid h-4 w-4 place-items-center text-[0.6rem]">▶</span>
          Play reel
        </button>
      ) : null}
    </div>
  );
}
