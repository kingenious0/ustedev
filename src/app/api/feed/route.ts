import { NextResponse } from "next/server";
import { getCurrentUser, errorResponse } from "@/server/auth";
import { getFeedPage, type FeedFilter, type FeedSort } from "@/server/feed";

/**
 * Append pagination for the home feed: returns the next page of render-ready
 * PostRow props (same server assembly as the SSR first page). Public like
 * the feed itself; anonymous authorship/view counts stay server-gated.
 */
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const filterRaw = url.searchParams.get("filter") ?? "all";
    const filter = (["gist", "questions", "polls", "projects"].includes(filterRaw) ? filterRaw : "all") as FeedFilter;
    const sortRaw = url.searchParams.get("sort") ?? "new";
    const sort = (sortRaw === "hot" || sortRaw === "top" ? sortRaw : "new") as FeedSort;
    const page = Math.max(0, parseInt(url.searchParams.get("page") ?? "0", 10) || 0);
    const viewer = await getCurrentUser();
    const { items, hasMore } = await getFeedPage({
      viewer,
      filter,
      sort,
      page,
      view: url.searchParams.get("view") ?? undefined,
    });
    return NextResponse.json({ items, hasMore, page });
  } catch (e) {
    return errorResponse(e);
  }
}
