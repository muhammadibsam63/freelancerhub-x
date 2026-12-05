import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { User, FreelancerProfile } from "@/lib/models";
import { hashPassword, createSession } from "@/lib/auth";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["freelancer", "client"]).default("freelancer"),
});

export async function POST(req: NextRequest) {
  try {
    await connectDB();
  } catch (err) {
    console.error("[auth/register] database unavailable:", err instanceof Error ? err.message : err);
    return Response.json(
      { error: "Sign-up is temporarily unavailable because the database is not configured. Please try again shortly." },
      { status: 503 }
    );
  }
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.flatten() }, { status: 400 });
  const { name, email, password, role } = parsed.data;
  const exists = await User.findOne({ email });
  if (exists) return Response.json({ error: "Email already registered" }, { status: 409 });
  const passwordHash = await hashPassword(password);
  const user = await User.create({ name, email, passwordHash, role });
  if (role === "freelancer") {
    await FreelancerProfile.create({ userId: user._id });
  }
  await createSession({ id: String(user._id), name, email, role });
  return Response.json({ user: { id: String(user._id), name, email, role } });
}