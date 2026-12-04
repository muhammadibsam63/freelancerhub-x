import { NextRequest } from "next/server";
import { createHash } from "node:crypto";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { PasswordResetToken, User } from "@/lib/models";
import { hashPassword } from "@/lib/auth";

const schema = z.object({
  token: z.string().min(32),
  password: z.string().min(8, "Use at least 8 characters"),
});

/** Consumes a single-use reset token and replaces the password. */
export async function POST(req: NextRequest) {
  await connectDB();
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Invalid request" }, { status: 400 });
  }

  const tokenHash = createHash("sha256").update(parsed.data.token).digest("hex");
  const record = await PasswordResetToken.findOne({ tokenHash, usedAt: null });
  if (!record) return Response.json({ error: "This reset link is invalid or was already used" }, { status: 400 });
  if (record.expiresAt.getTime() < Date.now()) {
    return Response.json({ error: "This reset link has expired. Request a new one." }, { status: 400 });
  }

  const passwordHash = await hashPassword(parsed.data.password);
  await User.updateOne({ _id: record.userId }, { $set: { passwordHash } });
  record.usedAt = new Date();
  await record.save();

  // Invalidate any other outstanding tokens for the account.
  await PasswordResetToken.updateMany(
    { userId: record.userId, _id: { $ne: record._id }, usedAt: null },
    { $set: { usedAt: new Date() } }
  );

  return Response.json({ ok: true });
}
