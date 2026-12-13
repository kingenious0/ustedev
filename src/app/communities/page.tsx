import { getCurrentUser } from "@/server/auth";
import { listCommunities, listMemberships } from "@/server/repos";
import { CommunityList, CreateCommunityForm } from "@/components/CommunityList";

export const dynamic = "force-dynamic";

export const metadata = { title: "Communities" };

export default async function CommunitiesPage() {
  const viewer = await getCurrentUser();
  const res = await listCommunities(100);
  const memberships = viewer ? await listMemberships(viewer.$id) : null;
  const joinedIds = (memberships?.rows ?? []).map((m) => m.community_id);

  return (
    <div>
      <div className="flex items-end justify-between gap-4 flex-wrap mb-[18px]">
        <div>
          <h1 className="text-page-title text-tx-strong">Communities</h1>
          <p className="text-[14.5px] text-tx-body mt-1">Find the people building what you&apos;re building.</p>
        </div>
        {viewer && <CreateCommunityForm />}
      </div>
      <CommunityList
        communities={res.rows.map((c) => ({ id: c.$id, slug: c.slug, name: c.name, description: c.description ?? "", member_count: c.member_count ?? 0, color: c.color ?? undefined }))}
        joinedIds={joinedIds}
        isLoggedIn={!!viewer}
      />
    </div>
  );
}
