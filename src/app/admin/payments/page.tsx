"use client";
import { AdminResourceTable, StatusBadge } from "@/components/admin/AdminResourceTable";

export default function AdminPaymentsPage() {
  return (
    <AdminResourceTable
      resource="transactions"
      title="Payments"
      description="Sandbox transactions. Withdrawals stay pending until an admin marks them completed."
      columns={[
        { key: "type", label: "Type", render: (r) => <span className="badge capitalize">{r.type}</span> },
        { key: "amount", label: "Amount", render: (r) => `$${Number(r.amount || 0).toLocaleString()} ${r.currency || "USD"}` },
        { key: "provider", label: "Provider" },
        { key: "status", label: "Status", render: (r) => <StatusBadge value={r.status} /> },
        { key: "createdAt", label: "Date", render: (r) => new Date(r.createdAt).toLocaleString() },
      ]}
    />
  );
}
