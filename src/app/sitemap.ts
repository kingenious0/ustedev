/* eslint-disable @typescript-eslint/no-explicit-any */
import type { MetadataRoute } from "next";
import { listPosts, listCommunities, listUsers } from "@/server/repos";

export const revalidate = 3600;

const BASE = "https://www.ustedev.tech";

// Some repo helpers return { rows } and some return rows directly — normalize.
function rowsOf(r: unknown): any[] {
  if (Array.isArray(r)) return r;
  const rows = (r as { rows?: unknown })?.rows;
  return Array.isArray(rows) ? rows : [];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const statics: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, changeFrequency: "daily", priority: 1 },
    { url: `${BASE}/projects`, changeFrequency: "daily", priority: 0.8 },
    { url: `${BASE}/communities`, changeFrequency: "daily", priority: 0.8 },
    { url: `${BASE}/collab`, changeFrequency: "daily", priority: 0.7 },
    { url: `${BASE}/rules`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE}/privacy`, changeFrequency: "monthly", priority: 0.5 },
  ];

  const [postsRes, commsRes, usersRes] = await Promise.all([
    listPosts({ limit: 500 }).catch(() => null),
    listCommunities(200).catch(() => null),
    listUsers(200).catch(() => null),
  ]);

  const sitemap: MetadataRoute.Sitemap = [...statics];
  for (const p of rowsOf(postsRes)) {
    sitemap.push({
      url: `${BASE}/post/${p.$id}`,
      lastModified: new Date(p.$updatedAt ?? p.$createdAt),
      changeFrequency: "weekly",
      priority: 0.6,
    });
  }
  for (const c of rowsOf(commsRes)) {
    if (c.slug) sitemap.push({ url: `${BASE}/c/${c.slug}`, changeFrequency: "weekly", priority: 0.6 });
  }
  for (const u of rowsOf(usersRes)) {
    if (u.username) sitemap.push({ url: `${BASE}/u/${u.username}`, changeFrequency: "weekly", priority: 0.4 });
  }
  return sitemap;
}
