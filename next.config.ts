import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Static export — fully prerendered portfolio, Cloudflare Pages */
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
