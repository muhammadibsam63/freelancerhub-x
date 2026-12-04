import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { FreelancerProfile, User } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function GET() {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const profile = await FreelancerProfile.findOne({ userId: session.id }).lean();
  const user = await User.findById(session.id).select("name email role").lean();
  return Response.json({ profile, user });
}

export async function PUT(req: NextRequest) {
  await connectDB();
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  // Only professional fields are writable; role, verification and score are
  // derived server-side and can never be set by the client.
  const allowed = ["headline", "about", "skills", "experience", "education", "hourlyRate", "availability", "location", "avatarUrl", "coverUrl", "github", "website", "cvUrl"] as const;
  const update: Record<string, unknown> = {};
  for (const key of allowed) {
    if (body[key] === undefined) continue;
    if (key === "skills") {
      update.skills = Array.isArray(body.skills)
        ? body.skills.slice(0, 30).map((s: unknown) => String(s).slice(0, 40)).filter(Boolean)
        : [];
    } else if (key === "hourlyRate") {
      update.hourlyRate = Math.max(0, Number(body.hourlyRate) || 0);
    } else if (key === "availability") {
      update.availability = ["available", "busy", "unavailable"].includes(body.availability) ? body.availability : "available";
    } else if (key === "experience" || key === "education") {
      update[key] = Array.isArray(body[key]) ? body[key].slice(0, 20) : [];
    } else {
      update[key] = typeof body[key] === "string" ? body[key].slice(0, 4000) : body[key];
    }
  }

  const existing = await FreelancerProfile.findOne({ userId: session.id });
  const merged = { ...(existing?.toObject() || {}), ...update };
  const completion = [
    merged.headline, merged.about, (merged.skills || []).length >= 3 ? "x" : "",
    Number(merged.hourlyRate) > 0 ? "x" : "", merged.location,
  ].filter(Boolean).length * 20;
  update.profileCompletion = Math.min(100, completion);

  const profile = await FreelancerProfile.findOneAndUpdate(
    { userId: session.id },
    update,
    { new: true, upsert: true, setDefaultsOnInsert: true }
  ).lean();

  return Response.json({ profile });
}
