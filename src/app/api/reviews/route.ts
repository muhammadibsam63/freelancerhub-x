import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Contract, Review, User } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function GET() {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const [received, written] = await Promise.all([
    Review.find({ revieweeId: session.id }).sort({ createdAt: -1 }).lean(),
    Review.find({ reviewerId: session.id }).sort({ createdAt: -1 }).lean(),
  ]);
  const ids = [...new Set([...received, ...written].map((r: any) => String(r.reviewerId === session.id ? r.revieweeId : r.reviewerId)))];
  const users = await User.find({ _id: { $in: ids } }).select("name").lean();
  const map = new Map(users.map((u: any) => [String(u._id), u.name]));
  const shape = (r: any) => ({
    id: String(r._id), rating: r.rating, comment: r.comment, createdAt: r.createdAt, contractId: String(r.contractId),
    person: map.get(String(r.reviewerId === session.id ? r.revieweeId : r.reviewerId)) || "Member",
  });
  return Response.json({ received: received.map(shape), written: written.map(shape) });
}

export async function POST(req: NextRequest) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const contract = await Contract.findById(body?.contractId).lean();
  if (!contract) return Response.json({ error: "Contract not found." }, { status: 404 });
  const c: any = contract;
  if (c.status !== "completed") return Response.json({ error: "Reviews are only available on completed contracts." }, { status: 400 });
  const isClient = String(c.clientId) === session.id;
  const isFreelancer = String(c.freelancerId) === session.id;
  if (!isClient && !isFreelancer) return Response.json({ error: "Forbidden" }, { status: 403 });
  const revieweeId = isClient ? c.freelancerId : c.clientId;
  const existing = await Review.findOne({ contractId: c._id, reviewerId: session.id });
  if (existing) return Response.json({ error: "You already reviewed this contract." }, { status: 409 });
  const rating = Math.min(5, Math.max(1, Number(body?.rating) || 5));
  const review = await Review.create({
    contractId: c._id, reviewerId: session.id, revieweeId,
    rating, quality: rating, communication: rating, professionalism: rating, timeliness: rating,
    comment: String(body?.comment || "").slice(0, 2000),
  });
  return Response.json({ review: { id: String(review._id) } }, { status: 201 });
}
