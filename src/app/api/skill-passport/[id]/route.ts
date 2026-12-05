import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import {
  Assessment, Attempt, Contract, FreelancerProfile, Interview, PortfolioItem,
  Review, User, VerificationRequest,
} from "@/lib/models";

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try { await connectDB(); } catch { return Response.json({ error: "Passport unavailable" }, { status: 404 }); }
  const { id } = await ctx.params;

  const profile = await FreelancerProfile.findOne({ userId: id }).lean();
  const user = await User.findById(id).select("name role createdAt").lean();
  if (!profile || !user) return Response.json({ error: "Passport not found" }, { status: 404 });

  const [attempts, interviews, portfolio, contracts, reviews, verifications] = await Promise.all([
    Attempt.find({ userId: id, status: "completed" }).sort({ createdAt: -1 }).limit(20).lean(),
    Interview.find({ userId: id, status: "completed" }).sort({ createdAt: -1 }).limit(10).lean(),
    PortfolioItem.find({ userId: id }).sort({ createdAt: -1 }).lean(),
    Contract.find({ freelancerId: id }).sort({ createdAt: -1 }).lean(),
    Review.find({ revieweeId: id }).sort({ createdAt: -1 }).limit(10).lean(),
    VerificationRequest.find({ userId: id, status: "approved" }).lean(),
  ]);

  const assessmentIds = [...new Set(attempts.map((a: any) => String(a.assessmentId)))];
  const assessments = await Assessment.find({ _id: { $in: assessmentIds } }).select("title category difficulty").lean();
  const assessmentMap = new Map(assessments.map((a: any) => [String(a._id), a]));

  const completed = contracts.filter((c: any) => c.status === "completed");
  const totals = reviews.reduce((sum: number, r: any) => sum + (r.rating || 0), 0);

  return Response.json({
    user: { id, name: user.name, memberSince: (user as any).createdAt },
    profile: {
      headline: profile.headline, about: profile.about, skills: profile.skills,
      hourlyRate: profile.hourlyRate, availability: profile.availability,
      location: profile.location, talentScore: profile.talentScore,
      verified: profile.verified, avatarUrl: profile.avatarUrl,
    },
    assessments: attempts.map((a: any) => ({
      id: String(a._id), title: assessmentMap.get(String(a.assessmentId))?.title || "Assessment",
      category: assessmentMap.get(String(a.assessmentId))?.category || "",
      percentage: a.percentage, score: a.score, total: a.total, date: a.createdAt,
    })),
    interviews: interviews.map((i: any) => ({ id: String(i._id), skill: i.skill, difficulty: i.difficulty, score: i.overallScore, date: i.createdAt })),
    portfolio: portfolio.map((p: any) => ({
      id: String(p._id), title: p.title, description: p.description, type: p.type,
      url: p.url, technologies: p.technologies, verificationStatus: p.verificationStatus,
    })),
    contracts: { total: contracts.length, completed: completed.length },
    reviews: {
      count: reviews.length,
      average: reviews.length ? Math.round((totals / reviews.length) * 10) / 10 : 0,
      items: reviews.map((r: any) => ({ id: String(r._id), rating: r.rating, comment: r.comment, date: r.createdAt })),
    },
    verifications: verifications.map((v: any) => ({ id: String(v._id), kind: v.kind })),
  });
}
