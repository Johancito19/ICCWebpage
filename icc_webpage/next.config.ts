import type { NextConfig } from "next";

const esGithubPages = process.env.GITHUB_PAGES === "true";
const basePath = esGithubPages ? "/ICCWebpage" : "";

const nextConfig: NextConfig = {
  ...(esGithubPages
    ? {
        output: "export",
        basePath,
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {}),
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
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
