import { connectDB } from "@/lib/db";
import { Attempt, FreelancerProfile, Project } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function GET() {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const [profile, attempts, projects] = await Promise.all([
    FreelancerProfile.findOne({ userId: session.id }).lean(),
    Attempt.find({ userId: session.id, status: "completed" }).sort({ percentage: -1 }).limit(5).lean(),
    Project.find({ status: "approved" }).sort({ createdAt: -1 }).limit(60).lean(),
  ]);

  if (!profile) {
    return Response.json({ matches: [], profileReady: false, message: "Create your freelancer profile to unlock matchmaking." });
  }

  const skills = ((profile as any).skills || []).map((s: string) => s.toLowerCase());
  const avgScore = attempts.length ? Math.round(attempts.reduce((sum, a: any) => sum + (a.percentage || 0), 0) / attempts.length) : 0;

  const matches = projects.map((p: any) => {
    const required = (p.skills || []).map((s: string) => s.toLowerCase());
    const overlap = required.filter((s: string) => skills.some((mine: string) => mine === s || mine.includes(s) || s.includes(mine)));
    const skillScore = required.length ? (overlap.length / required.length) * 70 : 20;
    const evidenceScore = (avgScore / 100) * 20;
    const availabilityScore = (profile as any).availability === "available" ? 10 : 4;
    const score = Math.round(skillScore + evidenceScore + availabilityScore);
    const reasons: string[] = [];
    if (overlap.length) reasons.push(`${overlap.length} of ${required.length} required skills match`);
    if (avgScore) reasons.push(`assessment evidence at ${avgScore}%`);
    if ((profile as any).availability === "available") reasons.push("you are marked available");
    if (!(profile as any).verified) reasons.push("verification would strengthen this match");
    return {
      id: String(p._id),
      title: p.title,
      category: p.category,
      budgetMin: p.budgetMin,
      budgetMax: p.budgetMax,
      experienceLevel: p.experienceLevel,
      skills: p.skills || [],
      matchedSkills: overlap,
      createdAt: p.createdAt,
      score,
      reasons,
    };
  }).sort((a, b) => b.score - a.score).slice(0, 8);

  return Response.json({ matches, profileReady: true, averageAssessment: avgScore });
}
