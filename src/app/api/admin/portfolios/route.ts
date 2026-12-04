import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { PortfolioItem } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || !session.role.includes("admin")) return Response.json({ error: "Forbidden" }, { status: 403 });
  await connectDB();
  const items = await PortfolioItem.find().sort({ createdAt: -1 }).limit(100).lean();
  return Response.json({ items: items.map((i: any) => ({ ...i, id: String(i._id) })) });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || !session.role.includes("admin")) return Response.json({ error: "Forbidden" }, { status: 403 });
  await connectDB();
  const body = await req.json();
  const { id, verificationStatus, verificationNotes } = body;
  const item = await PortfolioItem.findByIdAndUpdate(id, { verificationStatus, verificationNotes }, { new: true }).lean();
  return Response.json({ item: { ...item, id: String((item as any)._id) } });
}