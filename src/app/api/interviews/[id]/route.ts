import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Interview } from "@/lib/models";
import { getSession } from "@/lib/auth";
import { hasAI, chat } from "@/lib/ai";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const iv = await Interview.findOne({ _id: id, userId: session.id }).lean();
  if (!iv) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ interview: { ...iv, id: String((iv as any)._id) } });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const iv = await Interview.findOne({ _id: id, userId: session.id });
  if (!iv) return Response.json({ error: "Not found" }, { status: 404 });
  const body = await req.json();
  const answers: { index: number; answer: string }[] = body.answers || [];
  for (const a of answers) {
    if (iv.questions[a.index]) iv.questions[a.index].a = a.answer;
  }

  // Evaluate
  let total = 0;
  if (hasAI()) {
    for (let i = 0; i < iv.questions.length; i++) {
      const q = iv.questions[i];
      const content = await chat([
        { role: "system", content: "You are an interview evaluator. Score the answer 0-10 and give brief feedback. Return JSON: {\"score\": number, \"feedback\": string}." },
        { role: "user", content: `Question: ${q.q}\nAnswer: ${q.a}` },
      ]);
      if (content) {
        try {
          const parsed = JSON.parse(content.replace(/```json|```/g, "").trim());
          q.score = Number(parsed.score) || 0;
          q.feedback = parsed.feedback || "";
        } catch { q.score = 5; q.feedback = "Evaluated"; }
      } else { q.score = 5; q.feedback = "Evaluated"; }
      total += q.score;
    }
    const reportContent = await chat([
      { role: "system", content: "Summarize interview performance in 3-5 sentences." },
      { role: "user", content: JSON.stringify(iv.questions) },
    ]);
    iv.report = reportContent || "Interview completed.";
  } else {
    for (const q of iv.questions) {
      const len = (q.a || "").length;
      q.score = Math.min(10, Math.max(1, Math.round(len / 60) + 2));
      q.feedback = len < 50 ? "Answer too brief." : "Reasonable response (demo scoring).";
      total += q.score;
    }
    iv.report = "Demo mode: scores are heuristic. Configure OPENAI_API_KEY for real AI evaluation.";
  }
  iv.overallScore = iv.questions.length ? Math.round((total / iv.questions.length) * 10) : 0;
  iv.status = "completed";
  await iv.save();
  return Response.json({ interview: { ...iv.toObject(), id: String(iv._id) } });
}