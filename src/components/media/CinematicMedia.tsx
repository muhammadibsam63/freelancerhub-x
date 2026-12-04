"use client";

import { AutoplayVideo } from "@/components/media/AutoplayVideo";

type Props = {
  poster: string;
  alt: string;
  video?: string;
  /** Second still for the slow crossfade sequence. */
  posterAlt?: string;
  motion?: boolean;
  className?: string;
  imageClassName?: string;
  overlay?: "none" | "veil" | "soft";
  priority?: boolean;
  /** Static mode disables all motion (used behind fine print). */
  still?: boolean;
};

/**
 * Backwards-compatible cinematic wrapper around `AutoplayVideo`.
 *
 * Kept so every existing section keeps its poster crossfade composition while
 * the real playback logic lives in one audited component.
 */
export function CinematicMedia({ poster, alt, video, posterAlt, ...rest }: Props) {
  return <AutoplayVideo src={video} poster={poster} posterAlt={posterAlt} alt={alt} {...rest} />;
}
