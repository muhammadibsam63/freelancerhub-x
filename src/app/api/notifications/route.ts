import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Notification } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function GET() {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const items = await Notification.find({ userId: session.id }).sort({ createdAt: -1 }).limit(50).lean();
  const unread = await Notification.countDocuments({ userId: session.id, read: false });
  return Response.json({ notifications: items.map((n: any) => ({ ...n, id: String(n._id) })), unread });
}

export async function PUT(req: NextRequest) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  if (body.all) await Notification.updateMany({ userId: session.id }, { read: true });
  else if (body.id) await Notification.findByIdAndUpdate(body.id, { read: true });
  return Response.json({ ok: true });
}