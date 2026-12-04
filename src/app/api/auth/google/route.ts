import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";

/**
 * Starts Google OAuth when GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET are set.
 * Without credentials it redirects back with an explicit "unconfigured" flag
 * instead of pretending a sign-in happened.
 */
export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const origin = process.env.APP_URL || req.nextUrl.origin;
  const adminIntent = req.nextUrl.searchParams.get("admin") === "1";

  if (!clientId || !clientSecret) {
    const target = adminIntent ? "/admin/login?oauth=unconfigured" : "/login?oauth=unconfigured";
    return Response.redirect(new URL(target, origin), 302);
  }

  const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${origin}/api/auth/google/callback`;
  const state = randomBytes(16).toString("hex");
  const jar = await cookies();
  if (adminIntent) jar.set("oauth_admin", "1", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 600 });
  else jar.delete("oauth_admin");
  jar.set("oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });

  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("state", state);
  url.searchParams.set("prompt", "select_account");
  return Response.redirect(url, 302);
}
