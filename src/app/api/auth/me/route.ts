import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { withDB } from "@/lib/db-guard";

export async function GET() {
  return Response.json(
    await withDB(async () => {
      const u = await getCurrentUser();
      if (!u) return { user: null };
      await connectDB();
      return { user: { id: String((u as any)._id), name: u.name, email: u.email, role: u.role } };
    }, { user: null })
  );
}
