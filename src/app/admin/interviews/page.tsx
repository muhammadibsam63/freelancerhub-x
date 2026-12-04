"use client";

import { AdminResourceTable, StatusBadge } from "@/components/admin/AdminResourceTable";

export default function AdminInterviewsPage() {
  return (
    <AdminResourceTable
      resource="interviews"
      title="Interviews"
      description="Structured interview sessions. Demo-mode sessions are scored heuristically and should not be treated as AI evaluation."
      columns={[
        { key: "personName", label: "Candidate", render: (r) => r.personName || "—" },
        { key: "skill", label: "Skill" },
        { key: "difficulty", label: "Difficulty", render: (r) => <span className="capitalize">{r.difficulty}</span> },
        { key: "overallScore", label: "Score", render: (r) => <span className="font-semibold">{r.overallScore}/100</span> },
        { key: "status", label: "Status", render: (r) => <StatusBadge value={r.status} /> },
        { key: "createdAt", label: "Date", render: (r) => new Date(r.createdAt).toLocaleDateString() },
      ]}
    />
  );
}
