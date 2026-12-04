import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Contract } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const c = await Contract.findById(id).lean();
  if (!c) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ contract: { ...c, id: String((c as any)._id) } });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await req.json();
  const c = await Contract.findByIdAndUpdate(id, body, { new: true }).lean();
  return Response.json({ contract: { ...c, id: String((c as any)._id) } });
}