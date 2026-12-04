"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUsers, faPlus, faMessage, faFlag, faThumbtack, faLock,
  faArrowRight, faMagnifyingGlass, faCircleCheck,
} from "@fortawesome/free-solid-svg-icons";
import { PageHero } from "@/components/layout/PageHero";
import { scenes } from "@/lib/media";
import { cn } from "@/lib/utils";

type Post = {
  id: string; space: string; title: string; body: string; tags: string[];
  pinned: boolean; locked: boolean; reports: number; createdAt: string;
  authorName: string; replies: number;
};
type Reply = { id: string; body: string; createdAt: string; authorName: string };

const SPACES = ["All", "Development", "Design", "Blockchain", "Career Growth", "Freelancing", "Collaboration"];

export default function CommunityPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [space, setSpace] = useState("All");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [me, setMe] = useState<{ id: string; name: string } | null>(null);
  const [composer, setComposer] = useState(false);
  const [form, setForm] = useState({ title: "", body: "", space: "Freelancing", tags: "" });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [replyText, setReplyText] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (space !== "All") params.set("space", space);
    if (q) params.set("q", q);
    const res = await fetch(`/api/community?${params}`);
    const data = await res.json();
    setPosts(data.posts || []);
    setLoading(false);
  }, [space, q]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { fetch("/api/auth/me").then((r) => r.json()).then((d) => setMe(d.user)).catch(() => {}); }, []);

  async function createPost(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setNotice("");
    const res = await fetch("/api/community", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean) }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error || "Could not publish."); return; }
    setNotice("Published to the community.");
    setForm({ title: "", body: "", space: "Freelancing", tags: "" });
    setComposer(false);
    load();
  }

  async function openThread(id: string) {
    if (openId === id) { setOpenId(null); return; }
    setOpenId(id); setReplies([]);
    const res = await fetch(`/api/community/${id}`);
    const data = await res.json();
    setReplies(data.replies || []);
  }

  async function submitReply(id: string) {
    if (!replyText.trim()) return;
    const res = await fetch(`/api/community/${id}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ body: replyText }),
    });
    const data = await res.json();
    if (!res.ok) { setNotice(data.error || "Could not reply."); return; }
    setReplies((r) => [...r, data.reply]);
    setReplyText("");
    setPosts((p) => p.map((post) => post.id === id ? { ...post, replies: post.replies + 1 } : post));
  }

  async function report(id: string) {
    const res = await fetch(`/api/community/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "report" }) });
    setNotice(res.ok ? "Report sent to moderators." : "Sign in to report a post.");
  }

  return (
    <div>
      <PageHero
        eyebrow="Community hub"
        title={<>People doing <span className="bg-[linear-gradient(110deg,#4DD9F2,#367BFF,#28B8F5)] bg-clip-text text-transparent">the work.</span></>}
        copy="Six spaces for critique, collaboration and career strategy. Posts are moderated, reports are counted, and threads can be locked."
        scene={scenes.community}
        size="md"
      >
        {me ? (
          <button onClick={() => setComposer((c) => !c)} className="btn btn-primary btn-shine">
            <FontAwesomeIcon icon={faPlus} className="h-3 w-3" /> Start a discussion
          </button>
        ) : (
          <Link href="/login" className="btn btn-primary btn-shine">Sign in to post <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" /></Link>
        )}
      </PageHero>

      <div className="shell grid gap-6 py-10 lg:grid-cols-[1fr_280px]">
        <div>
          {(composer || notice || error) && (
            <div className="mb-5 space-y-3">
              {notice && <p className="rounded-xl border border-mint/30 bg-mint/10 px-4 py-3 text-sm text-foreground">{notice}</p>}
              {composer && (
                <form onSubmit={createPost} className="card space-y-3 p-5">
                  <input placeholder="A clear, specific title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
                  <textarea rows={5} placeholder="Context, what you tried, what you need…" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} required />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <select value={form.space} onChange={(e) => setForm({ ...form, space: e.target.value })}>
                      {SPACES.filter((s) => s !== "All").map((s) => <option key={s}>{s}</option>)}
                    </select>
                    <input placeholder="Tags (comma separated)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
                  </div>
                  {error && <p className="text-sm text-danger">{error}</p>}
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setComposer(false)} className="btn btn-ghost btn-sm">Cancel</button>
                    <button type="submit" className="btn btn-primary btn-sm">Publish</button>
                  </div>
                </form>
              )}
            </div>
          )}

          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <FontAwesomeIcon icon={faMagnifyingGlass} className="pointer-events-none absolute left-4 top-1/2 h-3 w-3 -translate-y-1/2 text-muted" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search discussions" className="pl-10" />
            </div>
            <div className="flex gap-1 overflow-x-auto pb-1">
              {SPACES.map((s) => (
                <button key={s} onClick={() => setSpace(s)} className={cn("whitespace-nowrap rounded-full border px-3 py-1.5 font-ui text-[0.72rem] font-medium transition-colors", space === s ? "border-accent bg-accent/10 text-accent" : "border-border text-muted hover:text-foreground")}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="space-y-3">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}</div>
          ) : posts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border-strong py-16 text-center">
              <FontAwesomeIcon icon={faUsers} className="h-6 w-6 text-muted" />
              <h2 className="mt-3 font-heading text-base font-semibold">No discussions in this space yet</h2>
              <p className="mt-1 text-sm text-muted">Be the first to start one.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {posts.map((p) => (
                <article key={p.id} className="card p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="badge badge-accent">{p.space}</span>
                    {p.pinned && <span className="badge"><FontAwesomeIcon icon={faThumbtack} className="h-2 w-2" /> pinned</span>}
                    {p.locked && <span className="badge"><FontAwesomeIcon icon={faLock} className="h-2 w-2" /> locked</span>}
                  </div>
                  <h2 className="mt-3 font-heading text-base font-semibold">{p.title}</h2>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{p.body}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-[0.7rem] text-muted">
                    <span>{p.authorName}</span>
                    <span>·</span>
                    <span>{new Date(p.createdAt).toLocaleDateString()}</span>
                    <button onClick={() => openThread(p.id)} className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 hover:text-foreground">
                      <FontAwesomeIcon icon={faMessage} className="h-2.5 w-2.5" /> {p.replies} replies
                    </button>
                    <button onClick={() => report(p.id)} className="inline-flex items-center gap-1.5 hover:text-danger" title="Report this post">
                      <FontAwesomeIcon icon={faFlag} className="h-2.5 w-2.5" /> report
                    </button>
                  </div>
                  {openId === p.id && (
                    <div className="mt-4 space-y-3 border-t border-border pt-4">
                      {replies.map((r) => (
                        <div key={r.id} className="rounded-xl bg-surface-2/60 p-3">
                          <div className="flex items-center gap-2 text-[0.7rem] text-muted">
                            <span className="font-semibold text-foreground">{r.authorName}</span>
                            <span>·</span>
                            <span>{new Date(r.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="mt-1 text-sm text-muted">{r.body}</p>
                        </div>
                      ))}
                      {replies.length === 0 && <p className="text-sm text-muted">No replies yet.</p>}
                      {me ? (
                        <div className="flex gap-2">
                          <input value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Add a thoughtful reply…" />
                          <button onClick={() => submitReply(p.id)} className="btn btn-primary btn-sm shrink-0">Reply</button>
                        </div>
                      ) : (
                        <Link href="/login" className="text-sm text-accent">Sign in to reply →</Link>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="card p-5">
            <h2 className="font-heading text-sm font-semibold">Community guidelines</h2>
            <ul className="mt-3 space-y-2.5 text-[0.8rem] text-muted">
              {["Critique the work, not the person.", "No recruitment spam or DM solicitation.", "Share context so answers can be specific.", "Reports are reviewed by moderators."].map((g) => (
                <li key={g} className="flex items-start gap-2"><FontAwesomeIcon icon={faCircleCheck} className="mt-1 h-2.5 w-2.5 shrink-0 text-mint" />{g}</li>
              ))}
            </ul>
          </div>
          <div className="card p-5">
            <h2 className="font-heading text-sm font-semibold">Spaces</h2>
            <div className="mt-3 space-y-1">
              {SPACES.filter((s) => s !== "All").map((s) => (
                <button key={s} onClick={() => setSpace(s)} className={cn("block w-full rounded-lg px-2 py-1.5 text-left text-[0.8rem]", space === s ? "bg-accent/10 text-accent" : "text-muted hover:bg-surface-2")}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
