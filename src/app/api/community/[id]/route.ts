import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { CommunityPost, CommunityReply, User } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await connectDB();
  const { id } = await ctx.params;
  const post = await CommunityPost.findById(id).lean();
  if (!post) return Response.json({ error: "Not found" }, { status: 404 });
  const replies = await CommunityReply.find({ postId: id }).sort({ createdAt: 1 }).lean();
  const users = await User.find({ _id: { $in: replies.map((r: any) => r.authorId) } }).select("name").lean();
  const nameMap = new Map(users.map((u: any) => [String(u._id), u.name]));
  return Response.json({
    replies: replies.map((r: any) => ({ id: String(r._id), body: r.body, createdAt: r.createdAt, authorName: nameMap.get(String(r.authorId)) || "Member" })),
    locked: post.locked,
  });
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Sign in to reply." }, { status: 401 });
  const { id } = await ctx.params;
  const post = await CommunityPost.findById(id);
  if (!post) return Response.json({ error: "Not found" }, { status: 404 });
  if (post.locked) return Response.json({ error: "This thread is locked." }, { status: 403 });
  const body = await req.json().catch(() => null);
  const content = String(body?.body || "").trim();
  if (content.length < 2) return Response.json({ error: "Write a reply first." }, { status: 400 });
  const reply = await CommunityReply.create({ postId: id, authorId: session.id, body: content });
  return Response.json({ reply: { id: String(reply._id), body: reply.body, authorName: session.name } }, { status: 201 });
}

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Sign in to report." }, { status: 401 });
  const { id } = await ctx.params;
  const body = await req.json().catch(() => ({}));
  if (body?.action === "report") {
    const post = await CommunityPost.findByIdAndUpdate(id, { $inc: { reports: 1 } }, { new: true }).lean();
    if (!post) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json({ ok: true, reports: (post as any).reports });
  }
  return Response.json({ error: "Unknown action" }, { status: 400 });
}
