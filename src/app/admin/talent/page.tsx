"use client";
import { AdminResourceTable, StatusBadge } from "@/components/admin/AdminResourceTable";

export default function AdminTalentPage() {
  return (
    <AdminResourceTable
      resource="portfolios"
      title="Portfolio reviews"
      description="Portfolio items submitted for verification. Approving marks the freelancer profile verified."
      columns={[
        { key: "title", label: "Item", render: (r) => <div><div className="font-medium">{r.title}</div><div className="text-[0.68rem] text-muted">{r.type} · {r.url}</div></div> },
        { key: "personName", label: "Member", render: (r) => <div><div>{r.personName || "—"}</div><div className="text-[0.68rem] text-muted">{r.personEmail}</div></div> },
        { key: "technologies", label: "Tech", render: (r) => (r.technologies || []).join(", ") || "—" },
        { key: "verificationStatus", label: "Status", render: (r) => <StatusBadge value={r.verificationStatus} /> },
        { key: "createdAt", label: "Submitted", render: (r) => new Date(r.createdAt).toLocaleDateString() },
      ]}
      actions={[
        { label: "Approve", value: "human_reviewed", key: "verificationStatus" },
        { label: "Reject", value: "rejected", key: "verificationStatus", tone: "danger" },
      ]}
    />
  );
}
