import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { withDB } from "@/lib/db-guard";
import { FreelancerProfile, User } from "@/lib/models";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q") || "";
  const availability = url.searchParams.get("availability") || "";
  const verified = url.searchParams.get("verified") === "1";
  const portfolio = url.searchParams.get("portfolio") === "1";
  const minScore = Number(url.searchParams.get("minScore") || 0);
  const sort = url.searchParams.get("sort") || "score";
  const category = url.searchParams.get("category") || "";
  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const limit = Math.min(24, Math.max(6, Number(url.searchParams.get("limit") || 12)));

  const fallback = { talent: [], total: 0, page, pages: 1 };

  return Response.json(
    await withDB(async () => {
      await connectDB();

      const filter: Record<string, unknown> = {};
      if (availability) filter.availability = availability;
      if (verified) filter.verified = true;
      if (portfolio) filter.skills = { $exists: true, $ne: [] };
      if (minScore) filter.talentScore = { $gte: minScore };
      if (category) filter.skills = { $elemMatch: { $regex: category, $options: "i" } };

      if (q) {
        const matchedUsers = await User.find({ name: { $regex: q, $options: "i" }, role: "freelancer" }).select("_id").lean();
        filter.$or = [
          { headline: { $regex: q, $options: "i" } },
          { skills: { $elemMatch: { $regex: q, $options: "i" } } },
          { location: { $regex: q, $options: "i" } },
          { userId: { $in: matchedUsers.map((u: any) => u._id) } },
        ];
      }

      const sortMap: Record<string, Record<string, 1 | -1>> = {
        score: { talentScore: -1, createdAt: -1 },
        rate_low: { hourlyRate: 1 },
        rate_high: { hourlyRate: -1 },
        newest: { createdAt: -1 },
      };

      const [profiles, total] = await Promise.all([
        FreelancerProfile.find(filter).sort(sortMap[sort] || sortMap.score).skip((page - 1) * limit).limit(limit).lean(),
        FreelancerProfile.countDocuments(filter),
      ]);

      const uids = profiles.map((p: any) => p.userId);
      const users = await User.find({ _id: { $in: uids } }).select("name").lean();
      const umap = new Map(users.map((u: any) => [String(u._id), u.name]));

      return {
        talent: profiles.map((p: any) => ({
          ...p,
          id: String(p._id),
          userId: String(p.userId),
          name: umap.get(String(p.userId)) || "Freelancer",
        })),
        total,
        page,
        pages: Math.max(1, Math.ceil(total / limit)),
      };
    }, fallback)
  );
}
