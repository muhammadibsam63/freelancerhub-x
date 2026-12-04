import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Sora, Space_Grotesk, Manrope, Plus_Jakarta_Sans, DM_Sans, Playfair_Display } from "next/font/google";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import "@/lib/fa";
import "@fortawesome/fontawesome-svg-core/styles.css";
import "./globals.css";

const sora = Sora({ variable: "--font-sora", subsets: ["latin"], display: "swap" });
const space = Space_Grotesk({ variable: "--font-space", subsets: ["latin"], display: "swap" });
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], display: "swap" });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], display: "swap" });
const body = DM_Sans({ variable: "--font-body", subsets: ["latin"], display: "swap" });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], display: "swap", style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: {
    default: "FreelanceHub X — Talent Without Boundaries",
    template: "%s · FreelanceHub X",
  },
  description:
    "A cinematic, merit-based freelancing ecosystem. Verified skills, practical assessments, AI interviews and structured contracts connect proven talent with meaningful work.",
  applicationName: "FreelanceHub X",
  keywords: ["freelancing", "talent marketplace", "skill assessments", "AI interview", "remote work"],
};

export const viewport: Viewport = {
  themeColor: "#050711",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const h = await headers();
  const pathname = h.get("x-pathname") || "";
  const isAdmin = pathname.startsWith("/admin");

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sora.variable} ${space.variable} ${manrope.variable} ${jakarta.variable} ${body.variable} ${playfair.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {!isAdmin && <Navbar />}
        <main className="flex-1">{children}</main>
        {!isAdmin && <Footer />}
      </body>
    </html>
  );
}