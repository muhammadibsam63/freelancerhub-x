import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Deliverable } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(req.url);
  const contractId = url.searchParams.get("contractId");
  const filter: any = {};
  if (contractId) filter.contractId = contractId;
  const items = await Deliverable.find(filter).sort({ createdAt: -1 }).lean();
  return Response.json({ items: items.map((i: any) => ({ ...i, id: String(i._id) })) });
}

export async function POST(req: NextRequest) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const item = await Deliverable.create({ ...body, freelancerId: session.id });
  return Response.json({ item: { ...item.toObject(), id: String(item._id) } });
}

export async function PUT(req: NextRequest) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const { id, ...rest } = body;
  const item = await Deliverable.findByIdAndUpdate(id, rest, { new: true }).lean();
  return Response.json({ item: { ...item, id: String((item as any)._id) } });
}