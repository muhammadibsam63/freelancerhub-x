import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Contract, Deliverable, Project, User, WorkspaceTask } from "@/lib/models";
import { getSession } from "@/lib/auth";

async function loadContract(id: string, userId: string, role: string) {
  const contract = await Contract.findById(id).lean();
  if (!contract) return { error: "Contract not found", status: 404 as const };
  const isParty = String((contract as any).clientId) === userId || String((contract as any).freelancerId) === userId;
  if (!isParty && !role.includes("admin")) return { error: "Forbidden", status: 403 as const };
  return { contract };
}

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const res = await loadContract(id, session.id, session.role);
  if ("error" in res) return Response.json({ error: res.error }, { status: res.status });
  const contract: any = res.contract;

  const [project, client, freelancer, tasks, deliverables] = await Promise.all([
    Project.findById(contract.projectId).lean(),
    User.findById(contract.clientId).select("name email").lean(),
    User.findById(contract.freelancerId).select("name email").lean(),
    WorkspaceTask.find({ contractId: id }).sort({ createdAt: 1 }).lean(),
    Deliverable.find({ contractId: id }).sort({ createdAt: -1 }).lean(),
  ]);

  const activity = [
    { at: contract.createdAt, label: "Contract created", detail: `Awarded to ${(freelancer as any)?.name || "freelancer"}` },
    ...tasks.map((t: any) => ({ at: t.createdAt, label: `Task added: ${t.title}`, detail: t.status.replace("_", " ") })),
    ...deliverables.map((d: any) => ({ at: d.createdAt, label: `Deliverable submitted: ${d.title}`, detail: d.status.replace("_", " ") })),
  ].sort((a: any, b: any) => new Date(b.at).getTime() - new Date(a.at).getTime()).slice(0, 20);

  return Response.json({
    contract: { ...contract, id: String(contract._id) },
    project: project ? { id: String((project as any)._id), title: (project as any).title, description: (project as any).description, category: (project as any).category, skills: (project as any).skills } : null,
    client: client ? { name: (client as any).name } : null,
    freelancer: freelancer ? { name: (freelancer as any).name } : null,
    tasks: tasks.map((t: any) => ({ id: String(t._id), title: t.title, status: t.status, dueDate: t.dueDate, createdAt: t.createdAt })),
    deliverables: deliverables.map((d: any) => ({ id: String(d._id), title: d.title, description: d.description, fileUrl: d.fileUrl, status: d.status, feedback: d.feedback, createdAt: d.createdAt })),
    activity,
    role: session.role,
    viewerId: session.id,
  });
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const res = await loadContract(id, session.id, session.role);
  if ("error" in res) return Response.json({ error: res.error }, { status: res.status });
  const body = await req.json().catch(() => null);
  const title = String(body?.title || "").trim();
  if (!title) return Response.json({ error: "Task title is required." }, { status: 400 });
  const task = await WorkspaceTask.create({ contractId: id, title, dueDate: body.dueDate || "", createdBy: session.id });
  return Response.json({ task: { id: String(task._id), title: task.title, status: task.status, dueDate: task.dueDate, createdAt: task.createdAt } }, { status: 201 });
}

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const res = await loadContract(id, session.id, session.role);
  if ("error" in res) return Response.json({ error: res.error }, { status: res.status });
  const body = await req.json().catch(() => null);
  if (!body?.taskId || !["todo", "in_progress", "done"].includes(body?.status)) {
    return Response.json({ error: "Invalid task update." }, { status: 400 });
  }
  const task = await WorkspaceTask.findOneAndUpdate(
    { _id: body.taskId, contractId: id },
    { status: body.status },
    { new: true }
  ).lean();
  if (!task) return Response.json({ error: "Task not found." }, { status: 404 });
  return Response.json({ ok: true });
}
