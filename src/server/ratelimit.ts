import { tables } from "./appwrite";

/** Fixed-window counter in the rate_limits table. Returns true when allowed. */
export async function checkRateLimit(key: string, max: number, windowSeconds: number): Promise<boolean> {
  const now = Date.now();
  const windowStart = new Date(Math.floor(now / (windowSeconds * 1000)) * windowSeconds * 1000).toISOString();
  const rkey = `${key}:${windowStart}`;
  try {
    const res = await tables.rateLimits.list({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      queries: (q: any) => [q.equal("rkey", rkey), q.limit(1)],
    });
    const row = res.rows[0];
    if (!row) {
      await tables.rateLimits.create({ rkey, window_start: windowStart, hits: 1 } as never);
      return true;
    }
    if ((row.hits ?? 0) >= max) return false;
    await tables.rateLimits.update(row.$id, { hits: (row.hits ?? 0) + 1 } as never);
    return true;
  } catch {
    return true; // limiter storage down: fail open rather than lock everyone out
  }
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] || req.headers.get("x-real-ip") || "unknown").trim();
}
