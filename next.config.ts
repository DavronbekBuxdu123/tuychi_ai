import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["three"],
  ...(process.env.TUYCHI_BROWSER_SMOKE === "1" && { distDir: ".next-browser-smoke", devIndicators: false }),
};
export default config;
