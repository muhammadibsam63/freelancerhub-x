import { connectDB } from "@/lib/db";
import { withDB } from "@/lib/db-guard";
import { Attempt, Contract, FreelancerProfile, Interview, PortfolioItem, Project, Review, User } from "@/lib/models";

export const dynamic = "force-dynamic";

const EMPTY: any = { stats: {}, talent: [], projects: [], categories: [] };

export async function GET() {
  return Response.json(
    await withDB(async () => {
      await connectDB();

      const [freelancers, clients, projectCount, completedContracts, assessmentAttempts, portfolios, reviews, verifiedTalent, interviews] =
        await Promise.all([
          User.countDocuments({ role: "freelancer" }),
          User.countDocuments({ role: "client" }),
          Project.countDocuments({ status: "approved" }),
          Contract.countDocuments({ status: "completed" }),
          Attempt.countDocuments({ status: "completed" }),
          PortfolioItem.countDocuments(),
          Review.countDocuments(),
          FreelancerProfile.countDocuments({ verified: true }),
          Interview.countDocuments({ status: "completed" }),
        ]);

      const [profiles, projects, categoryAgg] = await Promise.all([
        FreelancerProfile.find({}).sort({ talentScore: -1, createdAt: -1 }).limit(4).lean(),
        Project.find({ status: "approved" }).sort({ createdAt: -1 }).limit(4).lean(),
        Project.aggregate([
          { $match: { status: "approved" } },
          { $group: { _id: "$category", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 8 },
        ]),
      ]);

      const userIds = [...profiles.map((p: any) => p.userId), ...projects.map((p: any) => p.clientId)];
      const users = await User.find({ _id: { $in: userIds } }).select("name").lean();
      const nameMap = new Map(users.map((u: any) => [String(u._id), u.name]));

      return {
        stats: {
          freelancers,
          clients,
          projects: projectCount,
          completedContracts,
          assessmentAttempts,
          portfolios,
          reviews,
          verifiedTalent,
          interviews,
        },
        talent: profiles.map((p: any) => ({
          id: String(p._id),
          userId: String(p.userId),
          name: nameMap.get(String(p.userId)) || "Freelancer",
          headline: p.headline || "",
          skills: p.skills || [],
          talentScore: p.talentScore || 0,
          hourlyRate: p.hourlyRate || 0,
          availability: p.availability,
          verified: Boolean(p.verified),
          location: p.location || "",
          avatarUrl: p.avatarUrl || "",
        })),
        projects: projects.map((p: any) => ({
          id: String(p._id),
          title: p.title,
          description: p.description,
          category: p.category,
          skills: p.skills || [],
          budgetMin: p.budgetMin,
          budgetMax: p.budgetMax,
          duration: p.duration,
          experienceLevel: p.experienceLevel,
          proposalsCount: p.proposalsCount,
          clientName: nameMap.get(String(p.clientId)) || "Client",
          createdAt: p.createdAt,
        })),
        categories: categoryAgg.map((c: any) => ({ name: c._id || "Other", count: c.count })),
      };
    }, EMPTY)
  );
}
