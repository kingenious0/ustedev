import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: { optimizePackageImports: ["node-appwrite"] },
  async headers() {
    return [
      {
        // Alias food art never changes: cache aggressively at every layer.
        source: "/alias-avatars/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};
export default nextConfig;
