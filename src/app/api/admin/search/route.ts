import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Project, Proposal, User } from "@/lib/models";
import { getSession } from "@/lib/auth";

/** Backs the ⌘K command palette. Searches real records only. */
export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || !session.role.includes("admin")) return Response.json({ error: "Forbidden" }, { status: 403 });

  const q = (new URL(req.url).searchParams.get("q") || "").trim();
  if (q.length < 2) return Response.json({ results: [] });

  await connectDB();
  const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");

  const [users, projects, proposals] = await Promise.all([
    User.find({ $or: [{ name: rx }, { email: rx }] }).limit(5).select("name email role").lean(),
    Project.find({ title: rx }).limit(5).select("title status").lean(),
    Proposal.find({ $or: [{ coverLetter: rx }] }).limit(3).select("status").lean(),
  ]);

  const results = [
    ...users.map((u: any) => ({
      id: `user-${u._id}`,
      kind: "User",
      label: u.name,
      detail: `${u.email} · ${u.role}`,
      href: `/admin/users?q=${encodeURIComponent(u.email)}`,
    })),
    ...projects.map((p: any) => ({
      id: `project-${p._id}`,
      kind: "Project",
      label: p.title,
      detail: `Brief · ${p.status}`,
      href: `/admin/projects?q=${encodeURIComponent(p.title)}`,
    })),
    ...proposals.map((p: any) => ({
      id: `proposal-${p._id}`,
      kind: "Proposal",
      label: "Proposal submission",
      detail: `Status ${p.status}`,
      href: "/admin/proposals",
    })),
  ];

  return Response.json({ results });
}
