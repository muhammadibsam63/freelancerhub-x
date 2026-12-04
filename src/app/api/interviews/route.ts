import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Interview } from "@/lib/models";
import { getSession } from "@/lib/auth";
import { hasAI, chat, demoQuestions } from "@/lib/ai";

export async function POST(req: NextRequest) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { skill, difficulty } = await req.json();

  let questions: { q: string }[] = demoQuestions(skill);
  if (hasAI()) {
    const content = await chat([
      { role: "system", content: "You generate technical interview questions. Return ONLY a JSON array of 5 objects with key 'q'." },
      { role: "user", content: `Generate 5 ${difficulty} interview questions for skill: ${skill}.` },
    ]);
    if (content) {
      try {
        const parsed = JSON.parse(content.replace(/```json|```/g, "").trim());
        if (Array.isArray(parsed)) questions = parsed.map((x: any) => ({ q: x.q || String(x) }));
      } catch {}
    }
  }

  const interview = await Interview.create({
    userId: session.id, skill, difficulty,
    questions: questions.map((q) => ({ q: q.q, a: "", score: 0, feedback: "" })),
    status: "in_progress",
  });
  return Response.json({ interview: { ...interview.toObject(), id: String(interview._id) }, demo: !hasAI() });
}

export async function GET() {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const interviews = await Interview.find({ userId: session.id }).sort({ createdAt: -1 }).lean();
  return Response.json({ interviews: interviews.map((i: any) => ({ ...i, id: String(i._id) })) });
}