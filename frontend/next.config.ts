import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Vercel Services currently 404s /_next/image; images render as plain <img>
    // (components/ui/product-image.tsx). Re-enable once that route works.
    unoptimized: true,
  },
};

export default nextConfig;
