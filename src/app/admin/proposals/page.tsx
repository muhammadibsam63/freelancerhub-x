"use client";

import { AdminResourceTable, StatusBadge } from "@/components/admin/AdminResourceTable";

export default function AdminProposalsPage() {
  return (
    <AdminResourceTable
      resource="proposals"
      title="Proposals"
      description="Every proposal submitted across the marketplace, with bid value and delivery window."
      columns={[
        { key: "personName", label: "Freelancer", render: (r) => r.personName || r.personEmail || "—" },
        { key: "bidAmount", label: "Bid", render: (r) => `$${Number(r.bidAmount || 0).toLocaleString()}` },
        { key: "deliveryDays", label: "Days" },
        { key: "coverLetter", label: "Cover letter" },
        { key: "status", label: "Status", render: (r) => <StatusBadge value={r.status} /> },
        { key: "createdAt", label: "Submitted", render: (r) => new Date(r.createdAt).toLocaleDateString() },
      ]}
      actions={[
        { label: "Shortlist", value: "shortlisted" },
        { label: "Reject", value: "rejected", tone: "danger" },
      ]}
    />
  );
}
