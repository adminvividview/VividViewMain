import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A second build folder lets a test server run next to the normal one.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  cacheComponents: true,
  partialPrefetching: true,
  experimental: { globalNotFound: true }, // app/global-not-found.tsx
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
      // GLSL shaders imported as strings
      "*.{glsl,vert,frag}": { loaders: ["raw-loader"], as: "*.js" },
    },
  },
  poweredByHeader: false,
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    },
  ],
  images: {
    // Until media moves to Cloudflare: allow the live Framer CDN for side-by-side comparison
    remotePatterns: [{ protocol: "https", hostname: "framerusercontent.com" }],
  },
};

export default nextConfig;
