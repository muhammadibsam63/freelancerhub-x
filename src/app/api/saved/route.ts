import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { FreelancerProfile, Project, SavedItem, User } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(req.url);
  const kind = url.searchParams.get("kind");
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

  return Response.json({
    ids: items.map((i: any) => ({ kind: i.kind, id: String(i.targetId) })),
    projects: projects.map((p: any) => ({ ...p, id: String(p._id) })),
    talent: profiles.map((p: any) => ({
      ...p, id: String(p._id), userId: String(p.userId),
      name: nameMap.get(String(p.userId)) || "Freelancer",
    })),
  });
}

export async function POST(req: NextRequest) {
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
}
