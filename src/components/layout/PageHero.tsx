import type { ReactNode } from "react";
import { CinematicMedia } from "@/components/media/CinematicMedia";
import { scenes, type Scene } from "@/lib/media";
import { cn } from "@/lib/utils";

export function PageHero({
  eyebrow,
  title,
  copy,
  scene = scenes.abstract,
  children,
  size = "md",
  align = "left",
}: {
  eyebrow: string;
  title: ReactNode;
  copy?: string;
  scene?: Scene;
  children?: ReactNode;
  size?: "sm" | "md" | "lg";
  align?: "left" | "center";
}) {
  return (
    <section className="relative isolate overflow-hidden border-b border-border">
      <div className="absolute inset-0">
        <CinematicMedia
          poster={scene.still}
          video={scene.video}
          posterAlt={scene.id === scenes.abstract.id ? undefined : scenes.abstract.still}
          alt={scene.alt}
          priority
          overlay="veil"
        />
      </div>
      <div className="pointer-events-none absolute inset-0 grid-lines opacity-20" />
      <div
        className={cn(
          "shell relative text-white",
          size === "sm" && "py-14 md:py-16",
          size === "md" && "py-20 md:py-24",
          size === "lg" && "py-28 md:py-36"
        )}
      >
        <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center")}>
          <div className={cn("eyebrow text-white/60", align === "center" && "justify-center")}>{eyebrow}</div>
          <h1 className="display-xl mt-5">{title}</h1>
          {copy && <p className="mt-5 max-w-2xl font-editorial text-[0.95rem] leading-relaxed text-white/72">{copy}</p>}
          {children && <div className={cn("mt-7 flex flex-wrap gap-3", align === "center" && "justify-center")}>{children}</div>}
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-16 bg-[linear-gradient(180deg,transparent,var(--background))]" />
    </section>
  );
}
