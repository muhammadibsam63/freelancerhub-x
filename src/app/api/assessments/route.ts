import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Assessment, Question } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function GET() {
  try { await connectDB(); } catch { return Response.json({ assessments: [] }); }
  const assessments = await Assessment.find({ published: true }).sort({ createdAt: -1 }).lean();
  return Response.json({ assessments: assessments.map((a: any) => ({ ...a, id: String(a._id) })) });
}

export async function POST(req: NextRequest) {
  await connectDB();
  const session = await getSession();
  if (!session || !session.role.includes("admin")) return Response.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  const a = await Assessment.create(body);
  return Response.json({ assessment: { ...a.toObject(), id: String(a._id) } });
}