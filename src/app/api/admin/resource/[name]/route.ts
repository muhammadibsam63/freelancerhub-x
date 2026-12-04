import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import {
  AdminLog, Assessment, CommunityPost, Contract, Dispute, Interview, NewsletterSubscriber,
  PortfolioItem, Project, Proposal, Review, SupportTicket, Transaction, User, VerificationRequest,
  WithdrawalRequest,
} from "@/lib/models";
import { getSession } from "@/lib/auth";

type ResourceConfig = {
  model: any;
  /** Field used for the status filter chips. */
  statusKey?: string;
  /** Fields an admin may write, per resource. */
  writable: string[];
  /** Extra fields hidden from responses. */
  exclude?: string;
  sortable: string[];
};

const CONFIG: Record<string, ResourceConfig> = {
  users: { model: User, statusKey: "status", writable: ["status", "role"], sortable: ["createdAt", "name", "role", "status"] },
  projects: { model: Project, statusKey: "status", writable: ["status"], sortable: ["createdAt", "title", "status", "budgetMin"] },
  proposals: { model: Proposal, statusKey: "status", writable: ["status"], sortable: ["createdAt", "bidAmount", "status"] },
  interviews: { model: Interview, statusKey: "status", writable: ["status"], sortable: ["createdAt", "overallScore", "status"] },
  verifications: { model: VerificationRequest, statusKey: "status", writable: ["status", "reviewerNote"], sortable: ["createdAt", "status", "kind"] },
  community: { model: CommunityPost, statusKey: "space", writable: ["hidden", "pinned", "locked"], sortable: ["createdAt", "likes"] },
  disputes: { model: Dispute, statusKey: "status", writable: ["status", "resolution"], sortable: ["createdAt", "status"] },
  reviews: { model: Review, statusKey: "rating", writable: [], sortable: ["createdAt", "rating"] },
  support: { model: SupportTicket, statusKey: "status", writable: ["status", "priority"], sortable: ["createdAt", "status", "priority"] },
  activity: { model: AdminLog, statusKey: "action", writable: [], sortable: ["createdAt", "action"] },
  subscribers: { model: NewsletterSubscriber, statusKey: "status", writable: ["status"], sortable: ["createdAt", "status"] },
  portfolios: { model: PortfolioItem, statusKey: "verificationStatus", writable: ["verificationStatus", "verificationNotes"], sortable: ["createdAt", "verificationStatus"] },
  transactions: { model: Transaction, statusKey: "status", writable: [], sortable: ["createdAt", "amount", "status"], exclude: "" },
  withdrawals: { model: WithdrawalRequest, statusKey: "status", writable: ["status"], sortable: ["createdAt", "amount", "status"] },
  contracts: { model: Contract, statusKey: "status", writable: [], sortable: ["createdAt", "amount", "status"] },
  assessments: { model: Assessment, statusKey: "difficulty", writable: ["published"], sortable: ["createdAt", "title", "difficulty"] },
  admins: { model: User, statusKey: "status", writable: ["status", "role"], sortable: ["createdAt", "name", "role"] },
};

const TEXT_FIELDS = [
  "title", "body", "subject", "action", "email", "reason", "comment", "skill",
  "name", "message", "description", "note", "resolution", "reviewerNote", "verificationNotes",
];

