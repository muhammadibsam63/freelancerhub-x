"use client";
import { AdminResourceTable, StatusBadge } from "@/components/admin/AdminResourceTable";

export default function AdminAssessmentsPage() {
  return (
    <AdminResourceTable
      resource="assessments"
      title="Assessments"
      description="Assessment library. Toggle publication to control visibility in the marketplace."
      columns={[
        { key: "title", label: "Title" },
        { key: "category", label: "Category" },
        { key: "difficulty", label: "Difficulty", render: (r) => <span className="capitalize">{r.difficulty}</span> },
        { key: "published", label: "Published", render: (r) => <StatusBadge value={r.published ? "approved" : "pending"} /> },
        { key: "createdAt", label: "Created", render: (r) => new Date(r.createdAt).toLocaleDateString() },
      ]}
      actions={[{ label: "Publish", value: true, key: "published" }, { label: "Unpublish", value: false, key: "published", tone: "muted" }]}
    />
  );
}
