"use client";
import { AdminResourceTable, StatusBadge } from "@/components/admin/AdminResourceTable";

export default function AdminProjectsPage() {
  return (
    <AdminResourceTable
      resource="projects"
      title="Projects"
      description="Submitted briefs awaiting moderation. Approving publishes the brief to the marketplace."
      columns={[
        { key: "title", label: "Title", render: (r) => <div><div className="font-medium">{r.title}</div><div className="text-[0.68rem] text-muted">{r.category}</div></div> },
        { key: "budgetMin", label: "Budget", render: (r) => `$${Number(r.budgetMin || 0).toLocaleString()}–$${Number(r.budgetMax || 0).toLocaleString()}` },
        { key: "experienceLevel", label: "Level" },
        { key: "status", label: "Status", render: (r) => <StatusBadge value={r.status} /> },
        { key: "createdAt", label: "Submitted", render: (r) => new Date(r.createdAt).toLocaleDateString() },
      ]}
      actions={[
        { label: "Approve", value: "approved" },
        { label: "Reject", value: "rejected", tone: "danger" },
      ]}
    />
  );
}
