import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { User, AdminLog } from "@/lib/models";
import { verifyPassword, createSession } from "@/lib/auth";
import { z } from "zod";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  remember: z.boolean().optional().default(true),
});

// In-process rate limiter: 10 attempts per 15 minutes per IP.
const attempts = new Map<string, { count: number; resetAt: number }>();
function rateLimit(key: string): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }
  if (entry.count >= 10) {
    return { ok: false, retryAfter: Math.ceil((entry.resetAt - now) / 1000) };
  }
  entry.count += 1;
  return { ok: true, retryAfter: 0 };
}

const MAX_FAILED = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  const rl = rateLimit(`ip:${ip}`);
  if (!rl.ok) {
    return Response.json({ error: `Too many attempts. Try again in ${Math.ceil(rl.retryAfter / 60)} minutes.` }, { status: 429 });
  }

  try {
    await connectDB();
  } catch (err) {
    console.error("[auth/login] database unavailable:", err instanceof Error ? err.message : err);
    return Response.json(
      { error: "Sign-in is temporarily unavailable because the database is not configured. Please try again shortly." },
      { status: 503 }
    );
  }
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Invalid input" }, { status: 400 });

  const email = parsed.data.email.toLowerCase().trim();
  const user = await User.findOne({ email });

  // Unknown email: same generic failure, no enumeration.
  if (!user) {
    return Response.json({ error: "Invalid credentials" }, { status: 401 });
  }

  // Lockout check.
  if (user.lockoutUntil && new Date(user.lockoutUntil).getTime() > Date.now()) {
    const mins = Math.ceil((new Date(user.lockoutUntil).getTime() - Date.now()) / 60000);
    return Response.json({ error: `Account temporarily locked. Try again in ${mins} minute(s).` }, { status: 423 });
  }

  if (user.status !== "active") return Response.json({ error: "Account suspended" }, { status: 403 });

  const ok = await verifyPassword(parsed.data.password, user.passwordHash);
  const isAdmin = String(user.role).includes("admin");

  if (!ok) {
    const failed = (user.failedLoginAttempts || 0) + 1;
    const update: Record<string, unknown> = { failedLoginAttempts: failed };
    if (failed >= MAX_FAILED) {
      update.lockoutUntil = new Date(Date.now() + LOCKOUT_MS);
      update.failedLoginAttempts = 0;
    }
    await User.updateOne({ _id: user._id }, { $set: update });

    if (isAdmin) {
      await AdminLog.create({
        actorId: user._id,
        action: "login:failed",
        target: String(user._id),
        metadata: { email, ip, attempts: failed },
      }).catch(() => {});
    }
    return Response.json({ error: "Invalid credentials" }, { status: 401 });
  }

  // Success: reset counters.
  await User.updateOne({ _id: user._id }, { $set: { failedLoginAttempts: 0, lockoutUntil: null } });

  if (isAdmin) {
    await AdminLog.create({
      actorId: user._id,
      action: "login:success",
      target: String(user._id),
      metadata: { email, ip },
    }).catch(() => {});
  }

  await createSession({ id: String(user._id), name: user.name, email: user.email, role: user.role }, parsed.data.remember);
  return Response.json({ user: { id: String(user._id), name: user.name, email: user.email, role: user.role } });
}
