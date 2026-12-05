import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Project, User } from "@/lib/models";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try { await connectDB(); } catch { return Response.json({ project: null }); }
  const { id } = await params;
  const p = await Project.findById(id).lean();
  if (!p) return Response.json({ error: "Not found" }, { status: 404 });
  const client = await User.findById((p as any).clientId).select("name").lean();
  return Response.json({ project: { ...p, id: String((p as any)._id), clientName: (client as any)?.name || "Client" } });
}