import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Assessment, Question, Attempt } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const { assessmentId, answers, timeTaken } = body;
  const qs = await Question.find({ assessmentId }).lean();
  const qmap = new Map(qs.map((q: any) => [String(q._id), q]));
  let score = 0; let total = 0;
  for (const q of qs) { total += (q as any).points || 1; }
  for (const a of answers) {
    const q = qmap.get(a.questionId);
    if (!q) continue;
    if ((q as any).type === "mcq" && Number(a.answer) === (q as any).correctIndex) {
      score += (q as any).points || 1;
    }
  }
  const pct = total ? Math.round((score / total) * 100) : 0;
  const attempt = await Attempt.create({ assessmentId, userId: session.id, answers, score, total, percentage: pct, timeTaken, status: "completed" });
  return Response.json({ attempt: { ...attempt.toObject(), id: String(attempt._id) } });
}

export async function GET() {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const attempts = await Attempt.find({ userId: session.id }).sort({ createdAt: -1 }).lean();
  return Response.json({ attempts: attempts.map((a: any) => ({ ...a, id: String(a._id) })) });
}