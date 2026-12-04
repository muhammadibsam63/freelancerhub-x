"use client";

import { AdminResourceTable, StatusBadge } from "@/components/admin/AdminResourceTable";

export default function AdminVerificationsPage() {
  return (
    <AdminResourceTable
      resource="verifications"
      title="Verification review"
      description="Approving a portfolio or identity request marks the freelancer profile verified. Every decision is audit logged."
      columns={[
        { key: "personName", label: "Member", render: (r) => <div><div>{r.personName || "—"}</div><div className="text-[0.68rem] text-muted">{r.personEmail}</div></div> },
        { key: "kind", label: "Type", render: (r) => <span className="badge capitalize">{r.kind}</span> },
        { key: "evidenceUrl", label: "Evidence", render: (r) => r.evidenceUrl ? <a href={r.evidenceUrl} target="_blank" rel="noreferrer noopener" className="text-accent">Open</a> : "—" },
        { key: "note", label: "Note" },
        { key: "status", label: "Status", render: (r) => <StatusBadge value={r.status} /> },
      ]}
      actions={[
        { label: "Review", value: "under_review" },
        { label: "Approve", value: "approved" },
        { label: "Reject", value: "rejected", tone: "danger" },
      ]}
    />
  );
}
