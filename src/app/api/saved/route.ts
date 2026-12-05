import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { withDB } from "@/lib/db-guard";
import { FreelancerProfile, Project, SavedItem, User } from "@/lib/models";
import { getSession } from "@/lib/auth";

const EMPTY = { ids: [], projects: [], talent: [] };

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const kind = url.searchParams.get("kind");

  return Response.json(
    await withDB(async () => {
      await connectDB();
      const session = await getSession();
      if (!session) return EMPTY;
      const filter: Record<string, unknown> = { userId: session.id };
      if (kind) filter.kind = kind;
      const items = await SavedItem.find(filter).sort({ createdAt: -1 }).lean();

      const projectIds = items.filter((i: any) => i.kind === "project").map((i: any) => i.targetId);
      const talentIds = items.filter((i: any) => i.kind === "talent").map((i: any) => i.targetId);

      const [projects, profiles] = await Promise.all([
        Project.find({ _id: { $in: projectIds } }).lean(),
        FreelancerProfile.find({ _id: { $in: talentIds } }).lean(),
      ]);

      const userIds = [...new Set(profiles.map((p: any) => String(p.userId)))];
      const users = await User.find({ _id: { $in: userIds } }).select("name").lean();
      const nameMap = new Map(users.map((u: any) => [String(u._id), u.name]));

      return {
        ids: items.map((i: any) => ({ kind: i.kind, id: String(i.targetId) })),
        projects: projects.map((p: any) => ({ ...p, id: String(p._id) })),
        talent: profiles.map((p: any) => ({
          ...p, id: String(p._id), userId: String(p.userId),
          name: nameMap.get(String(p.userId)) || "Freelancer",
        })),
      };
    }, EMPTY)
  );
}

export async function POST(req: NextRequest) {
  return withDB(async () => {
    await connectDB();
    const session = await getSession();
    if (!session) return Response.json({ error: "Sign in to save items." }, { status: 401 });
    const body = await req.json().catch(() => null);
    const kind = body?.kind === "talent" ? "talent" : body?.kind === "project" ? "project" : null;
    const targetId = String(body?.targetId || "");
    if (!kind || !targetId) return Response.json({ error: "Invalid request." }, { status: 400 });

    const existing = await SavedItem.findOne({ userId: session.id, kind, targetId });
    if (existing) {
      await existing.deleteOne();
      return Response.json({ saved: false });
    }
    await SavedItem.create({ userId: session.id, kind, targetId });
    return Response.json({ saved: true });
  }, Response.json({ saved: false, offline: true }));
}
