"use client";

import { AdminResourceTable } from "@/components/admin/AdminResourceTable";

export default function AdminActivityPage() {
  return (
    <AdminResourceTable
      resource="activity"
      title="Audit log"
      description="Administrative actions recorded by the platform. Entries include the acting account, target and changed fields."
      columns={[
        { key: "action", label: "Action", render: (r) => <span className="font-medium">{r.action}</span> },
        { key: "personName", label: "Actor", render: (r) => r.personName || "—" },
        { key: "target", label: "Target", render: (r) => <span className="font-mono text-[0.7rem] text-muted">{r.target || "—"}</span> },
        { key: "metadata", label: "Change", render: (r) => <span className="font-mono text-[0.7rem] text-muted">{JSON.stringify(r.metadata || {})}</span> },
        { key: "createdAt", label: "When", render: (r) => new Date(r.createdAt).toLocaleString() },
      ]}
    />
  );
}
