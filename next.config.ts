import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: { optimizePackageImports: ["node-appwrite"] },
};
export default nextConfig;