function clampInt(value: string | null, fallback: number, min: number, max: number) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.trunc(n)));
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ name: string }> }) {
  const session = await getSession();
  if (!session || !session.role.includes("admin")) return Response.json({ error: "Forbidden" }, { status: 403 });
  const { name } = await ctx.params;
  const cfg = CONFIG[name];
  if (!cfg) return Response.json({ error: "Unknown resource" }, { status: 404 });
  await connectDB();

  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim();
  const status = url.searchParams.get("status") || "";
  const page = clampInt(url.searchParams.get("page"), 1, 1, 10_000);
  const pageSize = clampInt(url.searchParams.get("pageSize"), 12, 5, 100);
  const sortParam = url.searchParams.get("sort") || "createdAt";
  const sort = cfg.sortable.includes(sortParam) ? sortParam : "createdAt";
  const dir = url.searchParams.get("dir") === "asc" ? 1 : -1;

  const filter: Record<string, any> = {};
  if (name === "admins") filter.role = { $in: ["admin", "superadmin"] };

  if (q) {
    filter.$or = TEXT_FIELDS.map((field) => ({ [field]: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } }));
    if (name === "admins") {
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
      ];
      filter.role = { $in: ["admin", "superadmin"] };
    }
  }

  if (status && cfg.statusKey) {
    const key = cfg.statusKey;
    filter[key] = key === "rating" ? Number(status) : status;
  }

  const [items, total, statusValues] = await Promise.all([
    cfg.model.find(filter).sort({ [sort]: dir }).skip((page - 1) * pageSize).limit(pageSize).lean(),
    cfg.model.countDocuments(filter),
    cfg.model.distinct(cfg.statusKey || "status", name === "admins" ? { role: { $in: ["admin", "superadmin"] } } : {}),
  ]);

  const userIds = new Set<string>();
  for (const item of items as any[]) {
    for (const key of ["userId", "authorId", "raisedBy", "reviewerId", "revieweeId", "actorId", "freelancerId", "clientId", "createdBy"]) {
      if (item[key]) userIds.add(String(item[key]));
    }
  }
  const users = await User.find({ _id: { $in: [...userIds] } }).select("name email role").lean();
  const map = new Map(users.map((u: any) => [String(u._id), u]));

  return Response.json({
    items: (items as any[]).map((item) => {
      const person: any = map.get(
        String(item.userId || item.authorId || item.raisedBy || item.reviewerId || item.freelancerId || item.clientId || item.actorId || item.createdBy || "")
      );
      const { passwordHash, ...rest } = item;
      void passwordHash;
      return {
        ...rest,
        id: String(item._id),
        personName: person?.name || "",
        personEmail: person?.email || "",
        personRole: person?.role || "",
      };
    }),
    total,
    page,
    pageSize,
    statuses: statusValues.filter((v: unknown) => v !== null && v !== undefined).map(String).sort(),
    sort,
    dir: dir === 1 ? "asc" : "desc",
  });
}

export async function PUT(req: NextRequest, ctx: { params: Promise<{ name: string }> }) {
  const session = await getSession();
  if (!session || !session.role.includes("admin")) return Response.json({ error: "Forbidden" }, { status: 403 });
  const { name } = await ctx.params;
  const cfg = CONFIG[name];
  if (!cfg) return Response.json({ error: "Unknown resource" }, { status: 404 });
  if (!cfg.writable.length) return Response.json({ error: "This resource is read-only" }, { status: 405 });

  await connectDB();
  const body = await req.json().catch(() => null);
  const { id, ...rest } = body || {};
  if (!id) return Response.json({ error: "Missing id" }, { status: 400 });

  const update: Record<string, unknown> = {};
  for (const key of cfg.writable) if (rest[key] !== undefined) update[key] = rest[key];
  if (!Object.keys(update).length) return Response.json({ error: "Nothing to update" }, { status: 400 });

  if (name === "admins" && String(id) === session.id) {
    return Response.json({ error: "You cannot change your own admin account from here" }, { status: 400 });
  }

  const item: any = await cfg.model.findByIdAndUpdate(id, update, { new: true }).lean();
  if (!item) return Response.json({ error: "Not found" }, { status: 404 });

  if (name === "verifications" && update.status === "approved" && item.kind) {
    const { FreelancerProfile } = await import("@/lib/models");
    await FreelancerProfile.updateOne({ userId: item.userId }, { verified: true });
  }

  await AdminLog.create({
    actorId: session.id,
    action: `update:${name}`,
    target: String(id),
    metadata: update,
  });

  return Response.json({ ok: true, item: { ...item, id: String(item._id) } });
}
