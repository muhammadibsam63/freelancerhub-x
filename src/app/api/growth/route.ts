import { connectDB } from "@/lib/db";
import {
  Attempt, Contract, FreelancerProfile, Interview, PortfolioItem, Proposal,
  VerificationRequest,
} from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function GET() {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const [profile, attempts, interviews, portfolio, proposals, contracts, verifications] = await Promise.all([
    FreelancerProfile.findOne({ userId: session.id }).lean(),
    Attempt.find({ userId: session.id, status: "completed" }).sort({ createdAt: -1 }).lean(),
    Interview.find({ userId: session.id, status: "completed" }).lean(),
    PortfolioItem.find({ userId: session.id }).lean(),
    Proposal.find({ freelancerId: session.id }).lean(),
    Contract.find({ freelancerId: session.id }).lean(),
    VerificationRequest.find({ userId: session.id }).lean(),
  ]);

  const p: any = profile || {};
  const checks = [
    { key: "headline", label: "Professional headline", done: Boolean(p.headline), weight: 10 },
    { key: "about", label: "Introduction", done: Boolean(p.about && p.about.length > 60), weight: 10 },
    { key: "skills", label: "At least 3 skills", done: (p.skills || []).length >= 3, weight: 10 },
    { key: "rate", label: "Hourly rate", done: Number(p.hourlyRate) > 0, weight: 5 },
    { key: "location", label: "Location", done: Boolean(p.location), weight: 5 },
    { key: "portfolio", label: "Portfolio evidence", done: portfolio.length > 0, weight: 20 },
    { key: "assessment", label: "Completed assessment", done: attempts.length > 0, weight: 20 },
    { key: "interview", label: "Completed interview", done: interviews.length > 0, weight: 10 },
    { key: "verification", label: "Requested verification", done: verifications.length > 0, weight: 10 },
  ];
  const completion = checks.reduce((sum, c) => sum + (c.done ? c.weight : 0), 0);

  const avgAssessment = attempts.length
    ? Math.round(attempts.reduce((s, a: any) => s + (a.percentage || 0), 0) / attempts.length)
    : 0;

  const recommendations: { title: string; body: string; href: string }[] = [];
  if (!attempts.length) recommendations.push({ title: "Take your first assessment", body: "A graded result is the fastest way to add credible evidence to your passport.", href: "/assessments" });
  if (!portfolio.length) recommendations.push({ title: "Add portfolio evidence", body: "Case studies with a live link and technical notes survive review far better than screenshots.", href: "/dashboard/portfolio" });
  if (!interviews.length) recommendations.push({ title: "Run a structured interview", body: "A scored interview report adds a communication signal to your profile.", href: "/ai-interview" });
  if ((p.skills || []).length < 3) recommendations.push({ title: "List at least three skills", body: "Matchmaking needs skills to compare; add the ones you can defend in an assessment.", href: "/dashboard/profile" });
  if (avgAssessment && avgAssessment < 75) recommendations.push({ title: "Retake your weakest assessment", body: "Retakes do not erase history, but a stronger recent score improves your average.", href: "/dashboard/assessments" });
  if (!verifications.length) recommendations.push({ title: "Request verification", body: "Submit portfolio evidence for human review to earn a verifiable badge.", href: "/dashboard/verification" });
  if (!recommendations.length) recommendations.push({ title: "Keep your evidence current", body: "You have covered the core signals. Refresh a case study or take an advanced assessment next.", href: "/assessments" });

  return Response.json({
    completion,
    checks,
    stats: {
      assessments: attempts.length,
      averageAssessment: avgAssessment,
      interviews: interviews.length,
      portfolio: portfolio.length,
      proposals: proposals.length,
      proposalsAccepted: proposals.filter((x: any) => x.status === "accepted").length,
      contracts: contracts.length,
      completedContracts: contracts.filter((x: any) => x.status === "completed").length,
      verifications: verifications.filter((v: any) => v.status === "approved").length,
    },
    profile: { headline: p.headline || "", skills: p.skills || [], availability: p.availability || "available" },
    recommendations: recommendations.slice(0, 5),
  });
}
