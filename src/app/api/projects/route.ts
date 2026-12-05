import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Project, User } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try { await connectDB(); } catch { return Response.json({ projects: [], total: 0, page: 1, pages: 1 }); }
  const url = new URL(req.url);
  const q = url.searchParams.get("q") || "";
  const category = url.searchParams.get("category") || "";
  const status = url.searchParams.get("status") ?? "approved";
  const level = url.searchParams.get("level") || "";
  const min = Number(url.searchParams.get("min") || 0);
  const max = Number(url.searchParams.get("max") || 0);
  const sort = url.searchParams.get("sort") || "newest";
  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const limit = Math.min(24, Math.max(6, Number(url.searchParams.get("limit") || 9)));
  const mine = url.searchParams.get("mine") === "1";

  const session = await getSession();
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (level) filter.experienceLevel = level;
  if (mine) {
    if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
    filter.clientId = session.id;
  }
  if (q) {
    filter.$or = [
      { title: { $regex: q, $options: "i" } },
      { description: { $regex: q, $options: "i" } },
      { skills: { $elemMatch: { $regex: q, $options: "i" } } },
    ];
  }
  if (min || max) {
    const budget: Record<string, number> = {};
    if (min) budget.$gte = min;
    if (max) budget.$lte = max;
    filter.budgetMax = budget;
  }

  const sortMap: Record<string, Record<string, 1 | -1>> = {
    newest: { createdAt: -1 },
    budget_high: { budgetMax: -1 },
    budget_low: { budgetMin: 1 },
    proposals: { proposalsCount: -1 },
  };

  const [projects, total] = await Promise.all([
    Project.find(filter).sort(sortMap[sort] || sortMap.newest).skip((page - 1) * limit).limit(limit).lean(),
    Project.countDocuments(filter),
  ]);

  const clientIds = [...new Set(projects.map((p: any) => String(p.clientId)))];
  const clients = await User.find({ _id: { $in: clientIds } }).select("name").lean();
  const cmap = new Map(clients.map((c: any) => [String(c._id), c.name]));

  return Response.json({
    projects: projects.map((p: any) => ({
      ...p, id: String(p._id), clientName: cmap.get(String(p.clientId)) || "Client",
    })),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
  });
}

export async function POST(req: NextRequest) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "client") return Response.json({ error: "Only client accounts can publish briefs. Register a client account first." }, { status: 403 });
  const body = await req.json().catch(() => null);
  if (!body?.title || !body?.description) {
    return Response.json({ error: "A title and description are required." }, { status: 400 });
  }
  if (Number(body.budgetMax) < Number(body.budgetMin)) {
    return Response.json({ error: "Maximum budget must be greater than the minimum." }, { status: 400 });
  }
  const project = await Project.create({
    clientId: session.id,
    title: String(body.title).slice(0, 160),
    description: String(body.description).slice(0, 20000),
    category: body.category || "Web Development",
    skills: Array.isArray(body.skills) ? body.skills.slice(0, 20) : [],
    budgetMin: Number(body.budgetMin) || 0,
    budgetMax: Number(body.budgetMax) || 0,
    duration: body.duration || "",
    experienceLevel: ["entry", "intermediate", "expert"].includes(body.experienceLevel) ? body.experienceLevel : "intermediate",
    status: "pending",
  });
  return Response.json({ project: { ...project.toObject(), id: String(project._id) } }, { status: 201 });
}
