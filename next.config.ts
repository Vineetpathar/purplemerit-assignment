import type { NextConfig } from "next";

// Static export so the demo can be hosted anywhere (Vercel, GitHub Pages,
// Netlify). DEPLOY_BASE_PATH is set only for sub-path hosting such as
// GitHub Pages project sites.
const basePath = process.env.DEPLOY_BASE_PATH || undefined;

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  images: { unoptimized: true },
};

export default nextConfig;
