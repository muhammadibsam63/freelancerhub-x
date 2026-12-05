import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { withDB } from "@/lib/db-guard";
import { Notification } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function GET() {
  return Response.json(
    await withDB(async () => {
      await connectDB();
      const session = await getSession();
      if (!session) return { notifications: [], unread: 0 };
      const items = await Notification.find({ userId: session.id }).sort({ createdAt: -1 }).limit(50).lean();
      const unread = await Notification.countDocuments({ userId: session.id, read: false });
      return { notifications: items.map((n: any) => ({ ...n, id: String(n._id) })), unread };
    }, { notifications: [], unread: 0 })
  );
}

export async function PUT(req: NextRequest) {
  return withDB(async () => {
    await connectDB();
    const session = await getSession();
    if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
    const body = await req.json();
    if (body.all) await Notification.updateMany({ userId: session.id }, { read: true });
    else if (body.id) await Notification.findByIdAndUpdate(body.id, { read: true });
    return Response.json({ ok: true });
  }, Response.json({ ok: true }));
}
