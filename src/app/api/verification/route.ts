import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { VerificationRequest } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function GET() {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const requests = await VerificationRequest.find({ userId: session.id }).sort({ createdAt: -1 }).lean();
  return Response.json({ requests: requests.map((r: any) => ({ ...r, id: String(r._id) })) });
}

export async function POST(req: NextRequest) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const kind = ["identity", "portfolio", "skill"].includes(body?.kind) ? body.kind : "portfolio";
  const evidenceUrl = String(body?.evidenceUrl || "").trim();
  const note = String(body?.note || "").trim().slice(0, 2000);
  if (!evidenceUrl && !note) {
    return Response.json({ error: "Add an evidence link or a short note describing what should be reviewed." }, { status: 400 });
  }
  const existing = await VerificationRequest.findOne({ userId: session.id, kind, status: { $in: ["pending", "under_review"] } });
  if (existing) return Response.json({ error: "You already have an open request of this kind." }, { status: 409 });
  const request = await VerificationRequest.create({ userId: session.id, kind, evidenceUrl, note });
  return Response.json({ request: { ...request.toObject(), id: String(request._id) } }, { status: 201 });
}
