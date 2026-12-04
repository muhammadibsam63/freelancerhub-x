import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Contract, Proposal, Project, User } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function GET() {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const filter = session.role === "client" ? { clientId: session.id } : { freelancerId: session.id };
  const contracts = await Contract.find(filter).sort({ createdAt: -1 }).lean();
  return Response.json({ contracts: contracts.map((c: any) => ({ ...c, id: String(c._id) })) });
}

export async function POST(req: NextRequest) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { proposalId } = await req.json();
  const proposal = await Proposal.findById(proposalId);
  if (!proposal) return Response.json({ error: "Not found" }, { status: 404 });
  const project = await Project.findById(proposal.projectId);
  if (!project) return Response.json({ error: "Project not found" }, { status: 404 });
  if (String(project.clientId) !== session.id) return Response.json({ error: "Forbidden" }, { status: 403 });
  const contract = await Contract.create({
    projectId: project._id, clientId: project.clientId, freelancerId: proposal.freelancerId, proposalId: proposal._id,
    title: project.title, amount: proposal.bidAmount, status: "awarded",
  });
  proposal.status = "accepted";
  await proposal.save();
  project.status = "closed";
  await project.save();
  // reject other proposals
  await Proposal.updateMany({ projectId: project._id, _id: { $ne: proposal._id } }, { status: "rejected" });
  return Response.json({ contract: { ...contract.toObject(), id: String(contract._id) } });
}