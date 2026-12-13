import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "UsteDev",
    short_name: "UsteDev",
    description: "Campus-only developer community for AAMUSTED students. Projects, discussions, collab, and secrets.",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0e0e10",
    theme_color: "#0e0e10",
    lang: "en",
    categories: ["developer", "social"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "New post", url: "/submit", description: "Share what you're building" },
      { name: "Secrets", url: "/secrets", description: "Anonymous, be honest not cruel" },
      { name: "Collab board", url: "/collab", description: "Find teammates" },
    ],
  };
}
