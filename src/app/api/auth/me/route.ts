import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
export async function GET() {
  const u = await getCurrentUser();
  if (!u) return Response.json({ user: null });
  await connectDB();
  return Response.json({ user: { id: String((u as any)._id), name: u.name, email: u.email, role: u.role } });
}