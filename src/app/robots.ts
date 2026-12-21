import type { MetadataRoute } from "next";

/** Public pages indexable; private/API/auth surfaces disallowed for all crawlers. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/moderation",
        "/founder/",
        "/settings",
        "/notifications",
        "/saved",
        "/submit",
        "/login",
        "/signup",
        "/offline",
        "/open-app",
      ],
    },
    sitemap: "https://www.ustedev.tech/sitemap.xml",
  };
}
