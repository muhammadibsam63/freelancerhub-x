import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The app is fully dynamic (cookie sessions + client-fetched data), so Cache
  // Components prerender rules would only block routes at build time.
  cacheComponents: false,
  // The local preview is served from 127.0.0.1; Next blocks cross-origin dev
  // resources by default, which stops the client bundle from hydrating.
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  // The floating dev badge overlaps the cinematic hero in local previews.
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
