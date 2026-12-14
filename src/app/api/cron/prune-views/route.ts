import { NextResponse } from "next/server";
import { tables } from "@/server/appwrite";
import { errorResponse } from "@/server/auth";

/** Retention: keep 90 days of view data. Invoked daily by Vercel Cron (see vercel.json). */
export async function GET(req: Request) {
  try {
    const secret = process.env.CRON_SECRET;
    if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const cutoffDay = new Date(Date.now() - 90 * 24 * 3600 * 1000).toISOString().slice(0, 10);
    const cutoffIso = new Date(Date.now() - 90 * 24 * 3600 * 1000).toISOString();

    let dailyDeleted = 0;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const daily = await tables.postViewsDaily.list({ queries: (q: any) => [q.lessThan("day", cutoffDay), q.limit(500)] });
    for (const row of daily.rows) {
      await tables.postViewsDaily.delete(row.$id).catch(() => undefined);
      dailyDeleted++;
    }
    let viewsDeleted = 0;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const views = await tables.postViews.list({ queries: (q: any) => [q.lessThan("$createdAt", cutoffIso), q.limit(500)] });
    for (const row of views.rows) {
      await tables.postViews.delete(row.$id).catch(() => undefined);
      viewsDeleted++;
    }
    return NextResponse.json({ ok: true, dailyDeleted, viewsDeleted, cutoffDay });
  } catch (e) {
    return errorResponse(e);
  }
}
