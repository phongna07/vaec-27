import type { NextConfig } from "next";

/**
 * Fully static site: `pnpm build` writes plain HTML/CSS/JS to `out/`,
 * which can be hosted anywhere (GitHub Pages, Netlify, VinUni hosting...).
 * Cache Components / Partial Prefetching are not supported with static export.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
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
