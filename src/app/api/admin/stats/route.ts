import { connectDB } from "@/lib/db";
import {
  AdminLog,
  Assessment,
  Attempt,
  Contract,
  Dispute,
  Interview,
  PortfolioItem,
  Project,
  Proposal,
  Review,
  SupportTicket,
  Transaction,
  User,
  VerificationRequest,
  WithdrawalRequest,
} from "@/lib/models";
import { getSession } from "@/lib/auth";

const MONTHS = 6;

function monthKeys() {
  const out: { key: string; label: string }[] = [];
  const now = new Date();
  for (let i = MONTHS - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: d.toLocaleString("en-US", { month: "short" }),
    });
  }
  return out;
}

/** Monthly counts for one collection, aligned to the last six months. */
async function byMonth(model: any, match: Record<string, unknown> = {}) {
  const since = new Date();
  since.setMonth(since.getMonth() - (MONTHS - 1));
  since.setDate(1);
  since.setHours(0, 0, 0, 0);

  const rows: { _id: string; count: number }[] = await model.aggregate([
    { $match: { ...match, createdAt: { $gte: since } } },
    { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } }, count: { $sum: 1 } } },
  ]);
  const map = new Map(rows.map((r) => [r._id, r.count]));
  return monthKeys().map((m) => ({ month: m.label, value: map.get(m.key) || 0 }));
}

export async function GET() {
  const session = await getSession();
  if (!session || !session.role.includes("admin")) return Response.json({ error: "Forbidden" }, { status: 403 });
  await connectDB();

  const [
    users, freelancers, clients, admins, suspended, activeUsers,
    projects, publishedProjects, pendingProjects, rejectedProjects,
    proposals, contracts, activeContracts, completedContracts, cancelledContracts,
    assessments, attempts, interviews, portfolios, pendingVerifications,
    openDisputes, openTickets, reviews, transactions, completedPayments,
    pendingWithdrawals,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "freelancer" }),
    User.countDocuments({ role: "client" }),
    User.countDocuments({ role: { $in: ["admin", "superadmin"] } }),
    User.countDocuments({ status: "suspended" }),
    User.countDocuments({ status: "active" }),
    Project.countDocuments(),
    Project.countDocuments({ status: { $in: ["approved", "published", "open", "in_progress"] } }),
    Project.countDocuments({ status: "pending" }),
    Project.countDocuments({ status: "rejected" }),
    Proposal.countDocuments(),
    Contract.countDocuments(),
    Contract.countDocuments({ status: "active" }),
    Contract.countDocuments({ status: "completed" }),
    Contract.countDocuments({ status: "cancelled" }),
    Assessment.countDocuments(),
    Attempt.countDocuments(),
    Interview.countDocuments(),
    PortfolioItem.countDocuments(),
    VerificationRequest.countDocuments({ status: { $in: ["pending", "under_review"] } }),
    Dispute.countDocuments({ status: { $in: ["open", "investigating"] } }),
    SupportTicket.countDocuments({ status: { $in: ["open", "in_progress"] } }),
    Review.countDocuments(),
    Transaction.countDocuments(),
    Transaction.aggregate([
      { $match: { type: "payment", status: "completed" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    WithdrawalRequest.countDocuments({ status: "pending" }),
  ]);

  const [userSeries, projectSeries, freelancerSeries, clientSeries, contractSeries, categories, scores, recent] =
    await Promise.all([
      byMonth(User),
      byMonth(Project),
      byMonth(User, { role: "freelancer" }),
      byMonth(User, { role: "client" }),
      byMonth(Contract),
      Project.aggregate([
        { $match: { status: { $in: ["approved", "published", "open", "in_progress"] } } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]),
      Attempt.aggregate([
        { $bucket: { groupBy: "$score", boundaries: [0, 50, 70, 85, 101], default: "other", output: { count: { $sum: 1 } } } },
      ]),
      Promise.all([
        User.find().sort({ createdAt: -1 }).limit(4).select("name email role createdAt").lean(),
        Project.find().sort({ createdAt: -1 }).limit(4).select("title status createdAt").lean(),
        Proposal.find().sort({ createdAt: -1 }).limit(4).select("status createdAt projectId").lean(),
        VerificationRequest.find().sort({ createdAt: -1 }).limit(4).select("kind status createdAt").lean(),
        SupportTicket.find().sort({ createdAt: -1 }).limit(4).select("subject status priority createdAt").lean(),
      ]),
    ]);

  const [recentUsers, recentProjects, recentProposals, recentVerifications, recentTickets] = recent;

  const feed = [
    ...recentUsers.map((u: any) => ({
      type: "registration",
      title: `${u.name} joined as ${u.role}`,
      detail: u.email,
      at: u.createdAt,
      href: "/admin/users",
    })),
    ...recentProjects.map((p: any) => ({
      type: "project",
      title: p.title,
      detail: `Brief ${p.status}`,
      at: p.createdAt,
      href: "/admin/projects",
    })),
    ...recentProposals.map((p: any) => ({
      type: "proposal",
      title: "New proposal submitted",
      detail: `Status ${p.status}`,
      at: p.createdAt,
      href: "/admin/proposals",
    })),
    ...recentVerifications.map((v: any) => ({
      type: "verification",
      title: `${v.kind} verification request`,
      detail: `Status ${v.status}`,
      at: v.createdAt,
      href: "/admin/verifications",
    })),
    ...recentTickets.map((t: any) => ({
      type: "support",
      title: t.subject,
      detail: `${t.priority} priority · ${t.status}`,
      at: t.createdAt,
      href: "/admin/support",
    })),
  ]
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, 8);

  const scoreLabels: Record<string, string> = { "0": "0–49", "50": "50–69", "70": "70–84", "85": "85–100" };

  return Response.json({
    stats: {
      users, freelancers, clients, admins, suspended, activeUsers,
      projects, publishedProjects, pendingProjects, rejectedProjects,
      proposals, contracts, activeContracts, completedContracts, cancelledContracts,
      assessments, attempts, interviews, portfolios, pendingVerifications,
      openDisputes, openTickets, reviews, transactions,
      revenue: completedPayments[0]?.total || 0,
      pendingWithdrawals,
    },
    series: {
      users: userSeries,
      projects: projectSeries,
      freelancers: freelancerSeries,
      clients: clientSeries,
      contracts: contractSeries,
      categories: categories.map((c: any) => ({ name: c._id || "Uncategorised", value: c.count })),
      scores: scores.map((s: any) => ({ name: scoreLabels[String(s._id)] || "Other", value: s.count })),
    },
    pending: [
      { label: "Projects awaiting review", count: pendingProjects, href: "/admin/projects?status=pending" },
      { label: "Verification requests", count: pendingVerifications, href: "/admin/verifications?status=pending" },
      { label: "Open disputes", count: openDisputes, href: "/admin/disputes?status=open" },
      { label: "Support tickets", count: openTickets, href: "/admin/support?status=open" },
      { label: "Payout requests", count: pendingWithdrawals, href: "/admin/payments?tab=withdrawals" },
    ],
    feed,
    generatedAt: new Date().toISOString(),
  });
}
