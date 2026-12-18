import Link from "next/link";
import { getCurrentUser } from "@/server/auth";
import { listCommunities, listMemberships } from "@/server/repos";
import { CommunityList, CreateCommunityForm } from "@/components/CommunityList";
import { Icon } from "@/components/icons";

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
      {/* Dev surfaces stay reachable, but secondary: Projects + Collab live here and in the desktop sidebar. */}
      <div className="flex items-center gap-2 flex-wrap mb-4">
        <Link href="/projects" className="inline-flex items-center gap-1.5 px-3 rounded-btn border border-line-input text-tx-body hover:text-tx-primary hover:border-line-emphasis text-[13.5px] min-h-[36px] transition-colors duration-state">
          <Icon name="cube" size={14} /> Projects
        </Link>
        <Link href="/collab" className="inline-flex items-center gap-1.5 px-3 rounded-btn border border-line-input text-tx-body hover:text-tx-primary hover:border-line-emphasis text-[13.5px] min-h-[36px] transition-colors duration-state">
          <Icon name="link" size={14} /> Collab board
        </Link>
      </div>
      <CommunityList
        communities={res.rows.map((c) => ({ id: c.$id, slug: c.slug, name: c.name, description: c.description ?? "", member_count: c.member_count ?? 0, color: c.color ?? undefined }))}
        joinedIds={joinedIds}
        isLoggedIn={!!viewer}
      />
    </div>
  );
}
