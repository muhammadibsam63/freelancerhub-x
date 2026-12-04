import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import fs from "node:fs/promises";
import path from "node:path";

export async function GET() {
  const session = await getSession();
  if (!session || !session.role.includes("admin")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const root = path.join(process.cwd(), "public", "media");
  const out: { name: string; url: string; type: "video" | "image" | "other"; size: number }[] = [];
  async function walk(dir: string, prefix: string) {
    let entries: any[] = [];
    try { entries = await fs.readdir(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) { await walk(full, prefix ? `${prefix}/${e.name}` : e.name); continue; }
      const rel = prefix ? `${prefix}/${e.name}` : e.name;
      const stat = await fs.stat(full);
      const ext = path.extname(e.name).toLowerCase();
      const type = [".mp4", ".webm", ".mov"].includes(ext) ? "video" : [".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"].includes(ext) ? "image" : "other";
      out.push({ name: e.name, url: `/media/${rel}`, type, size: stat.size });
    }
  }
  await walk(root, "");
  out.sort((a, b) => a.url.localeCompare(b.url));
  return NextResponse.json({ items: out, total: out.length });
}
