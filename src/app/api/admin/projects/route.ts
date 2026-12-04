import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Project } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || !session.role.includes("admin")) return Response.json({ error: "Forbidden" }, { status: 403 });
  await connectDB();
  const url = new URL(req.url);
  const status = url.searchParams.get("status") || "";
  const filter: any = {};
  if (status) filter.status = status;
  const projects = await Project.find(filter).sort({ createdAt: -1 }).limit(100).lean();
  return Response.json({ projects: projects.map((p: any) => ({ ...p, id: String(p._id) })) });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || !session.role.includes("admin")) return Response.json({ error: "Forbidden" }, { status: 403 });
  await connectDB();
  const body = await req.json();
  const { id, status, rejectionReason } = body;
  const update: any = {};
  if (status) update.status = status;
  if (rejectionReason) update.rejectionReason = rejectionReason;
  const p = await Project.findByIdAndUpdate(id, update, { new: true }).lean();
  return Response.json({ project: { ...p, id: String((p as any)._id) } });
}