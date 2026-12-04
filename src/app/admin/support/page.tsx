"use client";

import { AdminResourceTable, StatusBadge } from "@/components/admin/AdminResourceTable";

export default function AdminSupportPage() {
  return (
    <AdminResourceTable
      resource="support"
      title="Support tickets"
      description="Tickets submitted by members from the help center. Priority is set by the member."
      columns={[
        { key: "subject", label: "Subject" },
        { key: "personName", label: "Member", render: (r) => <div><div>{r.personName || "—"}</div><div className="text-[0.68rem] text-muted">{r.personEmail}</div></div> },
        { key: "message", label: "Message" },
        { key: "priority", label: "Priority", render: (r) => <span className="badge capitalize">{r.priority}</span> },
        { key: "status", label: "Status", render: (r) => <StatusBadge value={r.status} /> },
      ]}
      actions={[
        { label: "Take", value: "in_progress" },
        { label: "Resolve", value: "resolved" },
        { label: "Close", value: "closed" },
      ]}
    />
  );
}
