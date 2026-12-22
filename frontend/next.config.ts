import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // shortcut: Vercel Services currently 404s /_next/image, re-enable when that route works.
    unoptimized: true,
    // Allow all remote images (e.g., user-generated links) without blocking renders
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
};

export default nextConfig;
