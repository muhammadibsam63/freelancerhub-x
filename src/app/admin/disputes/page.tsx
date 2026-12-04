"use client";

import { AdminResourceTable, StatusBadge } from "@/components/admin/AdminResourceTable";

export default function AdminDisputesPage() {
  return (
    <AdminResourceTable
      resource="disputes"
      title="Disputes"
      description="Raised against contracts by either party. Resolution text is stored on the record; sandbox payments mean no funds are held."
      columns={[
        { key: "personName", label: "Raised by", render: (r) => r.personName || "—" },
        { key: "reason", label: "Reason" },
        { key: "details", label: "Details" },
        { key: "status", label: "Status", render: (r) => <StatusBadge value={r.status} /> },
        { key: "createdAt", label: "Opened", render: (r) => new Date(r.createdAt).toLocaleDateString() },
      ]}
      actions={[
        { label: "Investigate", value: "investigating" },
        { label: "Resolve", value: "resolved" },
        { label: "Reject", value: "rejected", tone: "danger" },
      ]}
    />
  );
}
