import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Assessment, Question } from "@/lib/models";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectDB();
  const { id } = await params;
  const a = await Assessment.findById(id).lean();
  if (!a) return Response.json({ error: "Not found" }, { status: 404 });
  const qs = await Question.find({ assessmentId: id }).lean();
  const safe = qs.map((q: any) => ({ id: String(q._id), type: q.type, prompt: q.prompt, options: q.options, points: q.points }));
  return Response.json({ assessment: { ...a, id: String((a as any)._id) }, questions: safe });
}