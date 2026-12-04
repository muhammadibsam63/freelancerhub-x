import { NextRequest } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { AdminLog, PlatformSetting } from "@/lib/models";
import { getSession } from "@/lib/auth";

/** Keys the admin UI may persist. Anything else is rejected. */
const schema = z.object({
  key: z.enum([
    "branding.platformName",
    "branding.supportEmail",
    "branding.tagline",
    "platform.currency",
    "platform.feePercent",
    "platform.autoApproveProjects",
    "platform.allowRegistrations",
    "notifications.newProject",
    "notifications.newUser",
    "notifications.supportTicket",
    "security.requireVerifiedEmail",
    "security.sessionDays",
  ]),
  value: z.union([z.string().max(500), z.number().min(0).max(100), z.boolean()]),
});

export async function GET() {
  const session = await getSession();
  if (!session || !session.role.includes("admin")) return Response.json({ error: "Forbidden" }, { status: 403 });
  await connectDB();
  const rows = await PlatformSetting.find().lean();
  const values: Record<string, unknown> = {};
  for (const row of rows as any[]) values[row.key] = row.value;
  return Response.json({ values });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || !session.role.includes("admin")) return Response.json({ error: "Forbidden" }, { status: 403 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid setting" }, { status: 400 });

  await connectDB();
  const item = await PlatformSetting.findOneAndUpdate(
    { key: parsed.data.key },
    { $set: { key: parsed.data.key, value: parsed.data.value } },
    { new: true, upsert: true }
  ).lean();

  await AdminLog.create({
    actorId: session.id,
    action: `setting:${parsed.data.key}`,
    target: parsed.data.key,
    metadata: { value: parsed.data.value },
  });

  return Response.json({ ok: true, key: parsed.data.key, value: (item as any)?.value ?? parsed.data.value });
}
