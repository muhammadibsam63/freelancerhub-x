import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Conversation, User } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function GET() {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const convs = await Conversation.find({ participants: session.id }).sort({ updatedAt: -1 }).lean();
  const allIds = new Set<string>();
  convs.forEach((c: any) => { (c.participants || []).forEach((p: any) => allIds.add(String(p))); });
  const users = await User.find({ _id: { $in: [...allIds] } }).select("name").lean();
  const umap = new Map(users.map((u: any) => [String(u._id), u.name]));
  return Response.json({
    conversations: convs.map((c: any) => ({
      ...c, id: String(c._id),
      participantNames: (c.participants || []).map((p: any) => umap.get(String(p)) || "User"),
    })),
  });
}

export async function POST(req: NextRequest) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { participantId, projectId } = await req.json();
  let conv = await Conversation.findOne({ participants: { $all: [session.id, participantId] } });
  if (!conv) conv = await Conversation.create({ participants: [session.id, participantId], projectId: projectId || null });
  return Response.json({ conversation: { ...conv.toObject(), id: String(conv._id) } });
}