import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { NewsletterSubscriber } from "@/lib/models";
import { getSession } from "@/lib/auth";

const EMAIL = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

export async function POST(req: NextRequest) {
  await connectDB();
  let body: { email?: string; source?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const email = String(body.email || "").trim().toLowerCase();
  if (!EMAIL.test(email)) {
    return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  const existing = await NewsletterSubscriber.findOne({ email });
  if (existing) {
    if (existing.status !== "subscribed") {
      existing.status = "subscribed";
      await existing.save();
    }
    return Response.json({ ok: true, alreadySubscribed: true });
  }
  await NewsletterSubscriber.create({ email, source: body.source || "footer" });
  return Response.json({ ok: true, alreadySubscribed: false }, { status: 201 });
}

export async function GET() {
  const session = await getSession();
  if (!session || !session.role.includes("admin")) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  await connectDB();
  const [total, recent] = await Promise.all([
    NewsletterSubscriber.countDocuments({ status: "subscribed" }),
    NewsletterSubscriber.find().sort({ createdAt: -1 }).limit(50).lean(),
  ]);
  return Response.json({
    total,
    subscribers: recent.map((s: any) => ({ id: String(s._id), email: s.email, source: s.source, createdAt: s.createdAt })),
  });
}
