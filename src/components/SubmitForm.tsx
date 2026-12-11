"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { parseTags } from "@/lib/format";

type Tab = "project" | "discussion" | "secret";

const inputCls = "w-full bg-transparent border-0 border-b border-border-hairline focus:border-accent focus:ring-0 focus:outline-none py-2.5 px-0 text-[13px] leading-[20px] text-text-primary placeholder:text-text-faint transition-colors duration-state-change ease-state-change";
const labelCls = "block font-label text-label-md tracking-wide text-text-meta mb-1";

export function SubmitForm({ communities, initialTab, initialTitle = "" }: { communities: { slug: string; name: string }[]; initialTab: Tab; initialTitle?: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>(initialTab);
  const [title, setTitle] = useState(initialTitle);
  const [body, setBody] = useState("");
  const [community, setCommunity] = useState("");
  const [techStack, setTechStack] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [lookingFor, setLookingFor] = useState("");
  const [status, setStatus] = useState("shipped");
  const [intent, setIntent] = useState("none");
  const [openCollab, setOpenCollab] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const communityValid = useMemo(
    () => !community.trim() || communities.some((c) => c.slug === community.trim().replace(/^c\//, "").toLowerCase()),
    [community, communities],
  );

  const valid = useMemo(() => {
    if (tab === "secret") return body.trim().length > 0;
    if (!title.trim()) return false;
    if (tab === "project" && !repoUrl.trim()) return false;
    if (community.trim() && !communityValid) return false;
    return true;
  }, [tab, title, body, repoUrl, community, communityValid]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    setError("");
    try {
      if (tab === "secret") {
        const res = await fetch("/api/secrets", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ body: body.trim() }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.status === 401) { router.push("/login"); return; }
        if (!res.ok) { setError(data.error || "Could not post that."); return; }
        router.push(data.id ? `/secrets/${data.id}` : "/secrets");
        router.refresh();
        return;
      }
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          type: tab,
          title: title.trim(),
          body: body.trim(),
          community_slug: community.trim().replace(/^c\//, "").toLowerCase(),
          tech_stack: parseTags(techStack),
          repo_url: repoUrl.trim(),
          live_url: liveUrl.trim(),
          looking_for: lookingFor.trim(),
          collab_intent: intent,
          is_open_to_collab: openCollab,
          status: tab === "project" ? status : null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) { router.push("/login"); return; }
      if (!res.ok) { setError(data.error || "Could not post that."); return; }
      router.push(data.id ? `/post/${data.id}` : "/");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "project", label: "Project" },
    { key: "discussion", label: "Discussion" },
    { key: "secret", label: "Secret" },
  ];

  return (
    <form onSubmit={submit} className="flex flex-col gap-xl">
      <div className="flex items-center gap-lg border-b border-border-hairline">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`relative font-label text-label-md py-2 transition-colors duration-state-change ease-state-change ${
              tab === t.key ? "text-text-primary after:absolute after:left-0 after:right-0 after:-bottom-px after:h-[2px] after:bg-accent" : "text-text-meta hover:text-accent"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "secret" && (
        <div className="border border-accent px-md py-md">
          <p className="text-accent text-[13px] leading-[20px]">Posting anonymously. Admins can still see this. You can&apos;t edit it after posting.</p>
        </div>
      )}

      {tab !== "secret" && (
        <>
          <div>
            <label className={labelCls} htmlFor="f-title">Title</label>
            <input id="f-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="what did you build or want to discuss?" className={inputCls} maxLength={256} />
          </div>
          <div>
            <label className={labelCls} htmlFor="f-body">Body</label>
            <textarea id="f-body" value={body} onChange={(e) => setBody(e.target.value)} rows={6} placeholder="write it plain. links are fine." className={`${inputCls} resize-y`} />
          </div>
          <div>
            <label className={labelCls} htmlFor="f-community">Community</label>
            <div className="flex items-center border-b border-border-hairline focus-within:border-accent transition-colors duration-state-change ease-state-change">
              <span className="font-label text-[13px] text-text-meta select-none pr-[2px]">c/</span>
              <input
                id="f-community"
                value={community}
                onChange={(e) => setCommunity(e.target.value)}
                placeholder="webdev"
                list="community-options"
                className="flex-1 bg-transparent border-0 focus:ring-0 focus:outline-none py-2.5 px-0 text-[13px] leading-[20px] text-text-primary placeholder:text-text-faint"
              />
            </div>
            <datalist id="community-options">
              {communities.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </datalist>
            {community.trim() && !communityValid && <p className="font-label text-label-md text-danger mt-sm">That community doesn&apos;t exist.</p>}
          </div>
        </>
      )}

      {tab === "secret" && (
        <div>
          <label className={labelCls} htmlFor="f-secret">Secret</label>
          <textarea id="f-secret" value={body} onChange={(e) => setBody(e.target.value)} rows={6} placeholder="say the honest thing." className={`${inputCls} resize-y`} maxLength={4000} />
          <p className="font-label text-label-sm text-text-faint mt-sm">Anonymous to everyone but admins. Be honest, not cruel.</p>
        </div>
      )}

      {tab === "project" && (
        <>
          <div>
            <label className={labelCls} htmlFor="f-tech">Tech stack</label>
            <input id="f-tech" value={techStack} onChange={(e) => setTechStack(e.target.value)} placeholder="next.js, tailwind, appwrite" className={inputCls} />
            <p className="font-label text-label-sm text-text-faint mt-sm">Separate with commas.</p>
          </div>
          <div>
            <label className={labelCls} htmlFor="f-repo">Repo URL</label>
            <input id="f-repo" value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)} placeholder="https://github.com/you/project" className={inputCls} inputMode="url" />
          </div>
          <div>
            <label className={labelCls} htmlFor="f-live">Live URL <span className="text-text-faint">(optional)</span></label>
            <input id="f-live" value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} placeholder="https://..." className={inputCls} inputMode="url" />
          </div>
          <div>
            <label className={labelCls} htmlFor="f-looking">Looking for</label>
            <input id="f-looking" value={lookingFor} onChange={(e) => setLookingFor(e.target.value)} placeholder="React Native, iOS" className={inputCls} />
          </div>
          <div className="flex items-center gap-xl flex-wrap">
            <div>
              <label className={labelCls} htmlFor="f-status">Status</label>
              <select id="f-status" value={status} onChange={(e) => setStatus(e.target.value)} className="bg-canvas border-0 border-b border-border-hairline focus:border-accent focus:ring-0 focus:outline-none py-2 px-0 text-[13px] text-text-primary">
                <option value="shipped">Shipped</option>
                <option value="in_progress">In progress</option>
                <option value="abandoned">Abandoned</option>
              </select>
            </div>
            <div>
              <label className={labelCls} htmlFor="f-intent">Collab intent</label>
              <select id="f-intent" value={intent} onChange={(e) => setIntent(e.target.value)} className="bg-canvas border-0 border-b border-border-hairline focus:border-accent focus:ring-0 focus:outline-none py-2 px-0 text-[13px] text-text-primary">
                <option value="none">None</option>
                <option value="seeking_teammates">Looking for teammates</option>
                <option value="seeking_team">Looking to join</option>
              </select>
            </div>
          </div>
          <label className="flex items-center gap-sm cursor-pointer w-fit">
            <input type="checkbox" checked={openCollab} onChange={(e) => setOpenCollab(e.target.checked)} className="accent-[#e8b44a] w-4 h-4 bg-transparent border-border-hairline" />
            <span className="font-label text-label-md text-text-secondary">Open to collab</span>
          </label>
        </>
      )}

      {tab === "discussion" && (
        <div>
          <label className={labelCls} htmlFor="f-intent2">Collab intent</label>
          <select id="f-intent2" value={intent} onChange={(e) => setIntent(e.target.value)} className="bg-canvas border-0 border-b border-border-hairline focus:border-accent focus:ring-0 focus:outline-none py-2 px-0 text-[13px] text-text-primary">
            <option value="none">None</option>
            <option value="seeking_teammates">Looking for teammates</option>
            <option value="seeking_team">Looking to join</option>
          </select>
          <input value={lookingFor} onChange={(e) => setLookingFor(e.target.value)} placeholder="Looking for (optional) — e.g. a designer" className={`${inputCls} mt-md`} />
        </div>
      )}

      {error && <p className="font-label text-label-md text-danger">{error}</p>}
      <div>
        <button type="submit" disabled={!valid || busy} className="bg-accent text-on-accent font-label text-label-md px-lg py-2 disabled:bg-surface-container disabled:text-text-faint disabled:cursor-not-allowed transition-colors duration-state-change ease-state-change">
          {busy ? "Posting..." : tab === "secret" ? "Post secret" : "Post"}
        </button>
      </div>
    </form>
  );
}
