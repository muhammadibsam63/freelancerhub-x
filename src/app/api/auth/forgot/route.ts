import { NextRequest } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { PasswordResetToken, User } from "@/lib/models";

const schema = z.object({ email: z.string().email() });

/**
 * Starts a password reset.
 *
 * Always answers 200 with the same body so the endpoint cannot be used to
 * enumerate registered emails. No email provider is configured by default, so
 * outside production the one-time link is returned in the response for local
 * development only (never in production).
 */
export async function POST(req: NextRequest) {
  await connectDB();
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Enter a valid email address" }, { status: 400 });

  const email = parsed.data.email.toLowerCase().trim();
  const user = await User.findOne({ email });
  const generic = { ok: true, message: "If that email has an account, a reset link has been issued." };

  if (!user) return Response.json(generic);

  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  await PasswordResetToken.create({
    userId: user._id,
    tokenHash,
    expiresAt: new Date(Date.now() + 30 * 60 * 1000),
  });

  const origin = process.env.APP_URL || req.nextUrl.origin;
  const resetPath = `/reset-password?token=${token}`;

  // Delivery requires an email provider. Until one is configured we expose the
  // link only to a non-production server, clearly labelled in the UI.
  if (process.env.NODE_ENV !== "production") {
    return Response.json({ ...generic, devResetUrl: `${origin}${resetPath}` });
  }

  return Response.json(generic);
}
