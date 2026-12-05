import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { CommunityPost, CommunityReply, User } from "@/lib/models";
import { getSession } from "@/lib/auth";

const SPACES = ["Development", "Design", "Blockchain", "Career Growth", "Freelancing", "Collaboration"];

export async function GET(req: NextRequest) {
  try { await connectDB(); } catch { return Response.json({ spaces: SPACES, posts: [] }); }
  const url = new URL(req.url);
  const space = url.searchParams.get("space") || "";
  const q = url.searchParams.get("q") || "";
  const filter: Record<string, unknown> = { hidden: false };
  if (space) filter.space = space;
  if (q) {
    filter.$or = [
      { title: { $regex: q, $options: "i" } },
      { body: { $regex: q, $options: "i" } },
      { tags: { $elemMatch: { $regex: q, $options: "i" } } },
    ];
  }
  const posts = await CommunityPost.find(filter).sort({ pinned: -1, createdAt: -1 }).limit(60).lean();
  const authorIds = [...new Set(posts.map((p: any) => String(p.authorId)))];
  const [authors, counts] = await Promise.all([
    User.find({ _id: { $in: authorIds } }).select("name role").lean(),
    CommunityReply.aggregate([{ $match: { postId: { $in: posts.map((p: any) => p._id) } } }, { $group: { _id: "$postId", count: { $sum: 1 } } }]),
  ]);
  const nameMap = new Map(authors.map((a: any) => [String(a._id), a.name]));
  const countMap = new Map(counts.map((c: any) => [String(c._id), c.count]));
  return Response.json({
    spaces: SPACES,
    posts: posts.map((p: any) => ({
      id: String(p._id), space: p.space, title: p.title, body: p.body, tags: p.tags,
      pinned: p.pinned, locked: p.locked, reports: p.reports, createdAt: p.createdAt,
      authorName: nameMap.get(String(p.authorId)) || "Member",
      replies: countMap.get(String(p._id)) || 0,
    })),
  });
}

export async function POST(req: NextRequest) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Sign in to post." }, { status: 401 });
  const body = await req.json().catch(() => null);
  const title = String(body?.title || "").trim();
  const content = String(body?.body || "").trim();
  if (title.length < 6) return Response.json({ error: "Give your post a clear title (6+ characters)." }, { status: 400 });
  if (content.length < 20) return Response.json({ error: "Add at least 20 characters of context." }, { status: 400 });
  const space = SPACES.includes(body?.space) ? body.space : "Freelancing";
  const tags = Array.isArray(body?.tags) ? body.tags.slice(0, 5).map((t: unknown) => String(t).slice(0, 24)) : [];
  const post = await CommunityPost.create({ authorId: session.id, space, title, body: content, tags });
  return Response.json({ post: { id: String(post._id) } }, { status: 201 });
}
