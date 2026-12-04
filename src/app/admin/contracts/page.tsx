"use client";
import { AdminResourceTable, StatusBadge } from "@/components/admin/AdminResourceTable";

export default function AdminContractsPage() {
  return (
    <AdminResourceTable
      resource="contracts"
      title="Contracts"
      description="Active, completed and cancelled contracts with milestone progress."
      columns={[
        { key: "title", label: "Title" },
        { key: "amount", label: "Amount", render: (r) => `$${Number(r.amount || 0).toLocaleString()}` },
        { key: "status", label: "Status", render: (r) => <StatusBadge value={r.status} /> },
        { key: "createdAt", label: "Created", render: (r) => new Date(r.createdAt).toLocaleDateString() },
      ]}
    />
  );
}
