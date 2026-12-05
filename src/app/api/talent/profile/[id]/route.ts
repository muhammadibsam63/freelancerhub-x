import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { FreelancerProfile, User } from "@/lib/models";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try { await connectDB(); } catch { return Response.json({ profile: null, user: null }); }
  const { id } = await params;
  const profile = await FreelancerProfile.findOne({ userId: id }).lean();
  if (!profile) return Response.json({ error: "Not found" }, { status: 404 });
  const user = await User.findById(id).select("name email").lean();
  return Response.json({ profile: { ...profile, id: String((profile as any)._id) }, user });
}