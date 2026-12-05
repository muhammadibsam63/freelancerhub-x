import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Proposal, User, Project } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try { await connectDB(); } catch { return Response.json({ proposals: [] }); }
  const { id } = await params;
  const proposals = await Proposal.find({ projectId: id }).sort({ createdAt: -1 }).lean();
  const fids = [...new Set(proposals.map((p: any) => String(p.freelancerId)))];
  const users = await User.find({ _id: { $in: fids } }).select("name").lean();
  const umap = new Map(users.map((u: any) => [String(u._id), u.name]));
  return Response.json({ proposals: proposals.map((p: any) => ({ ...p, id: String(p._id), freelancerName: umap.get(String(p.freelancerId)) || "Freelancer" })) });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "freelancer") return Response.json({ error: "Only freelancers" }, { status: 403 });
  const { id } = await params;
  const body = await req.json();
  const existing = await Proposal.findOne({ projectId: id, freelancerId: session.id });
  if (existing) return Response.json({ error: "Already applied" }, { status: 409 });
  const proposal = await Proposal.create({ projectId: id, freelancerId: session.id, ...body });
  await Project.findByIdAndUpdate(id, { $inc: { proposalsCount: 1 } });
  return Response.json({ proposal: { ...proposal.toObject(), id: String(proposal._id) } });
}