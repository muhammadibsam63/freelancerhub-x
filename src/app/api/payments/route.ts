import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Transaction } from "@/lib/models";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  await connectDB();
  const filter = session.role.includes("admin") ? {} : { userId: session.id };
  const txs = await Transaction.find(filter).sort({ createdAt: -1 }).limit(100).lean();
  return Response.json({ transactions: txs.map((t: any) => ({ ...t, id: String(t._id) })) });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  await connectDB();
  const body = await req.json();
  const amount = Number(body.amount);
  if (!amount || amount <= 0) return Response.json({ error: "Enter a positive amount." }, { status: 400 });
  const type = ["payment", "withdrawal", "refund", "fee"].includes(body.type) ? body.type : "payment";
  const tx = await Transaction.create({
    userId: session.id,
    contractId: body.contractId || null,
    type,
    amount,
    currency: "USD",
    // Nothing is charged in sandbox mode: withdrawals stay pending for review.
    status: type === "withdrawal" ? "pending" : "completed",
    provider: "sandbox",
    providerRef: "",
  });
  return Response.json({ transaction: { ...tx.toObject(), id: String(tx._id) } });
}