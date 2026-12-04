import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Message, Conversation } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(req.url);
  const conversationId = url.searchParams.get("conversationId");
  if (!conversationId) return Response.json({ error: "Missing conversationId" }, { status: 400 });
  const conv = await Conversation.findById(conversationId);
  if (!conv || !conv.participants.map(String).includes(session.id)) return Response.json({ error: "Forbidden" }, { status: 403 });
  const msgs = await Message.find({ conversationId }).sort({ createdAt: 1 }).lean();
  return Response.json({ messages: msgs.map((m: any) => ({ ...m, id: String(m._id) })) });
}

export async function POST(req: NextRequest) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const msg = await Message.create({ conversationId: body.conversationId, senderId: session.id, content: body.content });
  await Conversation.findByIdAndUpdate(body.conversationId, { lastMessage: body.content });
  return Response.json({ message: { ...msg.toObject(), id: String(msg._id) } });
}