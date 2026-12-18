import { redirect } from "next/navigation";

/** Secrets became anonymous posts in the Campus feed (anonymity upgrade). */
export default function SecretsPage() {
  redirect("/?filter=posts");
}
