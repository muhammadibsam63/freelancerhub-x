import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || !session.role.includes("admin")) return Response.json({ error: "Forbidden" }, { status: 403 });
  await connectDB();
  const users = await User.find().select("-passwordHash").sort({ createdAt: -1 }).limit(100).lean();
  return Response.json({ users: users.map((u: any) => ({ ...u, id: String(u._id) })) });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || !session.role.includes("admin")) return Response.json({ error: "Forbidden" }, { status: 403 });
  await connectDB();
  const body = await req.json();
  const { id, status, role } = body;
  const update: any = {};
  if (status) update.status = status;
  if (role) update.role = role;
  const u = await User.findByIdAndUpdate(id, update, { new: true }).select("-passwordHash").lean();
  return Response.json({ user: { ...u, id: String((u as any)._id) } });
}