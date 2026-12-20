import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
  images: {
    // Until media moves to Cloudflare: allow the live Framer CDN for side-by-side comparison
    remotePatterns: [{ protocol: "https", hostname: "framerusercontent.com" }],
  },
};

export default withPayload(nextConfig);
