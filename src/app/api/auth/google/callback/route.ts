import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import { connectDB } from "@/lib/db";
import { FreelancerProfile, User } from "@/lib/models";
import { createSession, hashPassword } from "@/lib/auth";

type IdTokenPayload = { email?: string; email_verified?: boolean; name?: string; sub?: string };

function decodeIdToken(idToken: string): IdTokenPayload | null {
  try {
    const [, payload] = idToken.split(".");
    if (!payload) return null;
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as IdTokenPayload;
  } catch {
    return null;
  }
}

/** Google OAuth callback: exchanges the code, then creates or resumes a session. */
export async function GET(req: NextRequest) {
  const origin = process.env.APP_URL || req.nextUrl.origin;
  const jar = await cookies();
  const adminIntent = jar.get("oauth_admin")?.value === "1";
  jar.delete("oauth_admin");
  const loginPath = adminIntent ? "/admin/login" : "/login";
  const fail = (reason: string) => Response.redirect(new URL(`${loginPath}?oauth=${reason}`, origin), 302);

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return fail("unconfigured");

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const expectedState = jar.get("oauth_state")?.value;
  jar.delete("oauth_state");

  if (!code) return fail("cancelled");
  if (!state || !expectedState || state !== expectedState) return fail("state");

  const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${origin}/api/auth/google/callback`;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });
  if (!tokenRes.ok) return fail("token");
  const tokens = (await tokenRes.json()) as { id_token?: string };
  const profile = tokens.id_token ? decodeIdToken(tokens.id_token) : null;
  if (!profile?.email) return fail("profile");

  await connectDB();
  const email = profile.email.toLowerCase();
  let user = await User.findOne({ email });

  if (!user) {
    // Random local password: this account signs in through Google only until
    // the owner sets one via the password reset flow.
    const passwordHash = await hashPassword(randomBytes(24).toString("hex"));
    user = await User.create({
      name: profile.name || email.split("@")[0],
      email,
      passwordHash,
      role: "freelancer",
      emailVerified: Boolean(profile.email_verified),
    });
    await FreelancerProfile.create({ userId: user._id });
  }

  if (user.status !== "active") return fail("suspended");

  if (adminIntent && !String(user.role).includes("admin")) return fail("notadmin");

  await createSession({ id: String(user._id), name: user.name, email: user.email, role: user.role });
  const target = user.role === "client" ? "/client/dashboard" : user.role.includes("admin") ? "/admin" : "/dashboard";
  return Response.redirect(new URL(target, origin), 302);
}
