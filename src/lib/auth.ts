import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { connectDB } from "./db";
import { User } from "./models";

const SECRET = new TextEncoder().encode(process.env.AUTH_SECRET || "dev-secret-change-me-in-prod-please-32chars");

export type SessionUser = { id: string; name: string; email: string; role: string };

export async function hashPassword(p: string) {
  return bcrypt.hash(p, 10);
}
export async function verifyPassword(p: string, hash: string) {
  return bcrypt.compare(p, hash);
}

export async function createSession(user: SessionUser, remember = true) {
  const token = await new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(remember ? "7d" : "12h")
    .sign(SECRET);
  const jar = await cookies();
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  };
  // Without "remember me" the cookie is a browser-session cookie.
  jar.set("session", token, remember ? { ...options, maxAge: 60 * 60 * 24 * 7 } : options);
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete("session");
}

export async function getSession(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get("session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload as unknown as SessionUser;
  } catch {
    return null;
  }
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;
  await connectDB();
  const u = await User.findById(session.id).lean();
  return u ? { ...u, id: String(u._id) } : null;
}

export async function requireUser() {
  const u = await getCurrentUser();
  if (!u) throw new Error("UNAUTHORIZED");
  return u;
}

export async function requireRole(roles: string[]) {
  const u = await requireUser();
  if (!roles.includes((u as any).role)) throw new Error("FORBIDDEN");
  return u;
}

export function apiError(msg: string, status = 400) {
  return Response.json({ error: msg }, { status });
}