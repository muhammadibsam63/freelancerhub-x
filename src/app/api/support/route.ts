import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { SupportTicket } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const t = await SupportTicket.create({ userId: session.id, ...body });
  return Response.json({ ticket: { ...t.toObject(), id: String(t._id) } });
}

export async function GET() {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const filter = session.role.includes("admin") ? {} : { userId: session.id };
  const tickets = await SupportTicket.find(filter).sort({ createdAt: -1 }).lean();
  return Response.json({ tickets: tickets.map((t: any) => ({ ...t, id: String(t._id) })) });
}