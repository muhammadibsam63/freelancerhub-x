import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { PortfolioItem } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function GET() {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const items = await PortfolioItem.find({ userId: session.id }).sort({ createdAt: -1 }).lean();
  return Response.json({ items: items.map((i: any) => ({ ...i, id: String(i._id) })) });
}

export async function POST(req: NextRequest) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const item = await PortfolioItem.create({ ...body, userId: session.id });
  return Response.json({ item: { ...item.toObject(), id: String(item._id) } });
}