/**
 * Central media registry. Every asset is bundled locally under /public/media —
 * nothing is hotlinked from a third-party CDN.
 *
 * `video` points at a real, locally encoded H.264/MP4 clip (1920×1080, 30fps,
 * 12s, seamless loop, ~1 MB) and `still` at its extracted 16:9 poster. The
 * AutoplayVideo component autoplays the clip muted and handles rejection,
 * reduced motion and network failure by keeping the poster on screen.
 *
 * Clips are camera moves over the bundled, licence-clear stills (documented in
 * README.md); to swap in footage, replace the MP4 and keep the filename.
 */
export type Scene = {
  id: string;
  poster: string;
  alt: string;
  /** Real MP4 clip for this scene. */
  video: string;
  /** 16:9 poster extracted from the clip's first frame. */
  still: string;
  tone?: "dark" | "soft";
};

const img = (name: string) => `/media/images/${name}`;
const clip = (name: string) => `/media/videos/${name}.mp4`;
const still = (name: string) => `/media/posters/${name}.jpg`;

export const scenes = {
  hero: {
    id: "hero",
    poster: img("hero-developer.jpg"),
    alt: "Developer working in a dark studio lit by electric blue monitors",
    video: clip("hero-stage"),
    still: still("hero-stage"),
  },
  collaboration: {
    id: "collaboration",
    poster: img("collaborate.jpg"),
    alt: "A creative team collaborating around a glass table",
    video: clip("about-cinematic"),
    still: still("about-cinematic"),
  },
  abstract: {
    id: "abstract",
    poster: img("abstract-flow.jpg"),
    alt: "Abstract flowing glass ribbons in blue and violet",
    video: clip("portfolio-gallery"),
    still: still("portfolio-gallery"),
  },
  office: {
    id: "office",
    poster: img("office.jpg"),
    alt: "A modern startup office at dusk",
    video: clip("workspace-client"),
    still: still("workspace-client"),
  },
  designer: {
    id: "designer",
    poster: img("designer-desk.jpg"),
    alt: "A designer's desk with interface sketches",
    video: clip("assessments"),
    still: still("assessments"),
  },
  community: {
    id: "community",
    poster: img("community.jpg"),
    alt: "A professional audience at a technology conference",
    video: clip("community-showcase"),
    still: still("community-showcase"),
  },
  portfolio: {
    id: "portfolio",
    poster: img("portfolio-dashboard.jpg"),
    alt: "A premium dashboard interface mockup",
    video: clip("project-showcase"),
    still: still("project-showcase"),
  },
  interview: {
    id: "interview",
    poster: img("interview-mic.jpg"),
    alt: "A microphone in a dark recording studio",
    video: clip("ai-interview"),
    still: still("ai-interview"),
  },
  talentA: {
    id: "talent-a",
    poster: img("talent-ayesha.jpg"),
    alt: "Portrait of a product designer",
    video: clip("talent-discovery"),
    still: still("talent-discovery"),
  },
  talentB: {
    id: "talent-b",
    poster: img("talent-ibsam.jpg"),
    alt: "Portrait of a software developer",
    video: clip("talent-discovery"),
    still: still("talent-discovery"),
  },
} satisfies Record<string, Scene>;

export const sceneList = Object.values(scenes);

/** Standalone clips used outside the scene registry. */
export const featureClips = {
  workspaceFreelancer: { video: clip("workspace-freelancer"), poster: still("workspace-freelancer") },
  finalCta: { video: clip("cta-final"), poster: still("cta-final") },
  auth: { video: clip("auth-panel"), poster: still("auth-panel") },
};

export const categoryScenes: Record<string, Scene> = {
  "Web Development": scenes.hero,
  "Mobile Development": scenes.portfolio,
  "UI/UX Design": scenes.designer,
  Design: scenes.designer,
  AI: scenes.abstract,
  "Data Science": scenes.abstract,
  Blockchain: scenes.abstract,
  "Blockchain & Web3": scenes.abstract,
  Marketing: scenes.collaboration,
  Writing: scenes.office,
  "Video Editing": scenes.interview,
  Cybersecurity: scenes.office,
};

export function sceneForCategory(category?: string): Scene {
  return (category && categoryScenes[category]) || scenes.abstract;
}
