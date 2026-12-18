import { redirect } from "next/navigation";

/** Secret ids were preserved as post ids in the migration — deep links keep working. */
export default async function SecretDetailRedirect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/post/${id}`);
}
